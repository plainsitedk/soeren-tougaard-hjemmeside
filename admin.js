'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const main=$('main'), dialog=$('dialog');
const e=(value='')=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const paths={
 udgiv:'M12 16V3m-6 6 6-6 6 6M4 15v6h16v-6',
 overblik:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 statistik:'M4 20V10m8 10V4m8 16v-7',
 blog:'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4 M13 21h8',
 ydelser:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 home:'M3 10l9-8 9 8v11h-7v-7h-4v7H3z',
 prices:'M3 3h9l10 10-9 9L3 12z M8 8h.1',
 groups:'M3 6h18M3 12h18M3 18h18',
 exit:'M10 3H4v18h6 M9 12h13m-5-5 5 5-5 5',
 next:'M9 5l7 7-7 7', plus:'M12 4v16M4 12h16',arkiv:'M3 4h18v5H3z M5 9v12h14V9 M10 13h4'
};
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const nav={overblik:'Overblik',statistik:'Statistik',blog:'Blog',ydelser:'Ydelser',groups:'Kategorier',home:'Forside',prices:'Priser',arkiv:'Arkiv',udgiv:'Udgiv til live'};
for(const el of $$('.brand'))el.append($('#logo').content.cloneNode(true));
$('nav').innerHTML=Object.entries(nav).map(([id,name])=>(id==='blog'?'<small>Indhold</small>':'')+`<a href="#${id}">${icon(id)}${name}</a>`).join('');
$('#logout').innerHTML=icon('exit');
let docs,stats,dirty=false,route='',editing,model,timer;
function notify(msg){
 clearTimeout(timer);
 $('#notice').textContent=msg;$('#notice').hidden=false;
 timer=setTimeout(()=>$('#notice').hidden=true,4200);
}
function modal(title,html){
 $('#dialogtitle').textContent=title;
 $('#modal').innerHTML=html;
 dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
function showGate(){
 $('#app').hidden=true;$('#gate').hidden=false;
 if(dialog.open)dialog.close();
}
async function request(path,method='GET',body){
 const res=await fetch('/api/'+path,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const data=await res.json().catch(()=>({}));
 if(res.status===401)showGate();
 if(!res.ok)throw Error(data.error||'Kunne ikke hente data. Prøv igen.');
 return data;
}
function toggleMenu(open){
 $('aside').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>toggleMenu(!$('aside').classList.contains('open'));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape')toggleMenu(false)});
document.addEventListener('click',ev=>{if(!ev.target.closest('aside,#menu')||ev.target.closest('nav a'))toggleMenu(false)});
$('#logout').onclick=async()=>{
 if(dirty&&!confirm('Log ud uden at gemme?'))return;
 await request('login','DELETE');
 dirty=false;location.replace('/admin');
 location.reload();
};
async function init(){
 [docs,stats]=await Promise.all([request('cms'),request('stats')]);
 $('#gate').hidden=true;$('#app').hidden=false;
 if(!dirty)render();
 $('[role=alert]').textContent='';
}
$('#login').onsubmit=async ev=>{
 ev.preventDefault();
 const form=ev.target;
 try{await request('login','POST',{password:form.password.value});form.reset();await init()}
 catch(err){$('[role=alert]').textContent=err.message}
};
window.onbeforeunload=ev=>{if(dirty){ev.preventDefault();ev.returnValue=''}};
window.onhashchange=()=>{
 if(!docs||$('#app').hidden)return;
 if(dirty&&!confirm('Forlad siden uden at gemme ændringerne?')){history.replaceState(null,'',route);return}
 render();
};
const current=d=>d.draft||d.live;
const records=kind=>Object.values(docs).filter(d=>d.id.startsWith(kind+'/')&&current(d));
const date=t=>t?new Date(t).toLocaleDateString('da-DK',{day:'numeric',month:'short',year:'numeric'}):'';
const when=t=>date(t)+' kl. '+new Date(t).toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit'});
const groupHidden=i=>docs.layout.live.hiddenGroups?.includes(i);
const hidden=d=>d.live?.hidden||(d.id.startsWith('service/')&&groupHidden(d.live?.group));
const visible=d=>d.live&&!hidden(d)&&!d.live.placeholder&&!(Date.parse(d.live.createdAt)>Date.now());
const name=d=>d.id==='layout'?'Rækkefølge':nav[d.id]||current(d)?.title||d.id.split('/').pop();
function badge(d){
 const [style,label]=hidden(d)?['grey',d.live.hidden?'Skjult':'Skjult kategori']:!current(d)?['grey','Arkiveret']:d.draft?[ '',visible(d)?'Med kladde':'Kladde']:d.live.placeholder?['','Mangler tekst']:visible(d)?['green','Udgivet']:['grey','Planlagt'];
 return '<span class="badge '+style+'">'+label+'</span>';
}
function toggleButton(id,i){
 const d=docs[id], category=id==='layout';
 if(!category&&!d?.live)return '';
 const off=category?groupHidden(i):d.live.hidden;
 const label=off?'Vis igen':'Skjul';
 return `<button class="toggle" data-toggle="${e(id)}" data-action="${off?'show':'hide'}" data-cat="${i??''}" aria-label="${label} · ${e(category?groups()[i]:name(d))}">${label}</button>`;
}
function row(d,sub='',toggle=false){
 const section=d.id.startsWith('post/')?'blog':'ydelser';
 const link=`<a class="row" href="#${d.id.includes('/')?section+'/'+d.id.split('/')[1]:d.id}"><span>${e(name(d))}<small>${e(sub)}</small></span>${badge(d)}${icon('next')}</a>`;
 return toggle&&d.live?'<div class="toggle-row">'+link+toggleButton(d.id)+'</div>':link;
}
const title=(t,p='',action='')=>`<div class="top"><div><h1>${e(t)}</h1>${p?'<p>'+e(p)+'</p>':''}</div>${action}</div>`;
const add=kind=>`<a href="#${kind}/+" class="button primary">${icon('plus')}${kind==='blog'?'Nyt indlæg':'Ny ydelse'}</a>`;
const groups=()=>docs.groups.live.names;
const metric=(iconKey,label,value,caption)=>`<div class="panel"><div class="metric-label">${icon(iconKey)}${e(label)}</div><span class="metric">${value}</span><small>${e(caption)}</small></div>`;
const empty=msg=>'<p class="empty">'+e(msg)+'</p>';
function chart(){
 const max=Math.max(1,...stats.daily.map(d=>d.count));
 return `<div class="panel"><div class="top"><h2>Sidevisninger</h2><small>Seneste 14 dage</small></div><div class="chart">${stats.daily.map(d=>`<div class="day" title="${date(d.date)}"><span>${d.count}</span><div class="bar"><i style="height:${d.count/max*100}%"></i></div>${d.date.slice(-2)}</div>`).join('')}</div><small>${date(stats.daily[0].date)} – ${date(stats.daily.at(-1).date)}</small></div>`;
}
function overview(){
 const services=records('service'),posts=records('post'),todo=services.filter(d=>!visible(d));
 const recent=Object.values(docs).filter(d=>d.changed&&current(d)).sort((a,b)=>b.changed.localeCompare(a.changed)).slice(0,5);
 main.innerHTML=title('Overblik','Du arbejder på testversionen. Ændringer påvirker ikke den nuværende hjemmeside.',add('blog'))+
 `<div class="metrics">${metric('statistik','Sidevisninger',stats.daily.reduce((sum,d)=>sum+d.count,0),'Seneste 14 dage')}${metric('blog','Blogindlæg',posts.filter(visible).length,posts.filter(d=>d.draft).length+' kladder')}${metric('ydelser','Ydelser',services.length-todo.length,'af '+services.length+' udgivet')}</div>
 <div class="grid">${chart()}<div class="panel"><h2>Genveje</h2>${[['home','Redigér forsiden'],['ydelser','Gennemgå ydelser'],['prices','Opdatér priser'],['statistik','Se statistik']].map(([key,t])=>`<a class="row" href="#${key}">${icon(key)}<span>${t}</span>${icon('next')}</a>`).join('')}</div></div>
 <div class="pair"><div class="panel"><div class="top"><h2>Ydelser til gennemgang</h2><a href="#ydelser">Se alle →</a></div>
 <progress value="${services.length-todo.length}" max="${services.length||1}"></progress>${todo.slice(0,4).map(d=>row(d)).join('')||empty('Alle ydelser er udgivet.')}</div>
 <div class="panel"><h2>Seneste ændringer</h2>${recent.map(d=>row(d,when(d.changed))).join('')||empty('Her ser du dine ændringer, når du har gemt første gang.')}</div></div>`;
}
function statistics(){
 const block=(t,rows)=>`<div class="panel"><h2>${t}</h2>${rows.map(([k,n])=>`<div class="row"><span>${e(k)}</span>${n}</div>`).join('')||empty('Ingen registreringer endnu.')}</div>`;
 const labels={direct:'Direkte',other:'Andre',desktop:'Computer',mobile:'Mobil'};
 const translate=key=>labels[key]||key[0].toUpperCase()+key.slice(1);
 main.innerHTML=title('Statistik','Estimerede sidevisninger på staging. Gentagne besøg tælles med.','<button id="refresh">Opdatér</button>')+
 `<div class="metrics">${metric('statistik','I alt',stats.total,'Siden start')}${metric('home','I dag',stats.daily.at(-1).count,'Sidevisninger, UTC')}${metric('ydelser','Ydelsesklik',stats.ydelseClicks.reduce((s,x)=>s+x.count,0),'I ydelsesmenuen')}</div>`+
 chart()+'<div class="pair">'+block('Sider',[['Forside',stats.index],['Ydelser',stats.ydelser],['Blog',stats.blog]])+block('Enheder',Object.entries(stats.devices).map(([k,v])=>[translate(k),v]))+'</div><div class="pair">'+block('Trafikkilder',stats.referrers.map(r=>[translate(r.source),r.count]))+block('Klik på ydelser',stats.ydelseClicks.map(r=>[docs['service/'+r.slug]?.live?.label||r.slug,r.count]))+'</div>';
 $('#refresh').onclick=async()=>{try{stats=await request('stats');statistics()}catch(err){notify(err.message)}};
}
function options(arr,value){
 return arr.map(([k,v])=>`<option value="${e(k)}" ${String(k)===String(value)?'selected':''}>${e(v)}</option>`).join('');
}
function sequence(layout,i){
 const ranks=new Map(layout.items[i].map((id,n)=>[id,n]));
 return records('service').filter(d=>current(d).group===i).sort((a,b)=>
   (ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity)||
   current(a).order-current(b).order||name(a).localeCompare(name(b),'da'));
}
function controls(i,n,label){
 return `<div class="movers"><span class="grip" aria-hidden="true" title="Træk for at flytte">⠿</span>
 <button data-dir="-1" aria-label="Flyt ${e(label)} op" ${i===0?'disabled':''}>↑</button>
 <button data-dir="1" aria-label="Flyt ${e(label)} ned" ${i===n-1?'disabled':''}>↓</button></div>`;
}
function sortable(key,items){
 return '<div data-sort="'+key+'">'+items.map((t,i)=>'<div class="sortrow"><span>'+e(t)+'</span>'+(key==='groups'?toggleButton('layout',model.groups[i]):toggleButton(model.items[key][i]))+controls(i,items.length,t)+'</div>').join('')+'</div>';
}
function orderFields(){
 const names=groups();
 return '<div class="panel"><h2>Kategorier</h2><p>Træk i håndtaget eller brug pilene. Udgiv for at gemme rækkefølgen. Skjul og Vis igen virker straks på staging.</p>'+sortable('groups',model.groups.map(i=>names[i]))+'</div>'+
 model.groups.map(i=>'<div class="panel"><h2>'+e(names[i])+'</h2>'+sortable(i,model.items[i].map(id=>name(docs[id])))+'</div>').join('');
}
function move(list,from,to){
 if(from===to||to<0||to>=list.children.length)return;
 const key=list.dataset.sort;
 const items=key==='prices'?model.rows:key==='groups'?model.groups:model.items[+key];
 items.splice(to,0,items.splice(from,1)[0]);
 dirty=true;
 $('#saveinfo').textContent='Ikke gemt';
 const dest=list.children[to].getBoundingClientRect().top;
 if(key==='prices')$('#rows').innerHTML=priceFields();
 else $('#ordering').innerHTML=orderFields();
 const moved=$('[data-sort="'+key+'"]').children[to];
 const focus=moved.querySelector('[data-dir="'+(from>to?-1:1)+'"]:not(:disabled)')||moved.querySelector('[data-dir]:not(:disabled)');
 focus?.focus({preventScroll:true});
 window.scrollBy(0,moved.getBoundingClientRect().top-dest);
 moved.scrollIntoView({block:'nearest'});
 moved.classList.add('placed');
}
main.addEventListener('pointerdown',ev=>{
 const grip=ev.target.closest('.grip');
 if(!grip||ev.button!==0)return;
 const list=grip.closest('[data-sort]'),rows=[...list.children],row=rows.find(r=>r.contains(grip));
 const from=rows.indexOf(row),start=ev.clientY+scrollY;
 let to=from,y=ev.clientY,frame;
 const boxes=rows.map(r=>r.getBoundingClientRect());
 const centers=boxes.map(b=>b.top+b.height/2+scrollY);
 ev.preventDefault();
 grip.setPointerCapture(ev.pointerId);
 row.classList.add('dragging');
 function draw(){
  const delta=y+scrollY-start;
  row.style.transform='translateY('+delta+'px)';
  rows[to].classList.remove('before','after');
  to=from;
  for(let i=0;i<rows.length;i++){
   if(i<from&&centers[from]+delta<centers[i]){to=i;break}
   if(i>from&&centers[from]+delta>centers[i])to=i;
  }
  if(to!==from)rows[to].classList.add(to<from?'before':'after');
  const speed=y<58?-10:y>innerHeight-100?10:0;
  if(speed){window.scrollBy(0,speed);frame=requestAnimationFrame(draw)}
 }
 grip.onpointermove=event=>{y=event.clientY;cancelAnimationFrame(frame);draw()};
 function done(event){
  cancelAnimationFrame(frame);
  grip.onpointermove=grip.onpointerup=grip.onlostpointercapture=null;
  row.classList.remove('dragging');row.style.transform='';
  rows[to].classList.remove('before','after');
  if(event.type==='pointerup')move(list,from,to);
 }
 grip.onpointerup=grip.onlostpointercapture=done;
});
function listing(kind){
 const blog=kind==='post',id=blog?'blog':'ydelser';
 const list=records(kind);
 main.innerHTML=title(blog?'Blog':'Ydelser',blog?'Skriv, planlæg og udgiv indlæg under Indsigt.':'Redigér underpunkterne i de fire kategorier.',blog?add(id):'<div class="actions"><a href="#layout" class="button">↕ Rækkefølge</a>'+add(id)+'</div>')+
 '<div class="filters"><input aria-label="Søg" id="search" placeholder="Søg efter titel"><select aria-label="Kategori" id="filter"><option value="">Alle kategorier</option>'+options(docs.layout.live.groups.map(i=>[i,groups()[i]]),'')+'</select><select id="state" aria-label="Status"><option value="">Alle statusser</option><option value="live">Udgivet</option><option value="draft">Kladder</option><option value="hidden">Skjult</option><option value="missing">Mangler tekst</option><option value="planned">Planlagt</option></select></div><section id="results"></section>';
 function update(){
  const query=$('#search').value.toLowerCase(),state=$('#state').value,group=$('#filter').value;
  const filtered=list.filter(d=>name(d).toLowerCase().includes(query)&&(!group||current(d).group===Number(group))&&(!state||({live:visible(d),hidden:hidden(d),draft:d.draft,missing:!hidden(d)&&d.live?.placeholder,planned:Date.parse(d.live?.createdAt)>Date.now()})[state]));
  $('#results').innerHTML=blog?
   '<div class="panel">'+(filtered.sort((a,b)=>b.changed.localeCompare(a.changed)).map(d=>row(d,groups()[current(d).group]+' · '+(current(d).createdAt?when(current(d).createdAt):'Gemt '+date(d.changed)),true)).join('')||(!list.length?'<div class="empty"><h2>Dit første indlæg</h2><p>Start med en kladde. Kun du kan se den i redaktionen.</p>'+add('blog')+'</div>':empty('Ingen resultater.')))+'</div>':
   docs.layout.live.groups.map(i=>{
    const g=groups()[i];
    const rows=sequence(docs.layout.live,i).filter(d=>filtered.includes(d));
    return rows.length?'<div class="panel"><div class="top"><h2>'+e(g)+(groupHidden(i)?' · Skjult':'')+'</h2>'+toggleButton('layout',i)+'</div>'+rows.map(d=>row(d,'/ydelser/'+d.id.slice(8),true)).join('')+'</div>':'';
   }).join('')||empty('Ingen resultater.');
 }
 $$('.filters>*').forEach(el=>el.oninput=update);update();
}
function archive(){
 main.innerHTML=title('Arkiv','Gendan indhold fra historikken som kladde.')+'<div class="panel">'+(Object.values(docs).filter(d=>!current(d)).map(d=>row(d)).join('')||empty('Arkivet er tomt.'))+'</div>';
}
const field=(key,label,type='text',hint='')=>{
 const v=e(model[key]);
 const attrs=`data-field="${key}"`;
 return `<label>${label}${type==='area'?`<textarea ${attrs} rows="${key==='about'?11:3}">${v}</textarea>`:`<input ${attrs} type="${type}" value="${v}">`}${hint?'<small>'+hint+'</small>':''}</label>`;
};
const section=(label,content)=>'<section class="panel"><h2>'+label+'</h2><div class="fields">'+content+'</div></section>';
const select=(key,label,values)=>'<label>'+label+'<select data-field="'+key+'">'+options(values,model[key])+'</select></label>';
const localTime=iso=>{
 if(!iso)return '';
 const d=new Date(iso);
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
};
function slugify(str){
 return str.toLowerCase().replaceAll('æ','ae').replaceAll('ø','oe').replaceAll('å','aa').normalize('NFD').replace(/[^a-z0-9]+/g,'-').slice(0,80).replace(/^-|-$/g,'');
}
function seo(){
 return section('Søgeresultat',field('seo','SEO-titel','text','')+field('description','Metabeskrivelse','area')+'<div class="seopreview"></div>');
}
function homeFields(){
 return section('Øverst på forsiden',field('title','Overskrift','area','Linjeskift følger teksten på forsiden.')+field('lead','Introduktion','area')+field('heroButton','Knaptekst')+[0,1,2].map(i=>field('benefit'+i,'Punkt '+(i+1),'area')).join(''))+
 section('Ydelser',field('serviceTitle','Overskrift')+field('serviceButton','Knaptekst'))+
 section('Processen',field('processTitle','Overskrift')+[0,1,2,3].map(i=>field('step'+i,'Trin '+(i+1))+field('text'+i,'Beskrivelse','area')).join('')+field('confidential','Afslutning')+field('processButton','Knaptekst'))+
 section('Om mig',field('aboutTitle','Overskrift')+field('about','Præsentation','area','Adskil afsnit med en tom linje.'))+
 section('Tidligere kunder',field('clientsTitle','Overskrift')+field('clientsIntro','Introduktion')+field('clients','Firmanavne','area','Ét navn pr. linje.'))+
 section('Kontakt',field('contactTitle','Overskrift')+field('contact','Kontakttekst','area')+field('phone','Telefon')+field('email','Vist e-mail','email','Kontaktformularen er fortsat i testtilstand.'))+seo();
}
function priceFields(){
 return '<div data-sort="prices">'+model.rows.map((r,i)=>section('<span class="pricehead">Pris '+(i+1)+(r.hidden?' · Skjult':'')+controls(i,model.rows.length,r.title||'pris')+'</span>','<div class="pair">'+Object.entries({title:'Ydelse',price:'Pris',sub:'Beskrivelse',unit:'Prisbetingelse'}).map(([k,label])=>`<label>${label}<input data-price="${i}" data-key="${k}" value="${e(r[k])}"></label>`).join('')+'</div><div class="actions"><button data-pricehide="'+i+'">'+(r.hidden?'Vis igen':'Skjul')+'</button><button data-remove="'+i+'" class="danger">Fjern</button></div>')).join('')+'</div><button id="addprice">+ Tilføj pris</button>';
}
function rich(){
 return '<div><b>Brødtekst</b><div class="tools">'+[['bold','Fed'],['italic','Kursiv'],['h2','Overskrift'],['p','Afsnit'],['insertUnorderedList','Punkter'],['createLink','Link'],['unlink','Fjern link'],['undo','Fortryd']].map(([k,label])=>'<button data-cmd="'+k+'">'+label+'</button>').join('')+'</div><div class="editor" role="textbox" aria-label="Brødtekst" aria-multiline="true" contenteditable="true">'+model.content+'</div></div>';
}
function editorFields(){
 if(editing.id==='home')return homeFields();
 if(editing.id==='prices')return '<div id="rows">'+priceFields()+'</div><br>';
 if(editing.id==='layout')return '<div id="ordering">'+orderFields()+'</div>';
 if(editing.id==='groups')return '<p class="top"><a href="#layout">↕ Skift rækkefølge</a></p>'+section('Navne på kategorier',docs.layout.live.groups.map((i,pos)=>'<label>Kategori '+(pos+1)+'<input data-group="'+i+'" value="'+e(model.names[i])+'"></label>').join(''));
 const blog=editing.id.startsWith('post/');
 const prefix=blog?'/indsigt/':'/ydelser/';
 return section(blog?'Indlæg':'Ydelse',field('title','Overskrift')+(blog?'':field('label','Navn i menuen'))+
  (editing.new?field('slug','Webadresse','text',prefix+' … · Låses ved første gemning.'):'<small>'+prefix+e(editing.id.split('/')[1])+'</small>')+
  (blog?field('excerpt','Kort introduktion','area','Vises på blogoversigten.'): '')+rich())+
 section('Placering',select('group','Kategori',docs.layout.live.groups.map(i=>[i,groups()[i]]))+
 (blog?select('related','Relateret ydelse',[['','Ingen'],...records('service').filter(visible).map(d=>[d.id.slice(8),d.live.title])])+
 '<label>Udgivelsesdato<input type="datetime-local" id="publishdate" value="'+localTime(model.createdAt)+'"><small>Lad feltet stå tomt for at udgive nu. Vælg et fremtidigt tidspunkt for at planlægge.</small></label>':
 '<small>Du kan flytte ydelsen under Ydelser → Rækkefølge.</small>'))+
 (blog?section('Artikelbillede','<div id="cover"></div><label>Vælg billede<input type="file" id="upload" accept="image/png,image/jpeg,image/webp"></label>'+field('alt','Beskriv billedet (alt-tekst)')):'')+seo();
}
function cover(){
 $('#cover').innerHTML=model.image?'<img class="cover" alt="" src="'+e(model.image)+'"><button id="removeimage">Fjern billede</button>':'';
 if($('#removeimage'))$('#removeimage').onclick=()=>{model.image='';dirty=true;cover()};
}
async function upload(file){
 if(!file)return;
 if(file.size>15000000||!['image/png','image/jpeg','image/webp'].includes(file.type))return notify('Vælg JPG, PNG eller WebP på højst 15 MB.');
 const upload=$('#upload');
 const buttons=$$('.foot button');
 buttons.forEach(b=>b.disabled=true);
 upload.disabled=true;
 try{
  const bitmap=await createImageBitmap(file);
  const c=document.createElement('canvas'),ratio=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
  c.width=bitmap.width*ratio;c.height=bitmap.height*ratio;
  c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.84));
  const result=await fetch('/api/media',{method:'POST',body:blob});
  if(!result.ok)throw Error();
  const data=await result.json();
  if(upload.isConnected){model.image=data.image;dirty=true;cover()}
 }catch{notify('Kunne ikke uploade billedet. Prøv et mindre billede.')}
 finally{buttons.forEach(b=>b.disabled=false);upload.disabled=false}
}
function updateSeo(){
 if(!$('.seopreview'))return;
 const blog=editing.id.startsWith('post/');
 const slug=editing.new?slugify(model.slug||model.title):editing.id.split('/')[1];
 const url='tougaardkommunikation.dk/'+(editing.id==='home'?'':(blog?'indsigt/':'ydelser/')+slug);
 const title=(model.seo||model.title)+(editing.id==='home'?'':' – Tougaard Kommunikation');
 const desc=model.description||model.excerpt||$('.editor')?.innerText.slice(0,160)||'';
 $('.seopreview').innerHTML='<small>'+e(url)+'</small><b>'+e(title)+'</b><p>'+e(desc)+'</p><small>'+title.length+' tegn i titel · '+desc.length+' tegn i beskrivelse</small>';
}
function preview(){
 const paras=t=>e(t).replaceAll('\n','<br>');
 let html='';
 if(editing.id==='prices')html=model.rows.filter(r=>!r.hidden).map(r=>'<div class="row"><span>'+e(r.title)+'<small>'+e(r.sub)+'</small></span><div>'+e(r.price)+'<small>'+e(r.unit)+'</small></div></div>').join('');
 else if(editing.id==='layout')html=model.groups.map(i=>'<h2>'+e(groups()[i])+'</h2>'+model.items[i].map(id=>'<p>'+e(name(docs[id]))+'</p>').join('')).join('');
 else if(editing.id==='groups')html=docs.layout.live.groups.map(i=>'<h2>'+e(model.names[i])+'</h2>').join('');
 else if(editing.id==='home')html='<h1>'+paras(model.title)+'</h1><p>'+paras(model.lead)+'</p><b>'+e(model.heroButton)+'</b>'+[0,1,2].map(i=>'<p>'+paras(model['benefit'+i])+'</p>').join('')+'<h2>'+e(model.serviceTitle)+'</h2>'+e(model.serviceButton)+'<h2>'+e(model.processTitle)+'</h2>'+[0,1,2,3].map(i=>'<h2>'+e(model['step'+i])+'</h2><p>'+paras(model['text'+i])+'</p>').join('')+e(model.confidential)+'<p>'+e(model.processButton)+'</p><h2>'+e(model.aboutTitle)+'</h2><p>'+paras(model.about)+'</p><h2>'+e(model.clientsTitle)+'</h2>'+e(model.clientsIntro)+'<p>'+paras(model.clients)+'</p><h2>'+e(model.contactTitle)+'</h2><p>'+paras(model.contact)+'</p>'+e(model.email)+' · '+e(model.phone);
 else html='<small>'+e(groups()[model.group])+'</small><h1>'+e(model.title)+'</h1>'+(model.image?'<img src="'+e(model.image)+'" alt="'+e(model.alt)+'">':'')+model.content;
 modal('Forhåndsvisning','<div class="preview">'+html+'</div>');
}
async function historyView(){
 const versions=await request('cms?history='+encodeURIComponent(editing.id));
 const entries=versions.flatMap(v=>['draft','live'].filter(k=>v[k]).map(k=>({v,k})));
 modal('Tidligere versioner',entries.map(({v,k},i)=>'<button class="row" data-revert="'+i+'"><span>'+e(v[k].title||name(editing))+'<small>Version '+v.rev+' · '+when(v.changed)+' · '+(k==='draft'?'Kladde':'Udgivet')+'</small></span>Åbn →</button>').join('')||empty('Ingen tidligere versioner.'));
 $$('[data-revert]').forEach(b=>b.onclick=()=>{
  const {v,k}=entries[b.dataset.revert];
  dialog.close();edit(editing,structuredClone(v[k]));dirty=true;notify('Version åbnet. Gem som kladde eller udgiv.');
 });
}
function edit(doc,value){
 editing=doc;model=structuredClone(value||current(doc));
 if(doc.id==='layout')model.items=groups().map((_,i)=>sequence(model,i).map(d=>d.id));
 const article=doc.id.includes('/'),blog=doc.id.startsWith('post/');
 const link=doc.id==='layout'?'ydelser':article?(blog?'blog':'ydelser'):'overblik';
 const back='<a href="#'+link+'">← '+nav[link]+'</a>';
 const head=doc.new?(blog?'Nyt indlæg':'Ny ydelse'):name(doc);
 if(!model){main.innerHTML=back+title(head)+'<button id="versions">Gendan fra historik</button>';$('#versions').onclick=historyView;return}
 main.innerHTML=back+'<br><br>'+title(head,'','<div class="actions">'+(doc.new?'':badge(doc))+(doc.rev?'<button id="versions">Historik</button>':'')+'<button id="preview">Vis eksempel</button></div>')+
 editorFields()+'<div class="actions">'+(doc.draft&&doc.live?'<button data-save="discard">Kassér kladde</button>':'')+
 (article&&doc.live?(doc.live.hidden?'<button data-save="show">Vis igen</button>':'<button data-save="hide">Skjul</button>'):'')+(article&&!doc.new?'<button class="danger" data-save="archive">Arkivér</button>':'')+'</div><br>'+
 '<div class="foot"><small id="saveinfo">'+(doc.changed?'Gemt '+when(doc.changed):'Kun på staging')+'</small><button data-save="draft">Gem kladde</button><button data-save="publish" class="primary">Udgiv på staging</button></div>';
 $('#preview').onclick=preview;
 if($('#versions'))$('#versions').onclick=()=>historyView().catch(err=>notify(err.message));
 if($('#upload')){cover();$('#upload').onchange=ev=>upload(ev.target.files[0])}
 if($('.editor')){
  const editor=$('.editor');
  editor.onpaste=ev=>{ev.preventDefault();document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))};
  editor.ondrop=ev=>ev.preventDefault();
  $$('.tools button').forEach(button=>{
   button.onmousedown=ev=>ev.preventDefault();
   button.onclick=()=>{
    let cmd=button.dataset.cmd,arg=null;
    editor.focus();
    if(cmd==='createLink'){arg=prompt('Linkadresse','https://');if(!/^(https?:\/\/|mailto:|\/(?!\/))/i.test(arg||''))return}
    if(['h2','p'].includes(cmd)){arg=cmd;cmd='formatBlock'}
    document.execCommand(cmd,false,arg);
    model.content=editor.innerHTML;dirty=true;
   };
  });
 }
 updateSeo();
}
main.addEventListener('input',ev=>{
 if(!editing||ev.target.type==='file')return;
 const t=ev.target,d=t.dataset;
 if(d.field){
  model[d.field]=['group','order'].includes(d.field)?Number(t.value):t.value;
  if(editing.new&&d.field==='title'&&!editing.manual){
   model.slug=slugify(t.value);$('[data-field=slug]').value=model.slug;
  }
  if(d.field==='slug')editing.manual=true;
 }else if(d.price!==undefined)model.rows[d.price][d.key]=t.value;
 else if(d.group!==undefined)model.names[d.group]=t.value;
 else if(t.id==='publishdate')model.createdAt=t.value?new Date(t.value).toISOString():'';
 else if(t.classList.contains('editor'))model.content=t.innerHTML;
 else return;
 dirty=true;$('#saveinfo').textContent='Ikke gemt';updateSeo();
});
async function toggleVisibility(button){
 const {toggle:id,action,cat}=button.dataset;
 const page=route;
 const controls=$$('[data-toggle],[data-save]');
 controls.forEach(b=>b.disabled=true);
 try{
  const saved=await request('cms','POST',{id,rev:docs[id].rev,action,value:id==='layout'?{category:Number(cat)}:undefined});
  docs[id]=saved;
  if(route!==page)return;
  if($('#ordering')){
   if(id==='layout')editing=saved;
   $('#ordering').innerHTML=orderFields();
  }else $('#state').dispatchEvent(new Event('input'));
  notify(action==='hide'?'Gemt og skjult på staging':hidden(saved)?'Kategorien er stadig skjult.':'Vises igen på staging');
 }catch(err){notify(err.message)}
 finally{controls.forEach(b=>b.disabled=false)}
}
async function save(action){
 if(['archive','discard'].includes(action)&&!confirm(({archive:'Flyt til arkiv og fjern fra staging?',discard:'Kassér kladden?',hide:'Fjern fra staging og behold som kladde?'})[action]))return;
 let id=editing.id;
 if(editing.new){
  const slug=slugify(model.slug||model.title);
  if(!slug)return notify('Udfyld overskrift og webadresse.');
  id=id.split('/')[0]+'/'+slug;
  if(docs[id])return notify('Adressen er allerede i brug. Vælg en anden.');
 }
 if(action==='publish'&&editing.live&&model.createdAt&&new Date(model.createdAt)>new Date()&&!confirm('Indlægget skjules frem til den valgte dato. Fortsæt?'))return;
 const buttons=$$('[data-save]');buttons.forEach(b=>b.disabled=true);
 const page=route, snapshot=JSON.stringify(model);
 try{
  const saved=await request('cms','POST',{id,rev:editing.rev,action,value:!dirty&&['hide','show'].includes(action)?undefined:model});
  docs[id]=saved;
  if(page!==route)return;
  if(JSON.stringify(model)!==snapshot){editing=saved;return notify('Nyere ændringer mangler at blive gemt.')}
  dirty=false;
  if(action==='archive'||!current(saved))location.hash=id.startsWith('post/')?'blog':'ydelser';
  else{
   if(editing.new){
    route='#'+(id.startsWith('post/')?'blog':'ydelser')+'/'+id.split('/')[1];
    history.replaceState(null,'',route);
   }
   const y=scrollY;
   edit(saved);
   window.scrollTo(0,y);
  }
  notify(({draft:'Kladde gemt',publish:Date.parse(saved.live?.createdAt)>Date.now()?'Udgivelse planlagt':'Udgivet på staging',discard:'Kladde kasseret',hide:'Gemt og skjult på staging',show:'Tidligere version vises igen. Kladder er stadig private.',archive:'Flyttet til arkiv'})[action]);
 }catch(err){notify(err.message)}
 finally{buttons.forEach(b=>b.disabled=false)}
}
main.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');
 if(!btn)return;
 const d=btn.dataset;
 if(d.save)return save(d.save);
 if(d.toggle)return toggleVisibility(btn);
 if(d.pricehide!==undefined){
  const price=model.rows[+d.pricehide];
  price.hidden=!price.hidden;
  dirty=true;$('#saveinfo').textContent='Udgiv for at gemme';
  $('#rows').innerHTML=priceFields();
  return;
 }
 if(d.dir){
  const list=btn.closest('[data-sort]');
  const i=[...list.children].findIndex(x=>x.contains(btn));
  return move(list,i,i+Number(d.dir));
 }
 if(!$('#rows'))return;
 if(btn.id==='addprice')model.rows.push({title:'',price:'',unit:'',sub:''});
 else if(d.remove!==undefined){if(!confirm('Fjern denne pris?'))return;model.rows.splice(+d.remove,1)}
 else return;
 dirty=true;$('#rows').innerHTML=priceFields();
});
const releaseLabels={home:'Forside',groups:'Kategorier',layout:'Rækkefølge',prices:'Priser',title:'Overskrift',label:'Menunavn',content:'Brødtekst',seo:'SEO-titel',description:'Metabeskrivelse',excerpt:'Introduktion',names:'Navne',items:'Underpunkter',rows:'Prisrækker',order:'Placering',group:'Kategori',lead:'Introduktion',about:'Om mig',clients:'Tidligere kunder',image:'Billede',alt:'Billedbeskrivelse',createdAt:'Udgivelsesdato',contact:'Kontakt',related:'Relateret ydelse',phone:'Telefon',email:'E-mail',hiddenGroups:'Skjulte kategorier'};
function releaseText(key,value){
 if(value==null)return '—';
 if(key==='content'){
  const template=document.createElement('template');
  template.innerHTML=value.replace(/<\/(p|li|h2|h3|div)>|<br\s*\/?>/gi,'\n');
  return e(template.content.textContent.trim());
 }
 if(key==='rows')return e(value.map(r=>[r.title,r.sub,r.price,r.unit].filter(Boolean).join(' · ')).join('\n'));
 if(key==='group')return e(groups()[value]);
 if(['groups','hiddenGroups'].includes(key))return e(value.map(i=>groups()[i]).join(' · ')||'—');
 if(key==='items')return e(value.map(list=>list.map(id=>docs[id]?name(docs[id]):id).join(' → ')).join('\n'));
 if(key==='createdAt')return e(when(value));
 return e(Array.isArray(value)?value.join('\n'):value);
}
function releaseChange({id,before,after}){
 const label=releaseLabels[id]||after?.title||before.title;
 const kind=id.startsWith('service/')?'Ydelse':id.startsWith('post/')?'Indlæg':'Side';
 const keys=[...new Set([...Object.keys(before||{}),...Object.keys(after||{})])].filter(k=>k!=='updatedAt'&&JSON.stringify(before?.[k])!==JSON.stringify(after?.[k]));
 return `<details class="change"><summary><span>${kind} · ${e(label)}</span><span class="badge ${after?'green':''}">${!after?'Fjernes':before?'Ændret':'Ny'}</span></summary>
 ${keys.map(k=>'<h3>'+e(releaseLabels[k]||k)+'</h3><div class="pair">'+[before,after].map((obj,i)=>'<div><small>'+(i?'Efter':'Før')+'</small><p>'+releaseText(k,obj?.[k])+'</p></div>').join('')+'</div>').join('')}</details>`;
}
async function releases(restore=0){
 const path='release'+(restore?'?restore='+restore:'');
 const start=route;
 main.innerHTML=title('Udgiv til live','Henter ændringer…');
 try{
  const data=await request(path);
  if(start!==route)return;
  const {live,version,changes,history,problems,skipped,drafts,fingerprint}=data;
  const target=live?'tougaardkommunikation.dk':'testkopien';
  const action=restore?'Gendan version '+restore:live?'Udgiv til live':'Test udgivelse';
  const blocked=problems.length||!changes.length;
  main.innerHTML=title(restore?'Gendan version '+restore:'Udgiv til live',live?'Kun indhold sendes til tougaardkommunikation.dk. Design og kode ændres ikke.':'Testtilstand. Udgivelse og gendannelse sker på en isoleret kopi. Domænet ændres ikke.',
    '<button id="review">'+(restore?'Tilbage til oversigt':'Opdatér oversigt')+'</button>')+
   '<div class="panel"><div class="top"><h2>'+(version?'Aktuel version '+version:'Første udgivelse')+'</h2><span class="badge">'+(live?'Live':'Testtilstand')+'</span></div>'+
   (restore?'<p>Den valgte version gemmes som en ny udgivelse. Indhold på staging ændres ikke.</p>':
    '<p>'+drafts+' private kladder holdes udenfor. Skjult indhold fjernes fra målsiden. Planlagte indlæg vises først på den valgte dato.</p>'+
    (skipped.length?'<details class="warning"><summary>'+skipped.length+' ufærdige elementer udelades</summary>'+e(skipped.join(' · '))+'</details>':''))+
   problems.map(t=>'<p class="danger">'+e(t)+'</p>').join('')+'</div>'+
   '<section class="panel"><div class="top"><h2>Ændringer ('+changes.length+')</h2><a href="/" target="_blank" rel="noopener">Se staging ↗</a></div>'+
   (changes.map(releaseChange).join('')||empty('Ingen ændringer at udgive.'))+'</section>'+
   '<div class="panel"><h2>Tidligere udgivelser</h2>'+ (history.map(r=>'<div class="row"><span>Version '+r.number+(r.restored?' · Gendannet fra '+r.restored:'')+'<small>'+when(r.created)+'</small></span><a target="_blank" rel="noopener" href="/?version='+r.number+'">Åbn ↗</a>'+(r.number===version?'<span class="badge green">Aktuel</span>':'<button data-restore="'+r.number+'">Gennemgå</button>')+'</div>').join('')||empty('Efter første udgivelse kan du gendanne tidligere versioner.'))+'</div>'+
   '<div class="foot"><small>Destination · '+target+'</small><button class="primary" id="release" '+(blocked?'disabled':'')+'>'+action+'</button></div>';
  $('#review').onclick=()=>releases();
  $$('[data-restore]').forEach(btn=>btn.onclick=()=>{window.scrollTo(0,0);releases(+btn.dataset.restore)});
  $('#release').onclick=()=>{
    modal(action,'<p>'+changes.length+' ændringer sendes til '+target+'. '+(version?'Den nuværende version bevares i historikken.':'')+'</p>'+
      '<form id="approve"><label>Skriv '+(live?'tougaardkommunikation.dk':'test')+' for at bekræfte<input name="confirm" required autocomplete="off"></label><p role="alert"></p><button class="primary">'+action+'</button></form>');
    $('#approve').onsubmit=async ev=>{
      ev.preventDefault();
      const f=ev.target;
      const btn=f.querySelector('button');
      btn.disabled=true;
      try{
        const result=await request(path,'POST',{fingerprint,confirmation:f.elements.confirm.value.trim()});
        dialog.close();
        window.scrollTo(0,0);await releases();
        notify('Version '+result.version+' gemt på '+target+'.');
      }catch(err){f.querySelector('p').textContent=err.message;btn.disabled=false}
    };
  };
 }catch(err){main.innerHTML=title('Udgiv til live',err.message)}
}
function render(){
 dirty=false;editing=null;model=null;
 route=location.hash||'#overblik';
 const [page,slug]=route.slice(1).split('/');
 $('#crumb').textContent=page==='layout'?'Rækkefølge':nav[page]||nav.overblik;
 $$('.active').forEach(el=>el.classList.remove('active'));
 $$('nav a').find(a=>a.hash==='#'+(page==='layout'?'ydelser':page))?.classList.add('active');
 if(page==='udgiv')releases();
 else if(page==='statistik')statistics();
 else if(page==='arkiv')archive();
 else if(['home','prices','groups','layout'].includes(page))edit(docs[page]);
 else if(page==='blog'||page==='ydelser'){
  const kind=page==='blog'?'post':'service';
  if(slug==='+')edit({new:true,id:kind+'/+',rev:0},{title:'',content:'',slug:'',label:'',group:0,order:records(kind).length,seo:'',description:'',excerpt:'',image:'',alt:'',related:'',createdAt:''});
  else if(docs[kind+'/'+slug])edit(docs[kind+'/'+slug]);
  else listing(kind);
 }else overview();
 window.scrollTo(0,0);
}
init().catch(err=>{if(err.message!=='Log ind igen.')$('[role=alert]').textContent=err.message});
