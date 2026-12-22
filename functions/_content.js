import {defaults,readContent} from './_defaults.js';
export function esc(s=''){
 return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
export const jsonScript = data=>JSON.stringify(data).replaceAll('<','\\u003c');
export function clean(html) {
 // Rebuild only editor-supported tags. No style, event or arbitrary attributes.
 return html.replace(/<[^>]*>|</g, token=>{
  if (/^<\/?(p|div|h2|h3|b|i|u|em|strong|blockquote|ul|ol|li|br)>$/i.test(token)||token==='</a>') return token;
  if (/^<br\s*\/>$/.test(token)) return '<br>';
  const match=token.match(/^<a href="((?:https?:\/\/|mailto:|\/(?!\/))[^"<>\s\\]+)">$/);
  return match ? '<a href="'+esc(match[1].replaceAll('&amp;','&'))+'">' : '';
 });
}
export async function published(env,request) {
 if(env.PUBLIC_RELEASES){
  const row=await env.PUBLIC_RELEASES.prepare('SELECT snapshot FROM releases ORDER BY number DESC LIMIT 1').first();
  if(!row)throw Error('Mangler udgivelse');
  return JSON.parse(row.snapshot);
 }
 if(request && new URL(request.url).searchParams.has('version')){
  const version=Number(new URL(request.url).searchParams.get('version'));
  if(version>0&&Number.isSafeInteger(version)&&await authed(request,env)){
   const row=await (env.LIVE_RELEASES||env.CMS_DB).prepare('SELECT snapshot FROM releases WHERE number=?').bind(version).first();
   if(row)return JSON.parse(row.snapshot);
  }
 }
 const data={...defaults};
 const {results}=await env.CMS_DB.prepare('SELECT id,live FROM content').all();
 for(const r of results) {
  if(r.live) data[r.id]=r.id==='home'?{...defaults.home,...JSON.parse(r.live)}:readContent(r.id,r.live);
  else delete data[r.id];
 }
 for(const [id,item] of Object.entries(data)){
  if(item.hidden||(id.startsWith('service/')&&data.layout.hiddenGroups?.includes(item.group)))delete data[id];
 }
 data.prices={rows:data.prices.rows.filter(row=>!row.hidden)};
 return data;
}
export function catalog(data) {
 const all=Object.entries(data).filter(([id])=>id.startsWith('service/')).map(([id,item])=>({...item,slug:id.slice(8)})).sort((a,b)=>a.order-b.order||a.title.localeCompare(b.title,'da'));
 const groups=data.layout.groups.map(i=>{
   const rank=new Map(data.layout.items[i].map((id,n)=>[id.slice(8),n]));
   const slugs=all.filter(x=>x.group===i).map(x=>x.slug)
    .sort((a,b)=>(rank.get(a)??Infinity)-(rank.get(b)??Infinity));
   return [data.groups.names[i],slugs];
 }).filter(g=>g[1].length);
 return {all,groups};
}
export function posts(data){
 return Object.entries(data).filter(([id,x])=>id.startsWith('post/')&&Date.parse(x.createdAt)<=Date.now())
 .map(([id,x])=>({...x,slug:id.slice(5)})).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
}
export function sessionKey(request){
 return request.headers.get('Cookie')?.match(/(?:^|;\s*)cms_session=([a-f0-9-]{36})(?:;|$)/)?.[1];
}
export async function authed(request,env){
 const key=sessionKey(request);
 return !!key&&!!await env.CMS_DB.prepare('SELECT 1 FROM sessions WHERE key=? AND expires>?').bind(key,Date.now()).first();
}
export const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
