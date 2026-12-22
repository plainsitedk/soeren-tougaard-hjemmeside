import {defaults,readContent} from '../_defaults.js';
import {authed,response,clean} from '../_content.js';
const parse=row=>({...row,live:readContent(row.id,row.live),draft:readContent(row.id,row.draft)});
const valid=id=>/^(home|prices|groups|layout|(?:service|post)\/[a-z0-9][a-z0-9-]{0,79})$/.test(id);
function text(t,max=200,required=true){
 if(typeof t!=='string'||t.length>max||(required&&!t.trim()))throw Error('Tjek felterne. Udfyld alle påkrævede felter og forkort eventuelt teksten.');
 return t.trim();
}
function validate(id,v,publish,previous) {
 if(id==='layout'){
  if(!Array.isArray(v.groups)||[...v.groups].sort().join(',')!=='0,1,2,3'||!v.groups.every(Number.isInteger)||
     !Array.isArray(v.items)||v.items.length!==4||!v.items.every(list=>Array.isArray(list)&&list.every(k=>typeof k==='string'&&k.startsWith('service/')&&valid(k)))||
     new Set(v.items.flat()).size!==v.items.flat().length)throw Error('Ugyldig rækkefølge.');
  return {groups:v.groups,items:v.items,hiddenGroups:previous?.hiddenGroups||[]};
 }
 if(id==='home'){
  const out=Object.fromEntries(Object.keys(defaults.home).map(k=>[k,text(v[k],10000)]));
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)||!/^\+?[\d ]{8,20}$/.test(out.phone))throw Error('Tjek telefonnummer og e-mail.');
  return out;
 }
 if(id==='prices'){
  if(!Array.isArray(v.rows)||!v.rows.length||v.rows.length>40)throw Error('Tilføj mellem 1 og 40 priser.');
  return {rows:v.rows.map(r=>({title:text(r.title),sub:text(r.sub,500,false),price:text(r.price),unit:text(r.unit,200,false),hidden:r.hidden===true}))};
 }
 if(id==='groups')return {names:defaults.groups.names.map((_,i)=>text(v.names[i],80))};
 const isPost=id.startsWith('post/');
 const out={title:text(v.title),content:clean(text(v.content,100000,false)),seo:text(v.seo,200,false),description:text(v.description,500,false),group:Number(v.group)};
 if(!Number.isInteger(out.group)||out.group<0||out.group>3)throw Error('Vælg en kategori.');
 const plain=out.content.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').trim();
 if(publish&&!plain)throw Error('Tilføj tekst inden udgivelse.');
 if(!isPost){
  if(!Number.isInteger(v.order)||v.order<0||v.order>999)throw Error('Vælg en placering fra 0 til 999.');
  return {...out,order:v.order,label:text(v.label||v.title)};
 }
 const now=new Date().toISOString();
 const createdAt=v.createdAt?new Date(v.createdAt).toISOString():previous?.createdAt||(publish?now:'');
 const image=text(v.image||'',120,false);
 if(image&&!/^\/media\/[a-f0-9-]{36}$/.test(image))throw Error('Ugyldigt billede.');
 return {...out,image,alt:text(v.alt||'',250,!!image&&publish),related:text(v.related||'',80,false).replace(/[^a-z0-9-]/g,''),excerpt:text(v.excerpt,500,false)||plain.slice(0,170),createdAt,updatedAt:now};
}
export async function onRequest({request,env}) {
 if(!await authed(request,env))return response({error:'Log ind igen.'},401);
 const db=env.CMS_DB;
 if(request.method==='GET'){
  const id=new URL(request.url).searchParams.get('history');
  if(id){
   const {results}=await db.prepare('SELECT * FROM versions WHERE id=? ORDER BY rev DESC LIMIT 20').bind(id).all();
   return response(results.map(parse));
  }
  const docs=Object.fromEntries(Object.entries(defaults).map(([id,live])=>[id,{id,live,draft:null,rev:0}]));
  for(const row of (await db.prepare('SELECT * FROM content').all()).results)docs[row.id]=parse(row);
  for(const key of ["draft","live"]) if(docs.home[key])docs.home[key]={...defaults.home,...docs.home[key]};
  return response(docs);
 }
 if(request.method!=='POST'||request.headers.get('Origin')!==new URL(request.url).origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return response({},403);
 const {id,action,rev,value}=await request.json().catch(()=>({}))||{};
 if(typeof id!=='string'||!valid(id)||!['draft','publish','hide','show','discard','archive'].includes(action))return response({error:'Ugyldig handling eller adresse.'},400);
 const saved=await db.prepare('SELECT * FROM content WHERE id=?').bind(id).first();
 const current=saved?parse(saved):{live:defaults[id]||null,draft:null,rev:0};
 if(current.rev!==rev||(!rev&&defaults[id]&&action==='draft'&&value?.newItem))return response({error:'Indholdet er ændret. Genindlæs siden før du gemmer.'},409);
 let {live,draft}=current;
 if(action==='hide'||action==='show'){
  const hidden=action==='hide';
  if(id==='layout'){
   const i=value?.category;
   if(!Number.isInteger(i)||i<0||i>3)return response({},400);
   const adjust=x=>({...x,hiddenGroups:[...(x.hiddenGroups||[]).filter(n=>n!==i),...(hidden?[i]:[])]});
   live=adjust(live);
   if(draft)draft=adjust(draft);
  }else{
   if(!id.includes('/')||!live)return response({},400);
   if(value){
    try{draft=validate(id,value,false,live)}catch(err){return response({error:err.message},400)}
   }
   live={...live,hidden};
  }
 }else if(action==='archive'){
  if(!id.includes('/'))return response({},400);
  draft=null;live=null;
 }else if(action==='discard')draft=null;
 else {
  let item;
  try {item=validate(id,value,action==='publish',live)}
  catch(e){return response({error:e.message},400)}
  if(action==='publish'){live=item;draft=null}else draft=item;
 }
 const serialize=v=>v?JSON.stringify(v):null;
 const now=new Date().toISOString();
 const args=[id,rev+1,serialize(live),serialize(draft),now];
 const writes=[];
 if(!saved&&defaults[id])writes.push(db.prepare('INSERT OR IGNORE INTO content VALUES (?,0,?,NULL,?)').bind(id,serialize(defaults[id]),now));
 writes.push(db.prepare('INSERT INTO content VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET rev=excluded.rev,live=excluded.live,draft=excluded.draft,changed=excluded.changed WHERE content.rev=excluded.rev-1').bind(...args));
 const result=await db.batch(writes);
 if(!result.at(-1).meta.changes)return response({error:'En anden ændring blev gemt først. Genindlæs siden.'},409);
 return response({id,rev:rev+1,live,draft,changed:now});
}
