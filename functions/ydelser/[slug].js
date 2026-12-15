import { renderPage } from '../_lib.js';
import { services } from '../_services.js';

const css = `<style>
  .site main{max-width:1160px}
  .service{display:grid;grid-template-columns:minmax(0, 2fr) 1fr;gap:7%;align-items:start}
  .service h1{font-size:clamp(1.6rem,3.15vw,2.5rem);line-height:1.22;letter-spacing:-.03em;overflow-wrap:break-word;margin:28px 0 20px}
  .service img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center;position:sticky;top:118px}
  .service .copy>p:nth-child(4)::first-letter{font-family:Georgia,serif;font-size:3.3em;float:left;line-height:.95;color:var(--clay);margin:4px 7px 0 0}
  @media(max-width:850px){
    .site main{max-width:740px}
    .service{display:block;position:relative}
    .service img{position:absolute;top:0;right:0;width:54px;height:54px;border-radius:50%;object-position:center 25%}
    .service .back{display:inline-block;margin:16px 0 10px}
    .service h1{font-size:clamp(18px,5.55vw,32px)}
    .site .service .lead{font-size:18px;padding-bottom:22px}
    .service nav{font-size:15px}
  }
  .service .back{font-size:14px}
  .service p{font-size:17px;line-height:1.7;color:var(--ink-body);margin:18px 0}
  .service .lead{font-size:20px;line-height:1.5;color:var(--ink);padding-bottom:28px;border-bottom:1px solid var(--line);margin-bottom:28px}
  .service .ydelse-cta{margin:28px 0}
  .service .ydelse-cta a{display:inline-block;background:var(--ink);color:var(--paper);padding:13px 20px;border-radius:2px}
  .service .ydelse-cta a:hover{background:var(--clay)}
  .service nav{display:flex;flex-wrap:wrap;gap:18px 28px;border-top:1px solid var(--line);padding-top:24px;margin-top:36px}
</style>`;

export function onRequest({ params, request }) {
  const service = services.find(s => s.slug === params.slug);
  if (!service) return new Response('Ydelsen blev ikke fundet', { status: 404 });
  const { title, description, body, slug } = service;
  const canonical = 'https://tougaardkommunikation.dk/ydelser/' + slug;
  const url = new URL(request.url);
  if (url.pathname.endsWith('/')) {
    url.pathname = url.pathname.slice(0, -1);
    return Response.redirect(url, 308);
  }
  const bodyHtml = `<article class="service">
    <div class="copy">
    <a class="back" href="/ydelser">← Alle ydelser og priser</a>
    <h1>${title}</h1>
    <p class="lead">${description}</p>
    ${body}
    ${body.includes('ydelse-cta') ? '' : '<div class="ydelse-cta"><a href="/#kontakt">Kontakt mig</a></div>'}
    <nav aria-label="Ydelser og priser">
      <a href="/ydelser#priser">Se priser</a>
      <a href="/ydelser">Se alle ydelser</a>
    </nav>
    </div>
    <img src="/images/portraet.jpg" alt="">
  </article>`;
  const html = renderPage({
    section: 'ydelser', title: title + ' – Tougaard Kommunikation',
    canonical, description, bodyHtml, extraHead: css,
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'Service',
      name: title, description, url: canonical,
      provider: { '@type': 'Person', name: 'Søren Tougaard' },
    },
  });
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
