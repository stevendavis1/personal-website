# Backend — FastAPI

FastAPI application running on AWS Lambda via Mangum, serving the `/api/*` routes for the personal website.

## Tech Stack

- **FastAPI** (ASGI web framework)
- **Mangum** (ASGI-to-Lambda adapter)
- **Pydantic v2** + **pydantic-settings** (data validation, env config)
- **boto3** (DynamoDB, Cognito)
- **python-jose[cryptography]** (JWT verification, RS256)
- **httpx** (HTTP client for fetching JWKS)
- **Python 3.12** (Docker/Lambda runtime), **Python 3.9.6** (dev machine)

## Commands

```bash
# Setup
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt

# Run locally
uvicorn src.main:app --reload    # Dev server on http://localhost:8000

# Test
pytest -v                         # Run all 15 tests (must be run from backend/)
pytest --cov=src -v               # With coverage
```

**Note**: pytest must be run from the `backend/` directory (`pytest.ini` sets `pythonpath = .`). If running from elsewhere: `cd backend && venv/bin/python -m pytest tests/ -v`

## Deploy (Docker → ECR → Lambda)

```bash
# Authenticate to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 882498445354.dkr.ecr.us-east-1.amazonaws.com

# Build and push (both flags are REQUIRED on ARM Macs)
docker build --platform linux/amd64 --provenance=false -t personal-website-backend .
docker tag personal-website-backend:latest 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest
docker push 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest

# Update Lambda
aws lambda update-function-code \
  --function-name personal-website-backend \
  --image-uri 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest
```

## Project Structure

```
src/
  main.py              FastAPI app, CORS middleware (localhost:5173 + stevendavis.click), router includes
  handler.py           Mangum(app, lifespan="off") — Lambda entry point: src.handler.handler
  config.py            Pydantic Settings (env vars with defaults)
  routes/
    health.py          GET /api/health → {"status": "ok"}
    feedback.py        POST /api/feedback (public), GET /api/feedback (feedback-viewer)
    admin.py           POST /api/admin/groups/assign, POST /api/admin/groups/remove (admin)
  models/
    schemas.py         Pydantic models (FeedbackCreate, FeedbackResponse, GroupAssignment, MessageResponse)
  services/
    dynamodb.py        FeedbackService — create_feedback (UUID + timestamp), list_feedback (GSI query, desc)
    cognito.py         CognitoService — add/remove user to/from Cognito group
  middleware/
    auth.py            JWT verification (JWKS cached via @lru_cache), get_current_user, get_optional_user, require_group

tests/
  conftest.py          moto mocks for DynamoDB + Cognito, mock token verification fixtures
  test_feedback.py     7 tests
  test_auth.py         5 tests
  test_admin.py        3 tests
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | None | Health check |
| POST | `/api/feedback` | None | Submit feedback (message required, email optional) |
| GET | `/api/feedback` | feedback-viewer | List all feedback (sorted by createdAt desc via GSI) |
| POST | `/api/admin/groups/assign` | admin | Add user to Cognito group (only "feedback-viewer" allowed) |
| POST | `/api/admin/groups/remove` | admin | Remove user from Cognito group |

## Environment Variables (Lambda, managed by Terraform)

- `COGNITO_USER_POOL_ID` — Cognito user pool ID (`us-east-1_KNiA8jR4X`)
- `COGNITO_CLIENT_ID` — Cognito app client ID (`71o5qv1p4q2b89k665lmljdcte`)
- `DYNAMODB_TABLE_NAME` — DynamoDB table name (`personal-website-feedback`)
- `AWS_REGION_NAME` — AWS region (`us-east-1`)
- `ENVIRONMENT` — `production` or `development`

## Key Conventions and Gotchas

### Python 3.9 Compatibility

The dev machine runs Python 3.9.6. Use `Optional[str]` and `List[Type]` from `typing` instead of `str | None` and `list[Type]` union syntax (requires 3.10+). The Lambda runtime is 3.12 so this only matters for local dev and tests.

### Docker on ARM Macs

Two flags are critical when building for Lambda on Apple Silicon:
- `--platform linux/amd64` — cross-compile for Lambda's architecture
- `--provenance=false` — prevents multi-platform OCI manifest with attestation layers that Lambda doesn't support (without this, `CreateFunction` fails with "image manifest media type not supported")

### DynamoDB GSI Pattern

The feedback table uses a single-table-ish pattern: every feedback item has `pk="FEEDBACK"` as a fixed partition key in the GSI (`created-at-index`), with `createdAt` as the sort key. This allows sorted queries across all feedback. The table's actual primary key is `id` (UUID).

### JWT Verification

JWTs are verified using python-jose with RS256. JWKS are fetched from Cognito's `/.well-known/jwks.json` endpoint and cached via `@lru_cache()`. The `cognito:groups` claim from the ID token is used for RBAC. The `admin` group implicitly passes all role checks in `require_group()`.

### CORS

CORS middleware allows `http://localhost:5173` (dev) and `https://stevendavis.click` (prod). In production, CloudFront serves both frontend and API on the same domain, so CORS isn't needed — but the middleware is kept for local development.

### Dependencies

Production dependencies are unpinned in `requirements.txt`. The Dockerfile base image `public.ecr.aws/lambda/python:3.12` includes boto3 pre-installed and the Lambda Runtime Interface Client.

### Test Patterns

Tests use moto's `mock_aws` context manager to mock DynamoDB and Cognito. Token verification is patched with `unittest.mock.patch` to return controlled user claims. Test fixtures create real table structures matching the Terraform config (including the GSI).
