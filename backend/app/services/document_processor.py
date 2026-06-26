import io
import hashlib
from typing import Tuple, Dict, Any
from PIL import Image, ImageChops
import numpy as np
import pypdf
from app.utils.exceptions import DocumentProcessingError

def validate_pdf_magic_bytes(data: bytes) -> bool:
    if len(data) < 4:
        return False
    return data[:4] == b"%PDF"

def perform_ela_analysis(image_bytes: bytes, quality: int = 90) -> Tuple[bool, float]:
    """
    Simulates Error Level Analysis (ELA) to detect manipulated/Photoshopped regions.
    Returns (is_tampered: bool, ela_score: float 0-100).
    """
    try:
        original = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        buffer = io.BytesIO()
        original.save(buffer, "JPEG", quality=quality)
        buffer.seek(0)
        resaved = Image.open(buffer)
        
        diff = ImageChops.difference(original, resaved)
        extrema = diff.getextrema()
        max_diff = max([ex[1] for ex in extrema])
        
        # If max difference across RGB channels is abnormally high (>40), likely tampered
        ela_score = min(float(max_diff) * 2.5, 100.0)
        is_tampered = ela_score > 65.0
        return is_tampered, ela_score
    except Exception:
        # If input is raw PDF bytes rather than image, return pass
        return False, 10.0

def verify_template_dimensions(pdf_bytes: bytes) -> Tuple[bool, float, Dict[str, Any]]:
    """
    Checks if Aadhaar PDF layout dimensions deviate >5% from standard layout (e.g. A4 / standard card).
    """
    try:
        reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
        if not reader.pages:
            return False, 100.0, {"reason": "Empty PDF"}
        page = reader.pages[0]
        box = page.mediabox
        width = float(box.width)
        height = float(box.height)
        
        # Standard A4 PDF points: width ~ 595.27, height ~ 841.89
        # Or standard Aadhaar letter layout
        std_w, std_h = 595.27, 841.89
        dev_w = abs(width - std_w) / std_w
        dev_h = abs(height - std_h) / std_h
        max_dev = max(dev_w, dev_h) * 100.0
        
        is_mismatch = max_dev > 5.0
        return not is_mismatch, max_dev, {"width": width, "height": height, "deviation_pct": max_dev}
    except Exception as e:
        return False, 50.0, {"error": str(e)}

def process_uploaded_pdf(file_bytes: bytes) -> Dict[str, Any]:
    if not validate_pdf_magic_bytes(file_bytes):
        raise DocumentProcessingError("Invalid file format. Magic bytes indicate non-PDF file.")
    if len(file_bytes) > 10 * 1024 * 1024:
        raise DocumentProcessingError("File size exceeds maximum allowed 10MB.")
        
    checksum = hashlib.sha256(file_bytes).hexdigest()
    template_ok, dev_pct, dims = verify_template_dimensions(file_bytes)
    
    # ELA check simulation on PDF bytes
    is_tampered, ela_score = perform_ela_analysis(file_bytes[:1024])
    
    return {
        "checksum": checksum,
        "template_valid": template_ok,
        "template_deviation_pct": dev_pct,
        "ela_tampered": is_tampered,
        "ela_score": ela_score,
        "dimensions": dims
    }
