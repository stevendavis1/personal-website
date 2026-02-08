variable "domain_name" {
  description = "Root domain name (e.g. stevendavis.com). Set once purchased."
  type        = string
  default     = "stevendavis.click"
}

variable "aws_region" {
  description = "AWS region. Must be us-east-1 for CloudFront ACM certificates."
  type        = string
  default     = "us-east-1"
}

variable "google_client_id" {
  description = "Google OAuth 2.0 Client ID"
  type        = string
  sensitive   = true
}

variable "google_client_secret" {
  description = "Google OAuth 2.0 Client Secret"
  type        = string
  sensitive   = true
}
