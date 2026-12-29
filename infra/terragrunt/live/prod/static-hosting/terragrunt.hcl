include "root" {
  path = find_in_parent_folders("root.hcl")
}

terraform {
  source = "${get_repo_root()}/infra/terragrunt/modules/static-hosting"
}

inputs = {
  name = "websites"

  # A page is a handful of requests, so this is far above what a person needs.
  requests_per_5_minutes_per_ip = 1000
}
