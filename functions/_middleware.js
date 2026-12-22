import {contextLinks} from './_contextLinks.js';
import {published,catalog,esc,jsonScript} from './_content.js';

function homepage(response,data){
 const h=data.home;
 const rewrite=new HTMLRewriter();
 function html(selector,markup){
   rewrite.on(selector,{element:e=>{e.setInnerContent(markup,{html:true})}});
 }
 function attr(selector,name,value){
   rewrite.on(selector,{element:e=>{e.setAttribute(name,value)}});
 }
 const lines=t=>esc(t).replaceAll('\n','<br>');
 const schema={
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "name": "Tougaard Kommunikation",
      "description": "Søren Tougaard er kommunikationskonsulent i Aarhus med speciale i B2B-kommunikation. Få hjælp til strategi, pressearbejde og kernefortælling.",
      "url": "https://tougaardkommunikation.dk/",
      "telephone": "+4520781790",
      "email": "soren@tougaardkommunikation.dk",
      "areaServed": "DK",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Aarhus",
        "addressCountry": "DK"
      },
      "image": "https://tougaardkommunikation.dk/images/portraet.jpg",
      "@id": "https://tougaardkommunikation.dk/#virksomhed",
      "founder": {
        "@id": "https://tougaardkommunikation.dk/#soeren-tougaard"
      }
    },
    {
      "@type": "Person",
      "name": "Søren Tougaard",
      "jobTitle": "Kommunikationskonsulent",
      "sameAs": [
        "https://www.linkedin.com/in/s%C3%B8ren-tougaard"
      ],
      "@id": "https://tougaardkommunikation.dk/#soeren-tougaard",
      "url": "https://tougaardkommunikation.dk/#om-mig",
      "image": "https://tougaardkommunikation.dk/images/portraet.jpg",
      "worksFor": {
        "@id": "https://tougaardkommunikation.dk/#virksomhed"
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://tougaardkommunikation.dk/#website",
      "url": "https://tougaardkommunikation.dk/",
      "name": "Tougaard Kommunikation",
      "inLanguage": "da-DK",
      "publisher": {
        "@id": "https://tougaardkommunikation.dk/#virksomhed"
      }
    }
  ]
};
 Object.assign(schema['@graph'][0],{email:h.email,telephone:h.phone.replaceAll(' ',''),description:h.description});
 schema['@graph'].push({
   '@type':'WebPage', '@id':'https://tougaardkommunikation.dk/#webpage',
   url:'https://tougaardkommunikation.dk/', name:h.seo, description:h.description,
   inLanguage:'da-DK', isPartOf:{'@id':schema['@graph'][2]['@id']},
   about:[{'@id':schema['@graph'][0]['@id']},{'@id':schema['@graph'][1]['@id']}]
 });
 html('script[type="application/ld+json"]',jsonScript(schema));
 html('title',esc(h.seo));
 html('.hero .btn',esc(h.heroButton));
 html('#ydelser h2',esc(h.serviceTitle));
 html('.see-all',esc(h.serviceButton));
 html('.processen h2',esc(h.processTitle));
 html('.confidentiality',esc(h.confidential));
 html('.processen-cta a',esc(h.processButton));
 html('#tidligere-kunder h2',esc(h.clientsTitle));
 html('.kunder-intro',esc(h.clientsIntro));
 html('.kontakt h2',esc(h.contactTitle));
 attr('meta[property="og:title"]','content',h.seo);
 attr('meta[name=description],meta[property="og:description"]','content',h.description);
 html('.hero h1',lines(h.title));
 html('.lead',lines(h.lead));
 for(let i=0;i<3;i++)html('.hero-list li:nth-child('+(i+1)+')',lines(h['benefit'+i]));
 for(let i=0;i<4;i++){
   const sel='.step:nth-child('+(i+1)+')';
   html(sel+' h3',lines(h['step'+i]));
   html(sel+' p',lines(h['text'+i]));
 }
 html('.om-mig-left h2',lines(h.aboutTitle));
 html('.om-mig-body',contextLinks('home',h.about.split(/\n\s*\n/).map(x=>'<p>'+lines(x)+'</p>').join(''),data));
 html('.kunder-grid',h.clients.split('\n').filter(Boolean).map(x=>'<div>'+esc(x)+'</div>').join(''));
 html('.kontakt p',lines(h.contact));
 html('.kontakt-info',`<a href="mailto:${esc(h.email)}">${esc(h.email)}</a><br><a href="tel:${h.phone.replaceAll(' ','')}">${h.phone}</a>`);
 html('.services',catalog(data).groups.map(([name,keys])=>`<details name="ydelse"><summary>${esc(name)}</summary><ul>${keys.map(k=>`<li><a href="/ydelser/${k}">${esc(data['service/'+k].label)}</a></li>`).join('')}</ul></details>`).join(''));
 return rewrite.transform(response);
}
export async function onRequest({request,next,env}){
 const url=new URL(request.url);
 let response=await next();
 const home=url.pathname==='/'&&request.method==='GET'&&response.ok;
 if(home)response=homepage(response,await published(env,request));
 const result=new Response(response.body,response);
 result.headers.set('X-Robots-Tag','noindex, nofollow');
 if(home||url.pathname.startsWith('/api/')||url.pathname.startsWith('/admin')||url.pathname.startsWith('/ydelser')||url.pathname.startsWith('/indsigt')||url.pathname==='/sitemap.xml'){
   result.headers.set('Cache-Control','private, no-store');
   result.headers.delete('etag');
 }
 return result;
}
