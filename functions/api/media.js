import {authed,response} from '../_content.js';
export async function onRequestPost({request,env}){
 if(!await authed(request,env)||request.headers.get('origin')!==new URL(request.url).origin)return response({},403);
 if(request.headers.get('content-type')!=='image/webp'||Number(request.headers.get('content-length'))>2000000)return response({},415);
 const bytes=await request.arrayBuffer();
 const magic=new TextDecoder().decode(bytes.slice(0,12));
 if(bytes.byteLength>2000000||!magic.startsWith('RIFF')||!magic.endsWith('WEBP'))return response({},400);
 const key=crypto.randomUUID();
 await env.TOUGAARD_STAGE.put('image:'+key,bytes);
 return response({image:'/media/'+key});
}
