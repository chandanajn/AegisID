import base64
import os
import hashlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from app.config import settings

def _get_aes_key() -> bytes:
    return hashlib.sha256(settings.AADHAAR_ENCRYPTION_KEY.encode()).digest()

def encrypt_data(plain_text: str) -> str:
    if not plain_text:
        return plain_text
    key = _get_aes_key()
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    cipher_bytes = aesgcm.encrypt(nonce, plain_text.encode('utf-8'), None)
    payload = nonce + cipher_bytes
    return base64.b64encode(payload).decode('utf-8')

def decrypt_data(cipher_text: str) -> str:
    if not cipher_text:
        return cipher_text
    try:
        key = _get_aes_key()
        aesgcm = AESGCM(key)
        payload = base64.b64decode(cipher_text.encode('utf-8'))
        nonce = payload[:12]
        cipher_bytes = payload[12:]
        decrypted_bytes = aesgcm.decrypt(nonce, cipher_bytes, None)
        return decrypted_bytes.decode('utf-8')
    except Exception:
        return cipher_text  # Fallback if already plain or invalid

def mask_aadhaar(aadhaar_number: str) -> str:
    """Masks a 12-digit Aadhaar number as XXXX-XXXX-1234."""
    if not aadhaar_number:
        return "XXXX-XXXX-XXXX"
    clean_digits = "".join([c for c in aadhaar_number if c.isdigit()])
    if len(clean_digits) >= 4:
        return f"XXXX-XXXX-{clean_digits[-4:]}"
    return "XXXX-XXXX-XXXX"
