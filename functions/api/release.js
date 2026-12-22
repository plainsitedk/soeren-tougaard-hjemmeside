import {authed,published,response} from '../_content.js';
import {readRelease,releaseDB,ready,diff} from '../_release.js';

export async function onRequest({request,env}){
 if(!env.CMS_DB||!await authed(request,env))return response({},401);
 const url=new URL(request.url);
 const live=!!env.LIVE_RELEASES;
 if(live&&(env.PUBLISH_ENABLED!=='yes'||url.hostname!=='staging.soeren-tougaard-hjemmeside.pages.dev'))return response({error:'Udgivelse er ikke aktiveret her.'},403);
 const db=releaseDB(env);
 const current=await readRelease(db);
 const version=current?.number||0;
 const restore=Number(url.searchParams.get('restore')||0);
 if(!Number.isSafeInteger(restore)||restore<0)return response({},400);
 const saved=restore?await readRelease(db,restore):null;
 if(restore&&!saved)return response({error:'Versionen findes ikke.'},404);
 const {output,skipped}=saved?{output:saved.snapshot,skipped:[]}:ready(await published(env));
 const changes=diff(current?.snapshot||{},output);
 const snapshot=JSON.stringify(output);
 const problems=[];
 if(!output.home||!output.groups||!output.layout||!output.prices)problems.push('Der mangler obligatorisk indhold. Tjek forsidetekster og priser.');
 if(!Object.keys(output).some(k=>k.startsWith('service/')))problems.push('Mindst én ydelse skal være synlig.');
 if(!output.prices?.rows.length)problems.push('Prislisten er tom.');
 if(new TextEncoder().encode(snapshot).length>1800000)problems.push('Indholdet overstiger størrelsesgrænsen for en udgivelse.');
 const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([live,version,restore,snapshot]))))).join('.');
 if(request.method==='GET'){
  const history=(await db.prepare('SELECT number,created,restored FROM releases ORDER BY number DESC LIMIT 20').all()).results;
  const drafts=await env.CMS_DB.prepare('SELECT COUNT(*) AS n FROM content WHERE draft IS NOT NULL').first();
  return response({version,changes,skipped,history,restore,problems,fingerprint,live,drafts:drafts.n});
 }
 if(request.method!=='POST'||request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json'))return response({},403);
 const body=await request.json().catch(()=>null);
 if(body?.confirmation!==(live?'tougaardkommunikation.dk':'test'))return response({error:'Bekræft udgivelsen.'},400);
 if(body.fingerprint!==fingerprint)return response({error:'Indholdet er ændret. Opdatér oversigten og kontrollér ændringerne igen.'},409);
 if(problems.length||!changes.length)return response({error:problems[0]||'Ingen ændringer.'},400);
 if(live){
  for(const item of Object.values(output)){
   if(!item.image)continue;
   const key='image:'+item.image.split('/').pop();
   if(await env.LIVE_MEDIA.get(key,'arrayBuffer'))continue;
   const bytes=await env.TOUGAARD_STAGE.get(key,'arrayBuffer');
   if(!bytes)return response({error:'Et artikelbillede mangler. Tjek billedet inden udgivelse.'},400);
   await env.LIVE_MEDIA.put(key,bytes);
  }
 }
 const result=await db.prepare('INSERT OR IGNORE INTO releases(number,created,restored,snapshot) VALUES (?,?,?,?)')
  .bind(version+1,new Date().toISOString(),restore||null,snapshot).run();
 if(!result.meta.changes)return response({error:'Ny version fundet. Opdatér oversigten.'},409);
 return response({ok:true,version:version+1,live});
}
