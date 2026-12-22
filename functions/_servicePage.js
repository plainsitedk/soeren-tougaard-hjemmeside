import { services } from './_services.js';

const base = 'https://tougaardkommunikation.dk/ydelser';
const provider = { '@id': 'https://tougaardkommunikation.dk/#soeren-tougaard', '@type': 'Person', name: 'Søren Tougaard' };
const labels = ['Kernefortælling', 'Kommunikationsstrategi og plan', 'Ledelsesrådgivning og krisestyring', 'Digitalt indhold', 'Mærkesager', 'Presse', 'Hyr en erfaren kommunikatør', 'Få viden om jeres indhold'];

const pages = services.map(({slug, title, seoTitle, description, body}, i) => {
  const url = base + '/' + slug;
  const schema = { '@type': 'Service', '@id': url + '#service', name: title, serviceType: title, description, url, provider, areaServed: 'DK' };
  const content = body.split('<div class="ydelse-cta">')[0].trim();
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

// Demo drafts stay separate from the published services and sitemap.
const groups = [
  ['Strategisk kommunikation', ['kernefortaelling','kommunikationsstrategi','maerkesager','kommunikationsanalyse','budskabsudvikling','kommunikationsworkshops']],
  ['Presse og medier', ['pressearbejde','medietraening','pr-strategi','debatindlaeg','proaktiv-presseindsats']],
  ['Indhold og storytelling', ['digitalt-indhold','indholdstjek','kundecases','nyhedsbreve','hjemmesidetekster','linkedin-ghostwriting','artikler-interviews']],
  ['Ledelse og rådgivning', ['ledelse-krisestyring','hyr-kommunikator','forandringskommunikation','intern-kommunikation','direktionskommunikation']]
];
const drafts = {
  kommunikationsanalyse:'Kommunikationsanalyse',
  budskabsudvikling:'Budskabsudvikling',
  kommunikationsworkshops:'Kommunikationsworkshops',
  medietraening:'Medietræning',
  'pr-strategi':'PR-strategi',
  debatindlaeg:'Debatindlæg og kronikker',
  'proaktiv-presseindsats':'Proaktiv presseindsats',
  kundecases:'Kundecases',
  nyhedsbreve:'Nyhedsbreve',
  hjemmesidetekster:'Hjemmesidetekster',
  'linkedin-ghostwriting':'LinkedIn og ghostwriting',
  'artikler-interviews':'Artikler og interviews',
  forandringskommunikation:'Forandringskommunikation',
  'intern-kommunikation':'Intern kommunikation',
  direktionskommunikation:'Direktionskommunikation'
};
const routes = Object.fromEntries([overview,...pages].map(p=>[p.slug,{...p, schema:metadata(p)}]));
for (const [slug,label] of Object.entries(drafts)) {
  routes[slug] = {
    slug, label, draft:true, title:label + ' – Tougaard Kommunikation',
    url:base + '/' + slug, description:'', schema:{},
    panel:`<h1>${label}</h1><div class="ydelse-body"><p>søren skriv din tekst her</p></div>`
  };
}
const routeData = JSON.stringify(routes).replaceAll('<', '\\u003c');

export function servicePage(slug = '') {
  if (!Object.hasOwn(routes, slug)) return new Response('Ydelsen blev ikke fundet', {status:404});
  const page = routes[slug];
  const heading = slug ? 'div' : 'h1';
  const selected = slug || groups[0][1][0];
  const links = groups.map(([name, keys]) => {
    const current = keys.includes(selected);
    return `<div class="topic">
      <a class="topic-link" href="/ydelser/${keys[0]}" aria-expanded="${current}">${name}</a>
      <div class="topic-items"${current ? '' : ' hidden'}>${keys.map(key =>
        `<a class="ydelse-tab" href="/ydelser/${key}" data-slug="${key}"${key === selected ? ' aria-current="location"' : ''}>${routes[key].label}</a>`
      ).join('')}</div>
    </div>`;
  }).join('');
  const html = `
<!DOCTYPE html>
<html lang="da">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${page.title}</title>
<meta name="description" content="${page.description}" />
<meta name="theme-color" content="#F7F8F2" />
<meta name="robots" content="${page.draft ? 'noindex,follow' : 'index,follow'}" />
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
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23163CC4'/%3E%3Ccircle cx='72' cy='68' r='9' fill='%23F7F8F2'/%3E%3Ctext x='30' y='68' font-family='Georgia,serif' font-size='58' fill='%23F7F8F2'%3ET%3C/text%3E%3C/svg%3E" />
<script type="application/ld+json" id="schema">${JSON.stringify(page.schema)}</script>
<link rel="preload" href="/dm.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script defer src="/site.js"></script>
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
      <a href="/indsigt">Indsigt</a>
      <a href="/#kontakt" class="btn btn-dark">Kontakt mig</a>
      <button type="button" class="menu-toggle" id="menuToggle" aria-label="Åbn menu" aria-expanded="false">☰</button>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      <a href="/#ydelser">Ydelser</a>
      <a href="/#processen">Processen</a>
      <a href="/#om-mig">Om mig</a>
      <a href="/#tidligere-kunder">Tidligere kunder</a>
      <a href="/indsigt">Indsigt</a>
    </div>
  </div>

  <div id="main">
  <div class="page-head reveal"${slug ? " hidden" : ""}>
    <div class="eyebrow mono">Ydelser og priser</div>
    <${heading} class="intro-title">Sæt kursen og skab sammenhæng</${heading}>
    <p>Jeg leverer målrettede kommunikationsløsninger og modtagerorienterede fortællinger om virksomhedens formål, milepæle og den forskel, I gør for kunder og samfund. Historier, der skaber tillid, tiltrækker nye kunder og udvider jeres forretningsforbindelser.</p>
  </div>

  <div class="ydelser-detail" id="ydelserDetail">
    <nav class="ydelser-tabs" aria-label="Ydelser">
      <div class="topic-list">${links}</div>
    </nav>
    <div class="ydelse-panel">
      <div class="service-heading">
        <div class="topic-title">${groups.find(([,keys]) => keys.includes(selected))[0]}</div>
        <a href="#priser" class="price-link">Priser ↓</a>
      </div>
      <article>${page.panel}</article>
    </div>
  </div>
  </div>

  <div class="priser" id="priser">
    <h2>Priser</h2>
    <p>Jeg skaber værdi for din forretning, der langt overgår mine priser.<br />Alle priser er ekskl. moms.</p>
    <div class="pris-grid">
      <div class="pris-card">
        <div class="pris-titel">Enkelt opgave</div>
        <div class="pris-sub">F.eks. til kundecase</div>
        <div class="pris-tal">1.300 kr. <span>i timen</span></div>
      </div>
      <div class="pris-card">
        <div class="pris-titel">10 timer</div>
        <div class="pris-sub">F.eks. til nyhedsbrev</div>
        <div class="pris-tal">12.000 kr.</div>
      </div>
      <div class="pris-card">
        <div class="pris-titel">20 timer</div>
        <div class="pris-sub">F.eks. til løbende driftsopgaver og rådgivning</div>
        <div class="pris-tal">20.000 kr.</div>
      </div>
      <div class="pris-card">
        <div class="pris-titel">Ekstern kommunikationskonsulent</div>
        <div class="pris-sub">Fast tilknytning</div>
        <div class="pris-tal">7.500 kr. <span>om dagen ved månedsaftale</span></div>
      </div>
      <div class="pris-card">
        <div class="pris-titel">Udviklingsprojekt</div>
        <div class="pris-sub">F.eks. kernefortælling eller strategi</div>
        <div class="pris-tal">Få et tilbud</div>
      </div>
      <div class="pris-card">
        <div class="pris-titel">Pressemeddelelse</div>
        <div class="pris-sub">Fast pris</div>
        <div class="pris-tal">6.995 kr. <span>inkl. udsendelse</span></div>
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
