import { services } from './_services.js';

const base = 'https://tougaardkommunikation.dk/ydelser';
const provider = { '@id': 'https://tougaardkommunikation.dk/#soeren-tougaard', '@type': 'Person', name: 'Søren Tougaard' };
const labels = ['Kernefortælling', 'Kommunikationsstrategi og plan', 'Ledelsesrådgivning og krisestyring', 'Digitalt indhold', 'Mærkesager', 'Presse', 'Hyr en erfaren kommunikatør', 'Få viden om jeres indhold'];

const pages = services.map(({slug, title, seoTitle, description, body}, i) => {
  const url = base + '/' + slug;
  const schema = { '@type': 'Service', '@id': url + '#service', name: title, serviceType: title, description, url, provider, areaServed: 'DK' };
  const contact = body.includes('ydelse-cta') ? '' : '<div class="ydelse-cta"><a href="/#kontakt">Kontakt mig</a></div>';
  const content = (body + contact).replace('<a href="/#kontakt"', '<a class="action action-dark" href="/#kontakt"');
  return {
    slug, url, title: seoTitle + ' – Tougaard Kommunikation', description, schema,
    panel: `<h1>${title}</h1><div class="ydelse-body">${content}</div>`,
    label: labels[i],
  };
});

const overview = {
  slug: '', url: base, title: 'Kommunikationsrådgivning og priser – Tougaard Kommunikation',
  description: 'Alle ydelser og priser hos Tougaard Kommunikation: kernefortælling, strategi, ledelsesrådgivning, digitalt indhold, mærkesager, presse og mere.',
  schema: { '@type': 'ItemList', itemListElement: pages.map((p,i) => ({
    '@type': 'ListItem', position: i+1, name:p.label, url:p.url, item:p.schema
  })) },
  panel: pages[0].panel.replace('<h1>', '<h2>').replace('</h1>', '</h2>'),
};

function metadata(page) {
  const items = [{name:'Forside',item:'https://tougaardkommunikation.dk/'}, {name:'Ydelser og priser',item:base}];
  if (page.slug) items.push({name:page.schema.name,item:page.url});
  return { '@context':'https://schema.org', '@graph':[page.schema, {
    '@type':'BreadcrumbList', itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,...item}))
  }] };
}

const routes = Object.fromEntries([overview,...pages].map(p=>[p.slug,{...p, schema:metadata(p)}]));
const routeData = JSON.stringify(routes).replaceAll('<', '\\u003c');

