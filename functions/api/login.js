import {response,sessionKey} from '../_content.js';
const cookie=(key,seconds)=>({'Set-Cookie':'cms_session='+key+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+seconds,'Cache-Control':'no-store'});
export async function onRequest({request,env}) {
 if(request.headers.get('Origin')!==new URL(request.url).origin)return response({},403);
 const db=env.CMS_DB, now=Date.now();
 if(request.method==='DELETE'){
  await db.prepare('DELETE FROM sessions WHERE key=?').bind(sessionKey(request)||'').run();
  return Response.json({ok:true},{headers:cookie('',0)});
 }
 if(request.method!=='POST')return response({},405);
 const ip=request.headers.get('CF-Connecting-IP')||'local';
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+Math.floor(now/600000))))).join('.');
 await db.batch([db.prepare('DELETE FROM attempts WHERE expires<?').bind(now),db.prepare('DELETE FROM sessions WHERE expires<?').bind(now)]);
 const count=await db.prepare('INSERT INTO attempts VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET total=total+1 RETURNING total').bind(key,now+600000).first();
 if(count.total>10)return response({error:'For mange forsøg. Vent 10 minutter.'},429);
 const body=await request.json().catch(()=>null);
 if(!env.STAGING_PASSWORD||body?.password!==env.STAGING_PASSWORD)return response({error:'Forkert adgangskode.'},401);
 const token=crypto.randomUUID();
 await db.batch([db.prepare('DELETE FROM attempts WHERE key=?').bind(key),db.prepare('INSERT INTO sessions VALUES (?,?)').bind(token,now+43200000)]);
 return Response.json({ok:true},{headers:cookie(token,43200)});
}
