# websites

My websites, hosted on AWS for close to nothing: static files in a private S3 bucket, behind one
CloudFront distribution on its Free flat-rate plan.

## How it works

```mermaid
flowchart LR
  visitor([Visitor]) --> waf[WAF<br/>rate limit, bad IPs] --> router[Router<br/>host name → folder] --> cf[CloudFront cache] --> s3[(Private S3 bucket<br/>a folder per site)]
```

Each folder in `sites/` is a site. `sites/www` is the main one, and any other folder, say
`sites/game`, is served at that subdomain. A new site needs no new infrastructure.

**What it can cost:** CloudFront and WAF have no overage charges on the Free plan, whatever the
traffic. S3 charges for uploads and for reads CloudFront hasn't cached, usually pennies a month.

## Infrastructure

`infra/terragrunt/` has one stack, `live/prod/static-hosting`. Pull requests that touch it get the
plan as a comment, and a daily check reports AWS not matching `main`. It's applied by hand, after
merging, in the dev container (VS Code: *Reopen in Container*):

```bash
cd infra/terragrunt/live/prod/static-hosting
terragrunt plan -out=/tmp/plan && terragrunt apply /tmp/plan
```

It publishes `DISTRIBUTION_ID` and `SITE_URL` for the workflows; they reach GitHub the next time
[personal-infra](https://github.com/amcaughan-personal/personal-infra)'s GitHub stack is applied.
That repo also has this one's CI roles and settings.

AI agents get their instructions from [AGENTS.md](AGENTS.md).
