output "url" {
  description = "The CloudFront address, which serves sites/www."
  value       = "https://${aws_cloudfront_distribution.this.domain_name}"
}

output "bucket" {
  value = aws_s3_bucket.sites.id
}

output "distribution_id" {
  value = aws_cloudfront_distribution.this.id
}

output "pricing_plan_status" {
  value = aws_pricingplanmanager_subscription.free.status
}
