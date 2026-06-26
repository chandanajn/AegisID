import re
from typing import Tuple

def validate_password(password: str) -> Tuple[bool, str]:
    if len(password) < 8:
        return False, "Password must be at least 8 characters long."
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter."
    if not re.search(r"[0-9]", password):
        return False, "Password must contain at least one number."
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>\-_+=\[\]\\/`~]", password):
        return False, "Password must contain at least one special character."
    return True, ""

def validate_aadhaar(aadhaar_number: str) -> bool:
    if not aadhaar_number:
        return False
    return bool(re.match(r"^[0-9]{12}$", aadhaar_number))

def validate_mobile(mobile_number: str) -> bool:
    if not mobile_number:
        return True  # Optional field
    return bool(re.match(r"^[0-9]{10}$", mobile_number))
