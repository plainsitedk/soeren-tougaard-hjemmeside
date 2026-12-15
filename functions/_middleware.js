// Canonical host for public documents only. Leave authenticated/API requests alone.
export function onRequest({request, next}) {
  const url = new URL(request.url);
  if (url.hostname !== 'www.tougaardkommunikation.dk' ||
      !['GET', 'HEAD'].includes(request.method) ||
      /^\/(api\/|stats(?:\.html)?$|blog-admin(?:\.html)?$)/.test(url.pathname)) {
    return next();
  }
  url.hostname = 'tougaardkommunikation.dk';
  if (url.pathname === '/index.html') url.pathname = '/';
  if (['/ydelser.html', '/ydelser/'].includes(url.pathname)) url.pathname = '/ydelser';
  return Response.redirect(url, 301);
}
