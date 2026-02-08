# Personal Website

Full-stack personal website with React frontend and FastAPI backend, deployed to AWS.

## Status

- **Live** at https://stevendavis.click (and https://www.stevendavis.click)
- **API**: https://stevendavis.click/api/health

## Architecture

```
CloudFront (E12PF4NAOCXG6J)
  ├── S3 Origin (stevendavis.click) → React SPA (all non-/api/* paths)
  └── API Gateway Origin (/api/*) → Lambda (Docker) → FastAPI
```

CloudFront serves both the frontend and backend on the same domain. No CORS issues in production since everything is under `stevendavis.click`. The `/api/*` ordered cache behavior uses `CachingDisabled` policy and `AllViewerExceptHostHeader` origin request policy so requests pass through to Lambda unmodified.

S3 returns 403 (not 404) for missing objects when using OAC. Both 403 and 404 custom error responses are configured to return `200 /index.html` for client-side routing.

## Tech Stack

- **Frontend**: React 19 + Vite 7 + TypeScript 5.9 + Tailwind CSS v4 + shadcn/ui (new-york style) + TanStack Query 5 + react-hook-form 7 + zod 4 + AWS Amplify v6
- **Backend**: FastAPI + Mangum (Lambda adapter) + Pydantic v2 + boto3 + python-jose + httpx
- **Auth**: AWS Cognito (email/password + Google OAuth, user groups for RBAC) + Amplify v6 (frontend SDK)
- **Database**: DynamoDB (feedback table with GSI)
- **Infra**: Terraform ~> 5.0 AWS provider (S3, CloudFront, Route 53, ACM, Cognito, DynamoDB, ECR, Lambda, API Gateway HTTP API)
- **Testing**: Vitest 4 + @testing-library/react (frontend), pytest + moto (backend)

## AWS Resources

| Resource | Identifier |
|----------|-----------|
| S3 bucket | `stevendavis.click` |
| CloudFront | `E12PF4NAOCXG6J` |
| Route 53 zone | `Z09783821VJNIVDJ0PK89` |
| Cognito User Pool | `us-east-1_KNiA8jR4X` |
| Cognito Client | `71o5qv1p4q2b89k665lmljdcte` |
| Cognito Domain | `stevendavis-auth.auth.us-east-1.amazoncognito.com` |
| DynamoDB table | `personal-website-feedback` |
| ECR repo | `882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend` |
| Lambda function | `personal-website-backend` |
| API Gateway | `xpuciuqhol` (HTTP API, $default stage, auto-deploy) |

## Cognito Groups

- **admin** — full access, can manage user group memberships via `/api/admin/groups/*`, implicitly passes all role checks
- **feedback-viewer** — can view the feedback list page and `GET /api/feedback`

Admin user: `steven@stevendavis.click` (member of both groups).

## Project Structure

