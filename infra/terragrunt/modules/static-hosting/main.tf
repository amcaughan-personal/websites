# Hosting for every static site: one private bucket with a folder per site, behind one CloudFront
# distribution on the Free flat-rate plan. The plan has no overage charges, so traffic can't run
# up a CloudFront or WAF bill. An account gets three Free plans, which is why the sites share one.

data "aws_caller_identity" "current" {}

# --------------------------------------------------------------------------------------
# Files: private, readable only through this distribution
# --------------------------------------------------------------------------------------

resource "aws_s3_bucket" "sites" {
  #checkov:skip=CKV_AWS_21:Versioning: every file is built from git, which has the history
  #checkov:skip=CKV_AWS_18:Access logs: CloudFront's metrics are enough at this scale
  #checkov:skip=CKV_AWS_144:Replication: every file can be rebuilt from git
  #checkov:skip=CKV_AWS_145:KMS: the files are public web pages; S3's own encryption is enough
  #checkov:skip=CKV2_AWS_62:Event notifications: nothing needs them
  bucket = "${var.name}-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_public_access_block" "sites" {
  bucket = aws_s3_bucket.sites.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "sites" {
  bucket = aws_s3_bucket.sites.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "sites" {
  bucket = aws_s3_bucket.sites.id

  rule {
    id     = "drop-unfinished-uploads"
    status = "Enabled"
    filter {}

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

data "aws_iam_policy_document" "sites" {
  # Listing makes a missing file a 404; without it S3 answers 403, the same as a WAF block.
  # Visitors can't list anything: the router always asks for a file.
  statement {
    sid       = "ReadThroughCloudFront"
    actions   = ["s3:GetObject", "s3:ListBucket"]
    resources = [aws_s3_bucket.sites.arn, "${aws_s3_bucket.sites.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:SourceArn"
      values   = [aws_cloudfront_distribution.this.arn]
    }
  }

  statement {
    sid       = "HttpsOnly"
    effect    = "Deny"
    actions   = ["s3:*"]
    resources = [aws_s3_bucket.sites.arn, "${aws_s3_bucket.sites.arn}/*"]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "sites" {
  bucket = aws_s3_bucket.sites.id
  policy = data.aws_iam_policy_document.sites.json

  depends_on = [aws_s3_bucket_public_access_block.sites]
}

# --------------------------------------------------------------------------------------
# WAF (CloudFront web ACLs live in us-east-1). The Free plan allows up to 5 rules.
# --------------------------------------------------------------------------------------

resource "aws_wafv2_web_acl" "this" {
  #checkov:skip=CKV2_AWS_31:WAF logging: metrics and sampled requests are enough at this scale
  #checkov:skip=CKV_AWS_192:Log4j rule group: there is no Java, or any server, behind this
  provider = aws.us_east_1
  name     = var.name
  scope    = "CLOUDFRONT"

  default_action {
    allow {}
  }

  rule {
    name     = "rate-limit-per-ip"
    priority = 0
    action {
      block {}
    }
    statement {
      rate_based_statement {
        limit                 = var.requests_per_5_minutes_per_ip
        evaluation_window_sec = 300
        aggregate_key_type    = "IP"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.name}-rate-limit"
      sampled_requests_enabled   = true
    }
  }

  rule {
    name     = "aws-ip-reputation"
    priority = 1
    override_action {
      none {}
    }
    statement {
      managed_rule_group_statement {
        vendor_name = "AWS"
        name        = "AWSManagedRulesAmazonIpReputationList"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.name}-ip-reputation"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = var.name
    sampled_requests_enabled   = true
  }
}

# --------------------------------------------------------------------------------------
# CloudFront
# --------------------------------------------------------------------------------------

data "aws_cloudfront_cache_policy" "caching_optimized" {
  name = "Managed-CachingOptimized" # follows each file's Cache-Control, set when it's uploaded
}

data "aws_cloudfront_response_headers_policy" "security" {
  name = "Managed-SecurityHeadersPolicy"
}

resource "aws_cloudfront_origin_access_control" "sites" {
  name                              = var.name
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_function" "router" {
  name    = "${var.name}-router"
  comment = "Picks the site's folder from the host name, and the file from the path"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = templatefile("${path.module}/router.js", { domain = var.domain })
}

resource "aws_cloudfront_distribution" "this" {
  #checkov:skip=CKV_AWS_374:Geo restriction: the sites are for everyone
  #checkov:skip=CKV_AWS_86:Access logs: metrics are enough at this scale
  #checkov:skip=CKV_AWS_310:Origin failover: there is a single origin
  #checkov:skip=CKV_AWS_305:Default root object: the router handles / for every site
  #checkov:skip=CKV_AWS_174:Default *.cloudfront.net certificate until the domain is connected
  #checkov:skip=CKV2_AWS_42:Same
  #checkov:skip=CKV2_AWS_47:Log4j rules: no Java anywhere
  enabled         = true
  comment         = var.name
  is_ipv6_enabled = true
  http_version    = "http2and3"
  web_acl_id      = aws_wafv2_web_acl.this.arn

  origin {
    origin_id                = "sites"
    domain_name              = aws_s3_bucket.sites.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.sites.id
  }

  default_cache_behavior {
    target_origin_id       = "sites"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true

    cache_policy_id            = data.aws_cloudfront_cache_policy.caching_optimized.id
    response_headers_policy_id = data.aws_cloudfront_response_headers_policy.security.id

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.router.arn
    }
  }

  # Fetched straight from the bucket, not through the router.
  custom_error_response {
    error_code            = 404
    response_code         = 404
    response_page_path    = "/www/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

resource "aws_pricingplanmanager_subscription" "free" {
  provider    = aws.us_east_1
  plan_family = "CloudFront"
  plan_tier   = "FREE"
  resource_arns = [
    aws_cloudfront_distribution.this.arn,
    aws_wafv2_web_acl.this.arn,
  ]
}

# --------------------------------------------------------------------------------------
# What the publish workflow needs. personal-infra's GitHub stack turns these into variables: of
# the production environment, or of the whole repo, since building the sites needs the URL too.
# --------------------------------------------------------------------------------------

resource "aws_ssm_parameter" "github" {
  #checkov:skip=CKV2_AWS_34:Neither value is a secret
  for_each = {
    "production/DISTRIBUTION_ID" = aws_cloudfront_distribution.this.id
    "SITE_URL"                   = "https://${aws_cloudfront_distribution.this.domain_name}"
  }

  name  = "/github/websites/${each.key}"
  type  = "String"
  value = each.value
}
