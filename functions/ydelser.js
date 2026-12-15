import { servicePage } from './_servicePage.js';
export function onRequest({request}) {
  const url = new URL(request.url);
  if (url.pathname.endsWith('/')) {
    url.pathname = '/ydelser';
    return Response.redirect(url, 308);
  }
  return servicePage();
}