```
frontend/                  React app (Vite + TypeScript)
  src/
    components/
      ui/                  shadcn/ui components (button, card, input, label, textarea, form, navigation-menu, avatar, sonner)
      layout/              Navbar.tsx, Footer.tsx, Layout.tsx (includes Toaster)
      ErrorBoundary.tsx    React error boundary (class component)
      ProtectedRoute.tsx   Redirects to /login if unauthenticated, shows loading state
      RoleRoute.tsx        Shows "Access Denied" if user lacks required Cognito group
    pages/                 HomePage, LoginPage, SignupPage, WelcomePage, FeedbackFormPage, FeedbackListPage, NotFoundPage
    context/               AuthContext.tsx (Amplify integration, session management)
    hooks/                 useAuth.ts (context wrapper), useFeedback.ts (TanStack Query mutations/queries)
    services/              api.ts (fetch wrapper with Bearer token), auth.ts (Amplify configure + re-exports)
    types/                 index.ts (User, FeedbackItem, FeedbackCreatePayload, AuthState)
    lib/                   utils.ts (shadcn cn() helper)
    test/                  setup.ts (imports @testing-library/jest-dom/vitest)
    __tests__/             9 test files, 31 tests total
    index.css              Tailwind v4 + shadcn/ui CSS variables (oklch, neutral theme)
    App.tsx                ErrorBoundary → QueryClientProvider → AuthProvider → BrowserRouter → Routes
    main.tsx               ReactDOM.createRoot entry point
  .env.development         VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_CLIENT_ID, VITE_API_BASE_URL=http://localhost:8000
  .env.production          Same keys, VITE_API_BASE_URL= (empty, uses relative URLs via CloudFront)
  vite.config.ts           React + Tailwind plugins, @/ alias, /api proxy, vitest config
  tsconfig.app.json        erasableSyntaxOnly: true, baseUrl + paths for @/*
  components.json          shadcn/ui config (new-york, neutral, lucide icons)

backend/                   FastAPI app
  src/
    main.py                FastAPI app, CORS (localhost:5173 + stevendavis.click), includes routers
    handler.py             Mangum(app, lifespan="off") Lambda handler
    config.py              Pydantic Settings (env vars with defaults)
    routes/
      health.py            GET /api/health
      feedback.py          POST /api/feedback (public), GET /api/feedback (feedback-viewer)
      admin.py             POST /api/admin/groups/assign, POST /api/admin/groups/remove (admin)
    models/
      schemas.py           Pydantic models (uses typing.Optional/List for Python 3.9 compat)
    services/
      dynamodb.py          FeedbackService (create_feedback, list_feedback via GSI)
      cognito.py           CognitoService (add/remove user to/from group)
    middleware/
      auth.py              JWT verification (JWKS cached via lru_cache), get_current_user, get_optional_user, require_group
  tests/
    conftest.py            moto mocks for DynamoDB + Cognito, mock token verification fixtures
    test_feedback.py       7 tests
    test_auth.py           5 tests
    test_admin.py          3 tests
  Dockerfile               public.ecr.aws/lambda/python:3.12, CMD ["src.handler.handler"]
  requirements.txt         Production deps (unpinned)
  requirements-dev.txt     pytest, moto[dynamodb,cognitoidp], pytest-cov
  pytest.ini               testpaths = tests, pythonpath = .

infra/                     Terraform configuration
  main.tf                  S3 + CloudFront (2 origins, ordered cache behavior for /api/*) + ACM
  dns.tf                   Route 53 hosted zone + A records (root + www)
  cognito.tf               User pool (email as username), client (SRP + OAuth), Cognito domain, Google identity provider, groups
  dynamodb.tf              Feedback table (id PK) + GSI (pk="FEEDBACK", createdAt sort key)
  ecr.tf                   ECR repo + lifecycle (keep last 5 images)
  lambda.tf                IAM role/policy + Lambda function (Docker, 256MB, 30s timeout)
  api_gateway.tf           HTTP API + Lambda integration + $default route + $default stage
  variables.tf             domain_name (stevendavis.click), aws_region (us-east-1), google_client_id (sensitive), google_client_secret (sensitive)
  terraform.tfvars         Google OAuth credentials (gitignored)
  outputs.tf               All resource identifiers

site/                      Original static HTML/CSS site (kept for reference)
```

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev          # Dev server on http://localhost:5173 (proxies /api/* to :8000)
npx vitest run       # Run all 31 tests
npm run build        # Type-check + production build
```

### Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
uvicorn src.main:app --reload    # Dev server on http://localhost:8000
pytest -v                         # Run all 15 tests
```

**Note**: pytest must be run from the `backend/` directory (pytest.ini sets `pythonpath = .`). If running from elsewhere, use: `cd backend && venv/bin/python -m pytest tests/ -v`

## Deploy

### Backend (Docker → ECR → Lambda)

```bash
cd backend

# Authenticate to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 882498445354.dkr.ecr.us-east-1.amazonaws.com

# Build and push (--provenance=false is REQUIRED on ARM Macs)
docker build --platform linux/amd64 --provenance=false -t personal-website-backend .
docker tag personal-website-backend:latest 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest
docker push 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest

# Update Lambda to use new image
aws lambda update-function-code \
  --function-name personal-website-backend \
  --image-uri 882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend:latest
```

### Frontend (Build → S3 → CloudFront)

```bash
cd frontend
npm run build
aws s3 sync dist/ s3://stevendavis.click --delete
aws cloudfront create-invalidation --distribution-id E12PF4NAOCXG6J --paths "/*"
```

### Terraform

