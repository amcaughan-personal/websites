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

## Writing a post

A post is a folder in `sites/www/src/content/posts/` with an `index.md` and its pictures. The
folder's name becomes the address.

```markdown
---
title: In Rainbows # optional: a quick thought can go without
date: 2026-12-29
section: albums # one of those in src/sections.ts
summary: One line for the lists. # optional
creator: Radiohead # these four are for reviews, all optional
year: 2007
rating: 4.5
cover: in-rainbows.webp
---

The post itself.
```

Merging it to `main` publishes it a few minutes later.

Phones hide details in photos, such as where they were taken. The build fails if a picture still has
any, but by then it's on GitHub, so remove them first.

To add a section, add it to `sites/www/src/sections.ts`; its page follows.

## Running it

With Node at the version in `.tool-versions`:

```bash
cd sites/www && npm ci && npm run dev   # http://localhost:4321
```

`scripts/build-sites.sh` builds every site as CI does. A folder in `sites/` without a
`package.json` is published as it is, so a plain HTML game needs no build.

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
