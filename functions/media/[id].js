export async function onRequestGet({params,env}){
 const file=/^[a-f0-9-]{36}$/.test(params.id)&&await env.TOUGAARD_STAGE.get('image:'+params.id,'arrayBuffer');
 return file?new Response(file,{headers:{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=86400'}}):new Response(null,{status:404});
}