export function servicePage(slug = '') {
  if (!Object.hasOwn(routes, slug)) return new Response('Ydelsen blev ikke fundet', {status:404});
  const page = routes[slug];
  const heading = slug ? 'div' : 'h1';
  const links = pages.map((p,i) => {
    const active = p.slug === (slug || pages[0].slug);
    return `<a class="ydelse-tab${active ? ' active' : ''}" href="/ydelser/${p.slug}" data-slug="${p.slug}"${active ? ' aria-current="true"' : ''}><span class="num mono">0${i+1}</span>${p.label}</a>`;
  }).join('\n');
  const html = `
<!DOCTYPE html>
<html lang="da">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${page.title}</title>
<meta name="description" content="${page.description}" />
<meta name="theme-color" content="#F6F4ED" />
<link rel="canonical" href="${page.url}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${page.url}" />
<meta property="og:title" content="${page.title}" />
<meta property="og:description" content="${page.description}" />
<meta property="og:image" content="https://tougaardkommunikation.dk/images/portraet.jpg" />
<meta property="og:image:width" content="1600" />
<meta property="og:image:height" content="1307" />
<meta property="og:locale" content="da_DK" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%2316180F'/%3E%3Ccircle cx='72' cy='68' r='9' fill='%23C05A2B'/%3E%3Ctext x='30' y='68' font-family='Georgia,serif' font-size='58' fill='%23F6F4ED'%3ET%3C/text%3E%3C/svg%3E" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Karla:ital,wght@0,300..700;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<script type="application/ld+json" id="schema">${JSON.stringify(page.schema)}</script>
<noscript><style>.site .reveal{opacity:1;transform:none}</style></noscript>
<style>
  :root{
    --paper:#F6F4ED; --paper-raised:#FFFDF8; --paper-sunken:#EFECE2;
    --line:#DDD9CB; --ink:#16180F; --ink-body:#3C3E33;
    --muted:#5A5C50; --muted-light:#8A8A7C;
    --clay:#C05A2B; --olive:#4C5A34;
  }
  * { box-sizing: border-box; }
  html{ scroll-behavior:smooth; }
  @media (prefers-reduced-motion: reduce){ html{ scroll-behavior:auto; } }
  .ydelser-detail, .priser[id], #main{ scroll-margin-top:86px; }
  html,body{ margin:0; padding:0; background:var(--paper); color:var(--ink); font-family:Karla,system-ui,sans-serif; }
  .skip-link{ position:absolute; top:-100px; left:12px; background:var(--ink); color:var(--paper-raised); padding:12px 18px; z-index:100; border-radius:2px; font-size:14px; font-weight:600; transition:top .2s ease; }
  .skip-link:focus{ top:12px; }
  a{ color:var(--clay); text-decoration:none; border-bottom:1px solid rgba(192,90,43,0.35); }
  a:hover{ color:var(--ink); border-bottom-color:var(--ink); }
  ::selection{ background:var(--clay); color:var(--paper); }
  h1,h2,h3{ font-family:'Libre Baskerville',Georgia,serif; font-weight:400; margin:0; letter-spacing:-0.02em; text-wrap:pretty; }
  p{ margin:0; }
  .mono{ font-family:'JetBrains Mono',monospace; }
  a:focus-visible{ outline:2px solid var(--clay); outline-offset:2px; }

  .site{ border:1px solid var(--line); background:var(--paper); }
  .topbar{ display:flex; align-items:center; justify-content:space-between; padding:22px 44px; border-bottom:1px solid var(--line); position:sticky; top:0; background:rgba(246,244,237,0.94); backdrop-filter:blur(8px); z-index:10; }
  .wordmark{ font-family:'Libre Baskerville',Georgia,serif; font-size:21px; letter-spacing:-0.01em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
  .wordmark .dot{ color:var(--clay); }
  .nav{ display:flex; gap:22px; align-items:center; }
  .nav a:not(.btn){ font-size:14.5px; color:var(--ink-body); border-bottom:none; font-family:Karla,sans-serif; white-space:nowrap; }
  .nav a:not(.btn):hover{ color:var(--clay); }
  .btn{ font-family:Karla,sans-serif; font-weight:600; border-radius:2px; cursor:pointer; transition:background .22s ease, color .22s ease, border-color .22s ease, transform .22s cubic-bezier(.16,1,.3,1), box-shadow .22s cubic-bezier(.16,1,.3,1); display:inline-block; box-shadow:0 1px 2px rgba(22,24,15,0.06); }
  .btn:hover{ transform:translateY(-2px); box-shadow:0 10px 20px -6px rgba(22,24,15,0.18); }
  .btn:active{ transform:translateY(0); }
  .btn-dark{ font-size:14px; padding:11px 20px; background:var(--ink); color:var(--paper-raised); border:1px solid var(--ink); white-space:nowrap; flex-shrink:0; }
  .btn-dark:hover{ background:var(--clay); border-color:var(--clay); }
  .btn-primary{ font-size:15px; padding:15px 28px; background:var(--clay); color:var(--paper-raised); border:1px solid var(--clay); }
  .btn-primary:hover{ background:var(--ink); border-color:var(--ink); }

  .reveal{ opacity:0; transform:translateY(18px); transition:opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
  .reveal.visible{ opacity:1; transform:translateY(0); }
  .pris-grid .reveal:nth-child(1){ transition-delay:.03s; }
  .pris-grid .reveal:nth-child(2){ transition-delay:.09s; }
  .pris-grid .reveal:nth-child(3){ transition-delay:.15s; }
  .pris-grid .reveal:nth-child(4){ transition-delay:.03s; }
  .pris-grid .reveal:nth-child(5){ transition-delay:.09s; }
  .pris-grid .reveal:nth-child(6){ transition-delay:.15s; }
  @media (prefers-reduced-motion: reduce){
    .reveal{ opacity:1; transform:none; transition:none; }
    .btn:hover{ transform:none; }
  }

  .page-head{ padding:76px 44px 44px; max-width:70ch; }
  .eyebrow{ font-size:13.5px; letter-spacing:0.12em; text-transform:uppercase; color:var(--clay); margin-bottom:18px; font-weight:500; }
   .page-head .intro-title{ font-family:"Libre Baskerville",Georgia,serif; font-weight:400; letter-spacing:-.02em; font-size:clamp(2rem,4vw,2.75rem); line-height:1.14; margin-bottom:18px; }
  .page-head p{ font-size:17px; line-height:1.65; color:var(--ink-body); }

  .ydelser-detail{ border-top:1px solid var(--line); padding:52px 44px; }
  .ydelser-tabs{ display:flex; flex-wrap:wrap; gap:10px; margin-bottom:40px; }
  .ydelse-tab{ all:unset; box-sizing:border-box; display:inline-flex; align-items:center; gap:8px; padding:11px 16px; border:1px solid var(--line); border-radius:2px; background:var(--paper-raised); font-family:Karla,sans-serif; font-size:13.5px; color:var(--ink-body); cursor:pointer; white-space:nowrap; transition:border-color .2s ease, background .2s ease, color .2s ease, transform .2s ease; }
  .ydelse-tab .num{ flex:none; white-space:nowrap; font-size:10.5px; color:var(--clay); }
  .ydelse-tab:hover{ border-color:var(--ink); transform:translateY(-1px); }
  .ydelse-tab.active{ background:var(--ink); border-color:var(--ink); color:var(--paper-raised); }
  .ydelse-tab.active .num{ color:var(--clay); }
  .ydelse-tab:focus-visible{ outline:2px solid var(--clay); outline-offset:2px; }

  .ydelse-panel{ animation:panelIn .3s cubic-bezier(.16,1,.3,1); }
  @keyframes panelIn{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:translateY(0); } }
  @media (prefers-reduced-motion: reduce){ .ydelse-panel{ animation:none; } }
  .ydelse-panel :is(h1,h2){ font-size:24px; line-height:1.25; margin-bottom:22px; overflow-wrap:break-word; hyphens:auto; }
  .ydelse-body p{ font-size:16px; line-height:1.75; color:var(--ink-body); margin-bottom:14px; max-width:64ch; }
  .ydelse-body p:last-of-type{ margin-bottom:0; }
  .ydelse-cta{ margin-top:18px; }

  .priser{ border-top:1px solid var(--line); background:var(--paper-sunken); padding:76px 44px; }
  .priser h2{ font-size:clamp(1.5rem,3vw,2.0625rem); margin-bottom:14px; }
  .priser > p{ font-size:16px; line-height:1.6; color:var(--ink-body); max-width:60ch; margin-bottom:40px; }
  .pris-grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
  .pris-card{ border:1px solid var(--line); background:var(--paper-raised); padding:26px 24px; }
  .pris-titel{ font-size:15px; font-weight:600; margin-bottom:8px; }
  .pris-sub{ font-size:13px; color:var(--muted); margin-bottom:16px; }
  .pris-tal{ font-family:'Libre Baskerville',Georgia,serif; font-size:26px; }

  .kontakt-cta{ border-top:1px solid var(--line); background:var(--ink); color:var(--paper); padding:76px 44px; text-align:center; }
  .kontakt-cta h2{ color:var(--paper); font-size:clamp(1.5rem,3vw,2.0625rem); margin-bottom:20px; }

  .footer{ border-top:1px solid var(--line); padding:34px 44px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:20px; }
  .footer-credits{ padding:0 44px 28px; font-family:'JetBrains Mono',monospace; font-size:10px; letter-spacing:0.06em; color:var(--muted-light); text-align:center; }
  .footer-word{ font-family:'Libre Baskerville',Georgia,serif; font-size:18px; }
  .footer-meta{ font-size:10.5px; letter-spacing:0.1em; text-transform:uppercase; color:var(--muted-light); display:flex; gap:26px; flex-wrap:wrap; }

  .menu-toggle{ display:none; background:none; border:1px solid var(--line); border-radius:2px; width:38px; height:38px; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; font-size:16px; color:var(--ink); transition:background .22s ease, transform .22s ease, box-shadow .22s ease; }
  .menu-toggle:hover{ background:var(--paper-sunken); box-shadow:0 4px 10px rgba(22,24,15,0.10); }
  .menu-toggle:active{ transform:scale(.92); }
  .mobile-menu{ display:none; }
  .pris-card{ transition:transform .3s cubic-bezier(.16,1,.3,1), border-color .3s ease, box-shadow .3s ease; box-shadow:0 1px 3px rgba(22,24,15,0.04); }
  .pris-card:hover{ transform:translateY(-4px); border-color:var(--clay); box-shadow:0 16px 32px -12px rgba(22,24,15,0.16); }

  @media (max-width:900px){
    .topbar, .page-head, .priser, .kontakt-cta, .footer, .footer-credits{ padding-left:20px; padding-right:20px; }
    .topbar{ min-width:0; position:relative; }
    .wordmark{ font-size:15px; min-width:0; }
    .nav{ gap:10px; }
    .ydelser-detail{ padding:36px 20px; }
    .ydelse-tab{ font-size:12.5px; padding:9px 13px; }
    .pris-grid{ grid-template-columns:1fr; }
    .nav a:not(.btn){ display:none; }
    .btn-dark{ font-size:12.5px; padding:9px 14px; }
    .menu-toggle{ display:flex; }
    .mobile-menu{ position:absolute; top:100%; left:0; right:0; background:var(--paper); border-bottom:1px solid var(--line); flex-direction:column; padding:6px 20px 16px; z-index:9; }
    .mobile-menu.open{ display:flex; }
    .mobile-menu a{ padding:12px 0; font-size:16px; color:var(--ink-body); border-bottom:1px solid var(--line); }
    .mobile-menu a:last-child{ border-bottom:none; }
  }
  @media(min-width:800px){
    .page-head{ max-width:none; padding-block:56px 44px; }
    .page-head p{ max-width:94ch; text-wrap:pretty; }
    .ydelser-detail{ display:grid; grid-template-columns:clamp(280px,26vw,360px) minmax(0,1fr); gap:clamp(36px,6vw,104px); align-items:start; }
    .ydelser-tabs{ display:grid; grid-template-columns:1fr; margin:0; gap:8px; }
    .ydelse-tab{ min-height:44px; white-space:normal; line-height:1.4; font-size:14px; }
    .ydelse-panel{ padding-top:5px; }
    .ydelse-panel :is(h1,h2){ font-size:clamp(25px,2.4vw,36px); }
    .ydelse-body p{ font-size:18px; max-width:58ch; }
    .ydelse-cta{ margin-top:26px; }
  }
  @media(max-width:600px){
    .ydelser-tabs{ display:grid; grid-template-columns:42fr 58fr; gap:6px; margin-bottom:26px; }
    .ydelse-tab:nth-child(3),.ydelse-tab:nth-child(8){ grid-column:1 / -1; }
    .ydelse-tab{ min-height:44px; min-width:0; white-space:normal; overflow-wrap:anywhere; hyphens:auto; padding:10px 7px; gap:5px; line-height:1.35; }
    .ydelse-panel :is(h1,h2){ font-size:clamp(18px,5.5vw,24px); }
  }
  @media(max-width:379px){ .ydelser-tabs{ grid-template-columns:1fr; } }
  .ydelser-detail{ overflow-anchor:none; }
  .ydelse-tab{ text-decoration:none; }
  .ydelse-panel{ min-width:0; scroll-margin-top:96px; }
  @media(min-width:901px) and (min-height:600px){
    .ydelser-tabs{ position:sticky; top:108px; }
  }
</style>
<link rel="stylesheet" href="/navigation-v2.css">
<script defer src="/navigation.js"></script>
</head>
<body>

<a href="#main" class="skip-link">Spring til indhold</a>

<div class="site">

  <div class="topbar">
    <a href="/" class="wordmark" style="border-bottom:none;color:var(--ink);">Tougaard Kommunikation</a>
    <div class="nav">
      <a href="/#ydelser">Ydelser</a>
      <a href="/#processen">Processen</a>
      <a href="/#om-mig">Om mig</a>
      <a href="/#tidligere-kunder">Tidligere kunder</a>
      <a href="#priser">Priser</a>
      <a href="/indsigt">Indsigt</a>
      <a href="/#kontakt" class="btn btn-dark">Kontakt mig</a>
      <button type="button" class="menu-toggle" id="menuToggle" aria-label="Åbn menu" aria-expanded="false">☰</button>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      <a href="/#ydelser">Ydelser</a>
      <a href="/#processen">Processen</a>
      <a href="/#om-mig">Om mig</a>
      <a href="/#tidligere-kunder">Tidligere kunder</a>
      <a href="#priser">Priser</a>
      <a href="/indsigt">Indsigt</a>
    </div>
  </div>

  <div id="main" class="page-head reveal">
    <div class="eyebrow mono">Ydelser og priser</div>
    <${heading} class="intro-title">Sæt kursen og skab sammenhæng</${heading}>
    <p>Jeg leverer målrettede kommunikationsløsninger og modtagerorienterede fortællinger om virksomhedens formål, milepæle og den forskel, I gør for kunder og samfund. Historier, der skaber tillid, tiltrækker nye kunder og udvider jeres forretningsforbindelser.</p>
  </div>

  <div class="ydelser-detail" id="ydelserDetail">
    <nav class="ydelser-tabs" aria-label="Ydelser">${links}</nav>
    <article class="ydelse-panel" aria-live="polite">${page.panel}</article>
  </div>

  <div class="priser" id="priser">
    <h2>Priser</h2>
    <p>Jeg skaber værdi for din forretning, der langt overgår mine priser.<br />Alle priser er ekskl. moms.</p>
    <div class="pris-grid">
      <div class="pris-card reveal">
        <div class="pris-titel">Enkelt opgave</div>
        <div class="pris-sub">F.eks. til kundecase</div>
        <div class="pris-tal">1.300 kr. <span class="mono" style="font-size:14px;color:var(--muted);">i timen</span></div>
      </div>
      <div class="pris-card reveal">
        <div class="pris-titel">10 timer</div>
        <div class="pris-sub">F.eks. til nyhedsbrev</div>
        <div class="pris-tal">12.000 kr.</div>
      </div>
      <div class="pris-card reveal">
        <div class="pris-titel">20 timer</div>
        <div class="pris-sub">F.eks. til løbende driftsopgaver og rådgivning</div>
        <div class="pris-tal">20.000 kr.</div>
      </div>
      <div class="pris-card reveal">
        <div class="pris-titel">Ekstern kommunikationskonsulent</div>
        <div class="pris-sub">Fast tilknytning</div>
        <div class="pris-tal">7.500 kr. <span class="mono" style="font-size:13px;color:var(--muted);">om dagen ved månedsaftale</span></div>
      </div>
      <div class="pris-card reveal">
        <div class="pris-titel">Udviklingsprojekt</div>
        <div class="pris-sub">F.eks. kernefortælling eller strategi</div>
        <div class="pris-tal">Få et tilbud</div>
      </div>
      <div class="pris-card reveal">
        <div class="pris-titel">Pressemeddelelse</div>
        <div class="pris-sub">Fast pris</div>
        <div class="pris-tal">6.995 kr. <span class="mono" style="font-size:13px;color:var(--muted);">inkl. udsendelse</span></div>
      </div>
    </div>
  </div>

  <div class="kontakt-cta reveal">
    <h2>Skal vi tage en snak?</h2>
    <a href="/#kontakt" class="btn btn-primary">Book et gratis møde</a>
  </div>

  <div class="footer">
    <a href="/" class="footer-word" style="border-bottom:none;color:var(--ink);">Tougaard Kommunikation</a>
    <a href="https://www.linkedin.com/in/s%C3%B8ren-tougaard" target="_blank" rel="noopener" aria-label="LinkedIn" style="border-bottom:none;color:var(--muted-light);display:flex;align-items:center;transition:color .22s ease;" onmouseover="this.style.color='var(--ink)'" onmouseout="this.style.color='var(--muted-light)'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>
    </a>
  </div>
  <div class="footer-credits">Udviklet af Tobias Gutkin · Foto: Jeanna Natalie Lund</div>

</div>

<script>
  (function(){
    var els = document.querySelectorAll('.reveal');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function(el){ el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.intersectionRatio > 0.2) entry.target.classList.add('visible');
        else if (entry.intersectionRatio < 0.05) entry.target.classList.remove('visible');
        // else: inside dead zone, keep current state (prevents flicker from scroll jitter at the boundary)
      });
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25] });
    els.forEach(function(el){ io.observe(el); });
  })();

  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function smoothScrollTo(id){
    var target = document.getElementById(id);
    if (!target) return;
    var topbar = document.querySelector('.topbar');
    var offset = topbar ? topbar.offsetHeight : 0;
    var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(link){
    link.addEventListener('click', function(e){
      var id = link.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id)) return;
      e.preventDefault();
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', false);
        menuToggle.textContent = '☰';
      }
      requestAnimationFrame(function(){ smoothScrollTo(id); });
      if (history.pushState) history.pushState(null, '', '#' + id);
    });
  });

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function(){
      var open = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', open);
      menuToggle.textContent = open ? '✕' : '☰';
    });
  }

  // Simple aggregate visit counter (no cookies, no IP storage) — see /stats.html.
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: 'ydelser', referrer: document.referrer })
  }).catch(function(){});

</script>
<script type="application/json" id="service-data">${routeData}</script>
<script src="/service-view.js"></script>
</body>
</html>`;
  return new Response(html.trim(), {headers:{'Content-Type':'text/html; charset=utf-8'}});
}
