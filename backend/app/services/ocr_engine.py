import re
from datetime import datetime
from typing import Dict, Any, Tuple, List
import xml.etree.ElementTree as ET

FAKE_NAME_PATTERNS = [
    r"(.)\1{3,}",  # 4 or more repeated characters e.g. aaaaa
    r"^(test|fake|dummy|sample|unknown|asdf|qwerty)$",
]

COMMON_FAKE_SURNAMES = ["xyz", "abc", "null", "none", "void", "test"]

def parse_aadhaar_xml(xml_raw: str) -> Dict[str, Any]:
    """Parses offline Aadhaar XML file for demographic data."""
    if not xml_raw:
        return {}
    try:
        root = ET.fromstring(xml_raw)
        # Standard offline XML structure <OfflinePaperlessKyc><UidData><Poi name="..." dob="..." gender="..."/><Poa .../></UidData>
        poi = root.find(".//Poi")
        poa = root.find(".//Poa")
        res = {}
        if poi is not None:
            res["name"] = poi.attrib.get("name", "")
            res["dob"] = poi.attrib.get("dob", "")
            res["gender"] = poi.attrib.get("gender", "")
        if poa is not None:
            res["state"] = poa.attrib.get("state", "")
            res["district"] = poa.attrib.get("district", "")
            res["pincode"] = poa.attrib.get("pc", "")
            res["address"] = f"{poa.attrib.get('house', '')} {poa.attrib.get('street', '')} {poa.attrib.get('lm', '')}".strip()
        return res
    except Exception:
        return {}

def check_demographic_consistency(name: str, dob: str) -> Tuple[bool, List[str], float]:
    """
    Validates demographic integrity.
    Returns (is_anomalous: bool, reasons: List[str], anomaly_score: float).
    """
    reasons = []
    score = 0.0
    
    if name:
        name_lower = name.strip().lower()
        for pat in FAKE_NAME_PATTERNS:
            if re.search(pat, name_lower):
                reasons.append(f"Name matches suspicious pattern ({pat})")
                score += 35.0
                break
        parts = name_lower.split()
        if any(p in COMMON_FAKE_SURNAMES for p in parts):
            reasons.append("Contains known fake surname/word")
            score += 30.0
            
    if dob:
        try:
            # Parse YYYY-MM-DD or DD-MM-YYYY or DD/MM/YYYY
            dt = None
            for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y"):
                try:
                    dt = datetime.strptime(dob, fmt)
                    break
                except ValueError:
                    continue
            if dt:
                now = datetime.utcnow()
                age = (now - dt).days / 365.25
                if age < 0 or age > 120:
                    reasons.append(f"Improbable age detected ({age:.1f} years)")
                    score += 45.0
        except Exception:
            pass
            
    is_anomalous = len(reasons) > 0 or score > 20.0
    return is_anomalous, reasons, min(score, 100.0)
