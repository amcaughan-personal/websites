// node --test infra/terragrunt/modules/static-hosting/router.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('./router.js', import.meta.url), 'utf8');

function route(host, uri, domain = 'example.com') {
  const handler = new Function(source.replace('${domain}', domain) + '; return handler;')();
  const result = handler({ request: { uri, headers: { host: { value: host } } } });
  return result.statusCode ? `301 ${result.headers.location.value}` : result.uri;
}

test('serves the main site at the apex domain', () => {
  assert.equal(route('example.com', '/'), '/www/index.html');
  assert.equal(route('example.com', '/posts/hello/'), '/www/posts/hello/index.html');
  assert.equal(route('example.com', '/_astro/a.css'), '/www/_astro/a.css');
});

test('serves each subdomain from its own folder', () => {
  assert.equal(route('game.example.com', '/'), '/game/index.html');
  assert.equal(route('GAME.example.com', '/play.js'), '/game/play.js');
});

test('serves the main site at the CloudFront address', () => {
  assert.equal(route('d123.cloudfront.net', '/', ''), '/www/index.html');
  assert.equal(route('d123.cloudfront.net', '/'), '/www/index.html');
});

test('redirects www, and pages without a trailing slash', () => {
  assert.equal(route('www.example.com', '/a/'), '301 https://example.com/a/');
  assert.equal(route('example.com', '/posts/hello'), '301 /posts/hello/');
});

test("doesn't redirect to other sites", () => {
  assert.equal(route('example.com', '//evil.test/x'), '301 /evil.test/x/');
  assert.equal(route('example.com', '/\\evil'), '301 /evil/');
});
