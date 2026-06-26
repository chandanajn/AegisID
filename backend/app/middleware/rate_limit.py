import time
import redis
from fastapi import Request, HTTPException, status
from app.config import settings

def get_redis_connection() -> redis.Redis:
    return redis.from_url(settings.REDIS_URL, decode_responses=True)

def check_rate_limit(request: Request, limit: int = settings.RATE_LIMIT_PER_MINUTE, window: int = 60):
    client_ip = request.client.host if request.client else "127.0.0.1"
    key = f"rate_limit:{client_ip}:{request.url.path}"
    try:
        r = get_redis_connection()
        current = r.incr(key)
        if current == 1:
            r.expire(key, window)
        if current > limit:
            raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests. Please try again later.")
    except redis.RedisError:
        pass  # Fail open if Redis is down

def check_auth_rate_limit(client_ip: str, action: str, limit: int, window: int):
    key = f"rate_limit_auth:{client_ip}:{action}"
    try:
        r = get_redis_connection()
        current = r.incr(key)
        if current == 1:
            r.expire(key, window)
        if current > limit:
            raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many authentication attempts. Please try again later.")
    except redis.RedisError:
        pass

def check_account_lockout(username: str) -> bool:
    key = f"lockout:{username}"
    try:
        r = get_redis_connection()
        val = r.get(key)
        if val and int(val) >= 5:
            return True
    except redis.RedisError:
        pass
    return False

def record_failed_login(username: str):
    key = f"lockout:{username}"
    try:
        r = get_redis_connection()
        curr = r.incr(key)
        if curr == 1:
            r.expire(key, 900)  # Lockout for 15 minutes
    except redis.RedisError:
        pass

def reset_failed_login(username: str):
    key = f"lockout:{username}"
    try:
        r = get_redis_connection()
        r.delete(key)
    except redis.RedisError:
        pass
