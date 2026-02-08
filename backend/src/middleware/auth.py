import logging
from functools import lru_cache
from typing import Optional

import httpx
from fastapi import Depends, HTTPException, Request
from jose import JWTError, jwt

from src.config import settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

ALGORITHMS = ["RS256"]


@lru_cache()
def get_jwks() -> dict:
    url = (
        f"https://cognito-idp.{settings.AWS_REGION_NAME}.amazonaws.com/"
        f"{settings.COGNITO_USER_POOL_ID}/.well-known/jwks.json"
    )
    response = httpx.get(url)
    response.raise_for_status()
    return response.json()


def _get_signing_key(token: str) -> dict:
    jwks = get_jwks()
    unverified_header = jwt.get_unverified_header(token)
    kid = unverified_header.get("kid")
    for key in jwks.get("keys", []):
        if key["kid"] == kid:
            return key
    raise HTTPException(status_code=401, detail="Invalid token signing key")


def verify_token(token: str) -> dict:
    try:
        key = _get_signing_key(token)
        issuer = (
            f"https://cognito-idp.{settings.AWS_REGION_NAME}.amazonaws.com/"
            f"{settings.COGNITO_USER_POOL_ID}"
        )
        payload = jwt.decode(
            token,
            key,
            algorithms=ALGORITHMS,
            audience=settings.COGNITO_CLIENT_ID,
            issuer=issuer,
            options={"verify_at_hash": False},
        )
        return payload
    except JWTError as e:
        logger.warning("JWT verification failed: %s", e)
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")


def _extract_token(request: Request) -> Optional[str]:
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        return None
    parts = auth_header.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1]


def get_current_user(request: Request) -> dict:
    token = _extract_token(request)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = verify_token(token)
    user = {
        "sub": payload.get("sub"),
        "email": payload.get("email"),
        "groups": payload.get("cognito:groups", []),
    }
    logger.info("Authenticated user: email=%s, groups=%s", user["email"], user["groups"])
    return user


def get_optional_user(request: Request) -> Optional[dict]:
    token = _extract_token(request)
    if not token:
        return None
    try:
        payload = verify_token(token)
        return {
            "sub": payload.get("sub"),
            "email": payload.get("email"),
            "groups": payload.get("cognito:groups", []),
        }
    except HTTPException:
        return None


def require_group(group: str):
    def dependency(user: dict = Depends(get_current_user)) -> dict:
        user_groups = user.get("groups", [])
        if "admin" in user_groups or group in user_groups:
            return user
        logger.warning(
            "Access denied: user=%s has groups=%s, required=%s",
            user.get("email"), user_groups, group,
        )
        raise HTTPException(
            status_code=403,
            detail="Insufficient permissions",
        )

    return Depends(dependency)
