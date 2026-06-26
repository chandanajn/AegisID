import hashlib
from typing import BinaryIO, Tuple
from minio import Minio
from app.config import settings

def get_minio_client() -> Minio:
    return Minio(
        settings.MINIO_ENDPOINT,
        access_key=settings.MINIO_ACCESS_KEY,
        secret_key=settings.MINIO_SECRET_KEY,
        secure=settings.MINIO_USE_SSL
    )

def ensure_bucket():
    client = get_minio_client()
    if not client.bucket_exists(settings.MINIO_BUCKET):
        client.make_bucket(settings.MINIO_BUCKET)

def calculate_checksum(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def upload_bytes_to_minio(object_name: str, data: bytes, content_type: str = "application/octet-stream") -> Tuple[str, str]:
    """Uploads bytes to MinIO and returns (storage_path, sha256_checksum)."""
    import io
    ensure_bucket()
    client = get_minio_client()
    checksum = calculate_checksum(data)
    stream = io.BytesIO(data)
    client.put_object(
        settings.MINIO_BUCKET,
        object_name,
        stream,
        length=len(data),
        content_type=content_type
    )
    storage_path = f"{settings.MINIO_BUCKET}/{object_name}"
    return storage_path, checksum

def get_presigned_download_url(object_name: str, expires_seconds: int = 3600) -> str:
    from datetime import timedelta
    ensure_bucket()
    client = get_minio_client()
    # If storage_path has bucket prefix, strip it
    if object_name.startswith(f"{settings.MINIO_BUCKET}/"):
        object_name = object_name[len(settings.MINIO_BUCKET)+1:]
    return client.presigned_get_object(
        settings.MINIO_BUCKET,
        object_name,
        expires=timedelta(seconds=expires_seconds)
    )

def download_bytes_from_minio(object_name: str) -> bytes:
    ensure_bucket()
    client = get_minio_client()
    if object_name.startswith(f"{settings.MINIO_BUCKET}/"):
        object_name = object_name[len(settings.MINIO_BUCKET)+1:]
    response = client.get_object(settings.MINIO_BUCKET, object_name)
    try:
        return response.read()
    finally:
        response.close()
    finally:
        response.release_conn()
