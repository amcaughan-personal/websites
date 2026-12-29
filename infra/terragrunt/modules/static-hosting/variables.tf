variable "name" {
  description = "Names the resources; the bucket is <name>-<account ID>."
  type        = string
}

variable "domain" {
  description = "The apex domain, e.g. example.com. Empty until it's connected: everything is then served from sites/www at the CloudFront address."
  type        = string
  default     = ""
}

variable "requests_per_5_minutes_per_ip" {
  description = "Above this, an IP is blocked (403) until its rate drops again."
  type        = number
}
