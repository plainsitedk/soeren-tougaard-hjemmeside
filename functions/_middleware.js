// Staging only. Apply to static HTML and dynamic pages, including errors.
export async function onRequest({next}) {
  const response = await next();
  const result = new Response(response.body, response);
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return result;
}
