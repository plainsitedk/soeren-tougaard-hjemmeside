import {published,posts,jsonScript} from './_content.js';
// Shared helpers for the stats functions. Filename starts with "_" so
// Cloudflare Pages does not treat this as a routable function itself.

const BOT_UA_RE = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|discordbot|skypeuripreview|applebot|adsbot|mediapartners|python-requests|curl|wget|headlesschrome|phantomjs|puppeteer|playwright|libwww|go-http-client|okhttp|postmanruntime/i;

export function isBot(userAgent) {
  if (!userAgent) return true; // no UA at all is not a real browser visit
  return BOT_UA_RE.test(userAgent);
}

export function deviceType(userAgent) {
  return /Mobi|Android|iPhone|iPad|iPod/i.test(userAgent || '') ? 'mobile' : 'desktop';
}

const HOUR_BUCKETS = [
  { name: 'nat', from: 0, to: 5 },
  { name: 'morgen', from: 6, to: 11 },
  { name: 'eftermiddag', from: 12, to: 17 },
  { name: 'aften', from: 18, to: 23 },
];

export function hourBucket(date) {
  const hour = parseInt(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Copenhagen', hour: '2-digit', hourCycle: 'h23' }).format(date),
    10
  );
  const bucket = HOUR_BUCKETS.find((b) => hour >= b.from && hour <= b.to);
  return bucket ? bucket.name : 'nat';
}

export async function incrementKeys(env, keys) {
  if (!env.TOUGAARD_STAGE) return;
  await Promise.all(
    keys.map(async (key) => {
      const current = parseInt((await env.TOUGAARD_STAGE.get(key)) || '0', 10);
      await env.TOUGAARD_STAGE.put(key, String(current + 1));
    })
  );
}

export async function getPosts(env) {
 return posts(await published(env));
}
export function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function formatDateDa(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Shared page chrome (topbar, footer, design tokens) for the server-rendered /indsigt pages,
// kept visually identical to index.html / ydelser.html so the blog doesn't look bolted on.
export function renderPage({ title, description, canonical, bodyHtml, jsonLd, imageAlt = '', extraHead = '', section = 'indsigt' }) {
  return `<!DOCTYPE html>
<html lang="da">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta name="theme-color" content="#F7F8F2" />
${canonical ? `<link rel="canonical" href="${canonical}" />
<meta property="og:url" content="${canonical}" />` : '<meta name="robots" content="noindex">' }
<meta property="og:type" content="${jsonLd?.['@type'] === 'BlogPosting' ? 'article' : 'website'}" />
${jsonLd?.datePublished ? `<meta property="article:published_time" content="${escapeHtml(jsonLd.datePublished)}" />` : ''}
${jsonLd?.dateModified ? `<meta property="article:modified_time" content="${escapeHtml(jsonLd.dateModified)}" />` : ''}
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:image" content="${escapeHtml(jsonLd?.image || 'https://tougaardkommunikation.dk/images/portraet.jpg')}" />
<meta property="og:site_name" content="Tougaard Kommunikation" />
<meta property="og:image:alt" content="${escapeHtml(jsonLd?.image ? imageAlt : 'Søren Tougaard, kommunikationskonsulent')}" />
<meta property="og:locale" content="da_DK" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23163CC4'/%3E%3Ccircle cx='72' cy='68' r='9' fill='%23F7F8F2'/%3E%3Ctext x='30' y='68' font-family='Georgia,serif' font-size='58' fill='%23F7F8F2'%3ET%3C/text%3E%3C/svg%3E" />
${jsonLd ? `<script type="application/ld+json">${jsonScript(jsonLd)}</script>` : ''}
${extraHead}
<link rel="preload" href="/dm.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<script defer src="/site.js"></script>
</head>
<body>

<div class="site">
  <div class="topbar">
    <a href="/" class="wordmark" style="border-bottom:none;color:var(--ink);">Tougaard Kommunikation</a>
    <div class="nav">
      <a href="${section === 'ydelser' ? '/ydelser' : '/#ydelser'}">Ydelser</a>
      <a href="/#processen">Processen</a>
      <a href="/#om-mig">Om mig</a>
      <a href="/#tidligere-kunder">Tidligere kunder</a>
      <a href="/indsigt" ${section === 'indsigt' ? 'class="active"' : ''}>Indsigt</a>
      <a href="/#kontakt" class="btn btn-dark">Kontakt mig</a>
      <button type="button" class="menu-toggle" id="menuToggle" aria-label="Åbn menu" aria-expanded="false">☰</button>
    </div>
    <div class="mobile-menu" id="mobileMenu">
      <a href="${section === 'ydelser' ? '/ydelser' : '/#ydelser'}">Ydelser</a>
      <a href="/#processen">Processen</a>
      <a href="/#om-mig">Om mig</a>
      <a href="/#tidligere-kunder">Tidligere kunder</a>
      <a href="/indsigt">Indsigt</a>
    </div>
  </div>

  <main>
${bodyHtml}
  </main>

  <div class="footer">
    <div class="footer-word">Tougaard Kommunikation</div>
    <a href="https://www.linkedin.com/in/s%C3%B8ren-tougaard" target="_blank" rel="noopener" aria-label="LinkedIn" style="border-bottom:none;color:var(--muted-light);display:flex;align-items:center;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>
    </a>
  </div>
  <div class="footer-credits">Udviklet af Tobias Gutkin · Foto: Jeanna Natalie Lund</div>
</div>

<script>
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: ${JSON.stringify(section)}, referrer: document.referrer })
  }).catch(function(){});
</script>
</body>
</html>`;
}
