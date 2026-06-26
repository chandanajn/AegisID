import io
import json
import hashlib
from typing import Dict, Any, Optional, Tuple
from PIL import Image
from pyzbar.pyzbar import decode
import pypdf
from sqlalchemy.orm import Session
from app.models.aadhaar import AadhaarRecord

def extract_qr_from_image(image_bytes: bytes) -> Optional[str]:
    try:
        img = Image.open(io.BytesIO(image_bytes))
        decoded_objs = decode(img)
        for obj in decoded_objs:
            return obj.data.decode("utf-8")
    except Exception:
        pass
    return None

def extract_qr_from_pdf(pdf_bytes: bytes) -> Optional[str]:
    """Attempts to extract images from PDF pages and decode QR code."""
    try:
        reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
        for page in reader.pages:
            for img_obj in page.images:
                qr_data = extract_qr_from_image(img_obj.data)
                if qr_data:
                    return qr_data
    except Exception:
        pass
    return None

def parse_secure_qr(qr_raw: str) -> Dict[str, Any]:
    """
    Parses Aadhaar Secure QR code JSON/string payload.
    In standard digital Aadhaar, QR contains demographic JSON or compressed XML.
    """
    try:
        data = json.loads(qr_raw)
        return data
    except Exception:
        # Fallback parsing if structured text or mock string
        return {
            "raw_payload": qr_raw,
            "hash": hashlib.sha256(qr_raw.encode()).hexdigest()
        }

def check_qr_cloning(db: Session, qr_hash: str, current_aadhaar_id: Optional[str] = None) -> Tuple[bool, int]:
    """
    Checks if same QR hash appears across multiple distinct Aadhaar records.
    Returns (is_cloned: bool, clone_count: int).
    """
    if not qr_hash:
        return False, 0
    records = db.query(AadhaarRecord).filter(
        AadhaarRecord.qr_code_data["hash"].astext == qr_hash
    ).all()
    
    count = len([r for r in records if str(r.id) != str(current_aadhaar_id)])
    return count > 0, count
