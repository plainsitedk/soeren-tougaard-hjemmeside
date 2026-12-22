import {published, posts as blog} from './_content.js';
import { escapeHtml, formatDateDa, renderPage } from './_lib.js';

export async function onRequestGet({ env,request }) {
  const url = new URL(request.url);
  if (url.pathname.endsWith('/')) {
    url.pathname = url.pathname.replace(/\/+$/, '');
    return Response.redirect(url, 308);
  }
  const data=await published(env,request);
  const posts=blog(data);

  const listCss = `<style>
  .indsigt-head{ margin-bottom:56px; }
  .indsigt-head .eyebrow{ font-size:13.5px; letter-spacing:0.12em; text-transform:uppercase; color:var(--clay); margin-bottom:14px; font-weight:500; }
  .indsigt-head h1{ font-size:clamp(1.9rem,4vw,2.5rem); line-height:1.15; margin-bottom:14px; }
  .indsigt-head p{ font-size:16px; line-height:1.6; color:var(--ink-body); max-width:50ch; }
  .post-item{ display:block; padding:30px 0; border-top:1px solid var(--line); }
  .post-item:first-of-type{ border-top:none; }
  .post-date{ font-family:'JetBrains Mono',monospace; font-size:11.5px; color:var(--muted-light); letter-spacing:0.06em; margin-bottom:10px; }
  .post-title{ font-size:clamp(1.15rem,2.2vw,1.5rem); line-height:1.3; margin-bottom:8px; transition:color .2s ease; }
  .post-item:hover .post-title{ color:var(--clay); }
  .post-excerpt{ font-size:15px; line-height:1.65; color:var(--ink-body); margin-bottom:10px; }
  .post-more{ font-size:13px; font-weight:600; color:var(--clay); border-bottom:1px solid rgba(192,90,43,0.4); display:inline-flex; align-items:center; gap:6px; }
  .indsigt-empty{ padding:40px 0; color:var(--muted); font-size:15px; }
</style>`;

  const listHtml = posts.length
    ? posts.map((p) => `
      <a class="post-item" href="/indsigt/${escapeHtml(p.slug)}">
        ${p.image?`<img src="${p.image}" alt="${escapeHtml(p.alt)}" loading="lazy">`:''}
        <div class="post-date mono">${escapeHtml(data.groups.names[p.group])} · ${formatDateDa(p.createdAt)}</div>
        <h2 class="post-title">${escapeHtml(p.title)}</h2>
        <p class="post-excerpt">${escapeHtml(p.excerpt)}</p>
        <span class="action post-more">Læs mere →</span>
      </a>`).join('')
    : '<p class="indsigt-empty">Første indlæg er på vej. Kom tilbage snart.</p>';

  const bodyHtml = `
    <div class="indsigt-head">
      <div class="eyebrow">Indsigt</div>
      <h1>Tougaards tanker</h1>
      <p>Viden, råd og perspektiver om kommunikation, ledelsesrådgivning, pressearbejde og indhold for B2B-virksomheder.</p>
    </div>
    ${listHtml}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['CollectionPage', 'Blog'],
    '@id': 'https://tougaardkommunikation.dk/indsigt#blog',
    inLanguage: 'da-DK',
    isPartOf: { '@id': 'https://tougaardkommunikation.dk/#website' },
    blogPost: posts.map(post => ({
      '@type': 'BlogPosting',
      '@id': 'https://tougaardkommunikation.dk/indsigt/' + post.slug + '#article',
      headline: post.title,
      url: 'https://tougaardkommunikation.dk/indsigt/' + post.slug
    })),
    name: 'Indsigt i B2B-kommunikation – Tougaard Kommunikation',
    url: 'https://tougaardkommunikation.dk/indsigt',
  };

  const html = renderPage({
    title: 'Indsigt i B2B-kommunikation – Tougaard Kommunikation',
    description: 'Læs Søren Tougaards råd om B2B-kommunikation. Få indblik i, hvordan I vælger budskaber, finder pressehistorier og skriver til jeres kunder.',
    canonical: 'https://tougaardkommunikation.dk/indsigt',
    bodyHtml,
    jsonLd,
    extraHead: listCss + (posts.length ? '' : '<meta name="robots" content="noindex,follow">'),
  });

  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
