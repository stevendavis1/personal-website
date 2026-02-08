# ── Cognito User Pool ──

resource "aws_cognito_user_pool" "users" {
  name = "personal-website-users"

  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]

  password_policy {
    minimum_length    = 8
    require_uppercase = true
    require_lowercase = true
    require_numbers   = true
    require_symbols   = false
  }
}

# ── ACM Certificate for Cognito Custom Domain ──

resource "aws_acm_certificate" "auth" {
  count             = var.domain_name != "" ? 1 : 0
  domain_name       = "auth.${var.domain_name}"
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "auth_cert_validation" {
  for_each = var.domain_name != "" ? {
    for dvo in aws_acm_certificate.auth[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  } : {}

  zone_id = aws_route53_zone.site[0].zone_id
  name    = each.value.name
  type    = each.value.type
  ttl     = 300
  records = [each.value.record]
}

resource "aws_acm_certificate_validation" "auth" {
  count                   = var.domain_name != "" ? 1 : 0
  certificate_arn         = aws_acm_certificate.auth[0].arn
  validation_record_fqdns = [for r in aws_route53_record.auth_cert_validation : r.fqdn]
}

# ── Cognito Custom Domain ──

resource "aws_cognito_user_pool_domain" "main" {
  domain          = "auth.${var.domain_name}"
  certificate_arn = aws_acm_certificate_validation.auth[0].certificate_arn
  user_pool_id    = aws_cognito_user_pool.users.id
}

# ── DNS Record for Cognito Custom Domain ──

resource "aws_route53_record" "auth" {
  count   = var.domain_name != "" ? 1 : 0
  zone_id = aws_route53_zone.site[0].zone_id
  name    = "auth.${var.domain_name}"
  type    = "A"

  alias {
    name                   = aws_cognito_user_pool_domain.main.cloudfront_distribution
    # Fixed CloudFront hosted zone ID (applies to all CloudFront distributions)
    zone_id                = "Z2FDTNDATAQYW2"
    evaluate_target_health = false
  }
}

# ── Google Identity Provider ──

resource "aws_cognito_identity_provider" "google" {
  user_pool_id  = aws_cognito_user_pool.users.id
  provider_name = "Google"
  provider_type = "Google"

  provider_details = {
    client_id                     = var.google_client_id
    client_secret                 = var.google_client_secret
    authorize_scopes              = "openid email profile"
    attributes_url                = "https://people.googleapis.com/v1/people/me?personFields="
    attributes_url_add_attributes = "true"
    authorize_url                 = "https://accounts.google.com/o/oauth2/v2/auth"
    oidc_issuer                   = "https://accounts.google.com"
    token_request_method          = "POST"
    token_url                     = "https://oauth2.googleapis.com/token"
  }

  attribute_mapping = {
    email    = "email"
    username = "sub"
  }
}

# ── User Pool Client ──

resource "aws_cognito_user_pool_client" "web" {
  name         = "web-client"
  user_pool_id = aws_cognito_user_pool.users.id

  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
  ]

  supported_identity_providers = ["COGNITO", "Google"]

  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email", "profile"]
  allowed_oauth_flows_user_pool_client = true

  callback_urls = [
    "http://localhost:5173/",
    "https://stevendavis.click/",
  ]

  logout_urls = [
    "http://localhost:5173/",
    "https://stevendavis.click/",
  ]

  depends_on = [aws_cognito_identity_provider.google]
}

# ── User Pool Groups ──

resource "aws_cognito_user_group" "admin" {
  name         = "admin"
  user_pool_id = aws_cognito_user_pool.users.id
}

resource "aws_cognito_user_group" "feedback_viewer" {
  name         = "feedback-viewer"
  user_pool_id = aws_cognito_user_pool.users.id
}
