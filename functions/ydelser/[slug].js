import { servicePage } from '../_servicePage.js';
export function onRequest({params, request,env}) {
  const url = new URL(request.url);
  if (url.pathname.endsWith('/')) {
    url.pathname = url.pathname.slice(0, -1);
    return Response.redirect(url, 308);
  }
  return servicePage(env,request,params.slug);
}
