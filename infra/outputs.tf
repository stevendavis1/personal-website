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
