# Instructions for agents

Read `README.md` first: it says what this project is and how to run it. Update it when that changes.

- Never commit secrets or personal details, even in a private repo: git history keeps them.
- Generated files go in `out/`, private or very large ones in `private/`, credentials in
  `.env`. All are gitignored. Commit everything else the project can't run without.
- Tool versions live in `.tool-versions` (Python: `.python-version`) and nowhere else.
- Before writing CI, check the org's `shared-workflows`. Pin every action to a full commit SHA.
- Keep it simple: don't add tooling, CI or structure the project doesn't need yet.

## This project

- Test the router with `node --test infra/terragrunt/modules/static-hosting/router.test.mjs`.
- `router.js` is a Terraform template and runs in CloudFront's own JavaScript runtime: no imports,
  and `${...}` is Terraform's.
- The bucket's name and the `Repo` tag are what the deploy role in personal-infra is limited to.
- Check a site with `npm run build` in its folder: it type-checks, and rejects posts with bad fields.
- `overrides` in `sites/www/package.json` replaces vulnerable build-time packages; drop it once
  svgo's own versions are fixed.
- The editor keeps a GitHub token in the browser, which any script on the same address could read.
  Never put other people's scripts, games or apps in `sites/www`; give them their own site folder.
- The fields in `sites/www/editor/main.ts` must match those in `src/content.config.ts`.
