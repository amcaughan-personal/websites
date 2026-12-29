// Runs in CloudFront on every request, before its cache. Picks the site's folder in the bucket
// from the host name, and the file within it from the path:
//
//   example.com/posts/hello/  ->  /www/posts/hello/index.html
//   game.example.com/         ->  /game/index.html
//
// Tested by router.test.mjs. Terraform fills in the domain.
const DOMAIN = '${domain}';

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: { location: { value: location } },
  };
}

function siteFor(host) {
  if (DOMAIN && host.endsWith('.' + DOMAIN)) {
    return host.slice(0, -DOMAIN.length - 1);
  }
  return 'www';
}

function handler(event) {
  const request = event.request;
  const host = request.headers.host.value.toLowerCase();

  // One slash at the start, so a redirect below can't be read as another site (//evil.example).
  const path = request.uri.replace(/^[\/\\]+/, '/');

  if (DOMAIN && host === 'www.' + DOMAIN) {
    return redirect('https://' + DOMAIN + path);
  }

  if (path.endsWith('/')) {
    request.uri = '/' + siteFor(host) + path + 'index.html';
    return request;
  }

  // No file extension: it's a page, whose address ends in a slash.
  if (!path.split('/').pop().includes('.')) {
    return redirect(path + '/');
  }

  request.uri = '/' + siteFor(host) + path;
  return request;
}
