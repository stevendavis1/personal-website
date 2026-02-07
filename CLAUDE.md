# Personal Website

Static personal website deployed to AWS (S3 + CloudFront + Route 53).

## Status

- **Live** at https://stevendavis.click (and https://www.stevendavis.click)
- S3 bucket: `stevendavis.click`
- CloudFront distribution: `E12PF4NAOCXG6J`
- Route 53 hosted zone: `Z09783821VJNIVDJ0PK89`
- ACM certificate: DNS-validated for `stevendavis.click` + `www.stevendavis.click`

## Tech Stack

- **Site**: Plain HTML / CSS / JS (no build step)
- **Infra**: Terraform (AWS provider)
- **Hosting**: S3 + CloudFront + Route 53

## Prerequisites

- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) configured with credentials
- [Terraform](https://developer.hashicorp.com/terraform/install) >= 1.5

## Project Structure

```
site/                Static website files
  index.html         Main page (Hero + About + Contact)
  css/style.css      Responsive stylesheet
  assets/            Images (headshot.jpeg)
infra/               Terraform configuration
  main.tf            S3 + CloudFront + ACM
  dns.tf             Route 53 hosted zone + records
  variables.tf       domain_name, aws_region
  outputs.tf         CloudFront URL, bucket name, nameservers
```

## Deploy Site Files

```bash
# Sync site files to S3
aws s3 sync site/ s3://stevendavis.click --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id $(cd infra && terraform output -raw cloudfront_distribution_id) \
  --paths "/*"
```

## Terraform

```bash
cd infra
terraform init
terraform plan
terraform apply
```

## Notes

- Domain `stevendavis.click` is registered via Route 53. The Terraform-managed hosted zone uses its own nameservers — these were updated on the domain registration to match.
- If recreating infrastructure from scratch, remember to update the domain registration's nameservers to match the new hosted zone (they won't match automatically).