```bash
cd infra
terraform init
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

**Staged deployment**: If creating the Lambda function for the first time, the ECR image must exist before `terraform apply` creates the Lambda. Comment out `aws_lambda_function.backend` in `lambda.tf`, the entire `api_gateway.tf`, the API Gateway origin + `/api/*` cache behavior in `main.tf`, and the `api_gateway_url`/`lambda_function_name` outputs in `outputs.tf`. Apply to create ECR/Cognito/DynamoDB, push the Docker image, then uncomment and apply again.

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | None | Health check → `{"status":"ok"}` |
| POST | `/api/feedback` | None | Submit feedback (message required, email optional) |
| GET | `/api/feedback` | feedback-viewer | List all feedback (sorted by createdAt desc via GSI) |
| POST | `/api/admin/groups/assign` | admin | Add user to Cognito group (only "feedback-viewer" allowed) |
| POST | `/api/admin/groups/remove` | admin | Remove user from Cognito group |

## Environment Variables

### Frontend (.env files — prefixed with VITE_)

- `VITE_COGNITO_USER_POOL_ID` — Cognito user pool ID
- `VITE_COGNITO_CLIENT_ID` — Cognito app client ID
- `VITE_COGNITO_DOMAIN` — Cognito hosted UI domain for OAuth (`stevendavis-auth.auth.us-east-1.amazoncognito.com`)
- `VITE_API_BASE_URL` — API base URL (empty in prod = relative URLs via CloudFront, `http://localhost:8000` in dev)

### Backend (Lambda environment, managed by Terraform)

- `COGNITO_USER_POOL_ID` — Cognito user pool ID
- `COGNITO_CLIENT_ID` — Cognito app client ID
- `DYNAMODB_TABLE_NAME` — DynamoDB table name
- `AWS_REGION_NAME` — AWS region (us-east-1)
- `ENVIRONMENT` — `production` or `development`

## Key Conventions and Gotchas

### TypeScript (erasableSyntaxOnly)

The tsconfig has `erasableSyntaxOnly: true`. This means **TypeScript parameter properties** like `constructor(public x: number)` are not allowed. Use explicit field declarations instead:

```typescript
// BAD — will fail with erasableSyntaxOnly
class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

// GOOD
class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
```

### Zod v4 + @hookform/resolvers

This project uses **zod v4** (`^4.3.6`) but imports from `"zod"` (not `"zod/v4"`). The resolver import is `@hookform/resolvers/zod` (not `@hookform/resolvers/zod/v4`). The `z.email()` shorthand doesn't work well with the zodResolver — use `z.string().min(1, "...").email("...")` instead.

For optional email fields that can be empty strings, use: `z.string().email("...").or(z.literal(""))`.

### HTML input type="email" vs Zod validation

Don't use `type="email"` on inputs when zod handles email validation. The HTML5 constraint validation in jsdom interferes with form submission in tests and prevents zod errors from appearing. Use `type="text"` and let zod validate.

### shadcn/ui component installation

When running `npx shadcn@latest add <component>`, the CLI may place files in a literal `@/` directory instead of `src/`. Always verify components land in `src/components/ui/`. The `sonner.tsx` component ships with `next-themes` dependency and a circular self-import — it was rewritten to import directly from `"sonner"` and hardcode `theme="light"`.

### Tailwind CSS v4

Tailwind v4 uses `@import "tailwindcss"` in CSS (no `@tailwind` directives). Configuration is via the `@tailwindcss/vite` plugin, not a `tailwind.config.js` file. The shadcn/ui theme uses oklch color values defined as CSS custom properties in `index.css`.

### Vitest configuration

The `/// <reference types="vitest/config" />` triple-slash directive is required at the top of `vite.config.ts` for the `test` property to be recognized by TypeScript. Without it, `tsc` will error on the test config.

### Python 3.9 compatibility

The dev machine runs Python 3.9.6. Use `Optional[str]` and `List[Type]` from `typing` instead of `str | None` and `list[Type]` union syntax (which requires Python 3.10+). The Docker image uses Python 3.12 so the runtime is fine — this only matters for local development and tests.

### Docker on ARM Macs for Lambda

Two flags are critical when building Docker images on Apple Silicon for AWS Lambda (x86_64):
- `--platform linux/amd64` — cross-compile for Lambda's architecture
- `--provenance=false` — prevents Docker from creating a multi-platform OCI manifest with attestation layers that Lambda doesn't support. Without this flag, `CreateFunction` fails with "image manifest media type not supported".

### DynamoDB GSI pattern

The feedback table uses a single-table-ish pattern: every item has `pk="FEEDBACK"` as a fixed partition key in the GSI (`created-at-index`), with `createdAt` as the sort key. This allows efficient sorted queries across all feedback items. The table's actual partition key is `id` (UUID).

### JWT verification

The backend verifies Cognito JWTs using python-jose with RS256. JWKS are fetched from Cognito's well-known endpoint and cached via `@lru_cache()`. The `cognito:groups` claim from the ID token is used for RBAC. The `admin` group implicitly passes all role checks in `require_group()`.

### Amplify v6 auth

The frontend uses Amplify v6's modular imports (`aws-amplify/auth`). `Amplify.configure()` is called in `services/auth.ts` at module load time with Cognito config from env vars. The `AuthContext` extracts user info (sub, email, groups) from the ID token payload after `fetchAuthSession()`.

### Google OAuth (Cognito + Amplify)

Google OAuth uses Cognito's hosted UI as the OAuth intermediary. The flow is: frontend calls `signInWithRedirect({ provider: "Google" })` → browser redirects to Cognito hosted UI → Cognito redirects to Google → user authenticates → Google redirects back to Cognito → Cognito exchanges the authorization code and redirects to the app with tokens.

Key infrastructure:
- **Cognito domain**: `stevendavis-auth` (prefix domain, creates `stevendavis-auth.auth.us-east-1.amazoncognito.com`)
- **Google identity provider**: configured in Cognito with Google's OAuth client ID/secret (stored in `terraform.tfvars`, gitignored)
- **Authorized redirect URI in Google Cloud Console**: `https://stevendavis-auth.auth.us-east-1.amazoncognito.com/oauth2/idpresponse`
- **Callback/logout URLs**: Must include trailing slash (`https://stevendavis.click/`, `http://localhost:5173/`) — Amplify appends it

The `AuthContext` uses a `Hub` listener from `aws-amplify/utils` to detect `signInWithRedirect` and `signInWithRedirect_failure` events and refresh the session accordingly. The `auth.ts` config conditionally includes the `loginWith.oauth` block only when `VITE_COGNITO_DOMAIN` is set, so tests (which don't set env vars) won't try to initialize OAuth.

Google OAuth credentials are managed in Google Cloud Console project `project-27b47351-7be5-4925-984`. If credentials are regenerated, update `terraform.tfvars` and re-apply.

### Test patterns

**Frontend tests** mock `@/services/auth` module-wide with `vi.mock()` to prevent Amplify from actually initializing. Each test file wraps components in the necessary providers (AuthContext.Provider, BrowserRouter, QueryClientProvider). Global `fetch` is mocked via `globalThis.fetch = vi.fn()` for API tests.

**Backend tests** use moto's `mock_aws` context manager to mock DynamoDB and Cognito. Token verification is patched with `unittest.mock.patch` to return controlled user claims. The test fixtures create real table structures matching the Terraform config (including the GSI).

## Subdirectory Documentation

Each subdirectory has its own `CLAUDE.md` with focused, directory-specific guidance:

- `frontend/CLAUDE.md` — React app commands, routes, conventions, test patterns
- `backend/CLAUDE.md` — FastAPI endpoints, deploy steps, Python gotchas, test patterns
- `infra/CLAUDE.md` — Terraform files, AWS resource IDs, staged deployment, architecture

When working within a single subdirectory, prefer the local `CLAUDE.md` for context. This root file covers cross-cutting concerns and the full system overview.

## Notes

- Domain `stevendavis.click` is registered via Route 53. Nameservers match the Terraform-managed hosted zone.
- The `next-themes` package is listed in `package.json` as a shadcn/ui dependency but is not actually used (sonner.tsx was rewritten to remove it). It can be safely removed.
- Backend dependencies are unpinned in `requirements.txt`. For reproducible builds, consider pinning versions.
- The Dockerfile uses `public.ecr.aws/lambda/python:3.12` which includes boto3 pre-installed. This is a Lambda-specific base image with the Runtime Interface Client baked in.
