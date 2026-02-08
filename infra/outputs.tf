output "cloudfront_url" {
  description = "CloudFront distribution URL (use for testing before DNS is configured)"
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID (used for cache invalidation)"
  value       = aws_cloudfront_distribution.site.id
}

output "s3_bucket_name" {
  description = "S3 bucket name for deploying site files"
  value       = aws_s3_bucket.site.bucket
}

output "nameservers" {
  description = "Route 53 nameservers (update your registrar to use these)"
  value       = var.domain_name != "" ? aws_route53_zone.site[0].name_servers : []
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.users.id
}

output "cognito_client_id" {
  description = "Cognito User Pool Client ID"
  value       = aws_cognito_user_pool_client.web.id
}

output "cognito_domain" {
  description = "Cognito User Pool domain (for OAuth)"
  value       = aws_cognito_user_pool_domain.main.domain
}

output "dynamodb_table_name" {
  description = "DynamoDB feedback table name"
  value       = aws_dynamodb_table.feedback.name
}

output "ecr_repository_url" {
  description = "ECR repository URL for backend Docker images"
  value       = aws_ecr_repository.backend.repository_url
}

output "api_gateway_url" {
  description = "API Gateway endpoint URL"
  value       = aws_apigatewayv2_api.api.api_endpoint
}

output "lambda_function_name" {
  description = "Lambda function name"
  value       = aws_lambda_function.backend.function_name
}
