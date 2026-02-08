# Infrastructure — Terraform (AWS)

Terraform configuration managing all AWS resources for the personal website at `stevendavis.click`.

## Tech Stack

- **Terraform** with AWS provider ~> 5.0
- **AWS Region**: us-east-1

## Commands

```bash
terraform init
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

## File Layout

```
main.tf              S3 bucket (stevendavis.click) + CloudFront distribution (2 origins, OAC) + ACM certificate
dns.tf               Route 53 hosted zone + A records (root + www) + ACM DNS validation
cognito.tf           User pool (email as username), app client (SRP + OAuth), Cognito domain, Google IdP, groups (admin, feedback-viewer)
dynamodb.tf          Feedback table (id PK) + GSI (pk="FEEDBACK", createdAt sort key)
ecr.tf               ECR repository + lifecycle policy (keep last 5 images)
lambda.tf            IAM role/policy + Lambda function (Docker image, 256MB, 30s timeout)
api_gateway.tf       HTTP API (v2) + Lambda integration + $default route + $default stage (auto-deploy)
variables.tf         Input variables (domain_name, aws_region, google_client_id, google_client_secret)
outputs.tf           All resource identifiers
terraform.tfvars     Google OAuth credentials (gitignored, sensitive)
```

## AWS Resources

| Resource | Identifier |
|----------|-----------|
| S3 bucket | `stevendavis.click` |
| CloudFront distribution | `E12PF4NAOCXG6J` |
| Route 53 hosted zone | `Z09783821VJNIVDJ0PK89` |
| Cognito User Pool | `us-east-1_KNiA8jR4X` |
| Cognito Client | `71o5qv1p4q2b89k665lmljdcte` |
| Cognito Domain | `stevendavis-auth.auth.us-east-1.amazoncognito.com` |
| DynamoDB table | `personal-website-feedback` |
| ECR repo | `882498445354.dkr.ecr.us-east-1.amazonaws.com/personal-website-backend` |
| Lambda function | `personal-website-backend` |
| API Gateway | `xpuciuqhol` (HTTP API, $default stage, auto-deploy) |

## Architecture

```
CloudFront (E12PF4NAOCXG6J)
  ├── Default origin: S3 (stevendavis.click) → React SPA
  │     Custom error responses: 403 & 404 → 200 /index.html (SPA routing)
  └── Ordered cache behavior: /api/* → API Gateway → Lambda → FastAPI
        CachingDisabled policy + AllViewerExceptHostHeader origin request policy
```

S3 returns 403 (not 404) for missing objects when using OAC. Both 403 and 404 custom error responses return `200 /index.html` so React Router handles client-side routing.

## Cognito Groups

- **admin** — full access, can manage user group memberships, implicitly passes all role checks
- **feedback-viewer** — can view feedback list page and `GET /api/feedback`

Admin user: `steven@stevendavis.click` (member of both groups).

## Key Conventions and Gotchas

### Staged Deployment (First-Time Setup)

If creating Lambda for the first time, the ECR image must exist before `terraform apply` creates the Lambda resource. Workflow:

1. Comment out `aws_lambda_function.backend` in `lambda.tf`, the entire `api_gateway.tf`, the API Gateway origin + `/api/*` cache behavior in `main.tf`, and related outputs in `outputs.tf`
2. `terraform apply` to create ECR, Cognito, DynamoDB, S3, CloudFront
3. Build and push Docker image to ECR (see `backend/CLAUDE.md`)
4. Uncomment everything
5. `terraform apply` again to create Lambda, API Gateway, and wire up CloudFront

### Sensitive Variables

`terraform.tfvars` contains Google OAuth client ID and secret — it is gitignored. These credentials are from Google Cloud Console project `project-27b47351-7be5-4925-984`. If regenerated, update `terraform.tfvars` and re-apply.

### Cognito OAuth Callback URLs

Callback and logout URLs must include trailing slashes (`https://stevendavis.click/`, `http://localhost:5173/`) — Amplify appends them.

### CloudFront + API Gateway

The `/api/*` ordered cache behavior uses `CachingDisabled` policy and `AllViewerExceptHostHeader` origin request policy so API requests pass through to Lambda unmodified. The Host header is excluded because API Gateway needs its own hostname, not the CloudFront domain.

### Lambda IAM Permissions

The Lambda IAM role grants:
- DynamoDB `PutItem`, `Query` on the feedback table and its GSI
- Cognito `AdminAddUserToGroup`, `AdminRemoveUserFromGroup` on the user pool
- CloudWatch Logs for Lambda execution logs

### Domain Registration

`stevendavis.click` is registered via Route 53. Nameservers in the registration must match the hosted zone NS records.
