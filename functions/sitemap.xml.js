import {published,posts as blog,catalog} from './_content.js';

export async function onRequestGet({env,request}) {
 const data=await published(env,request);
 const services=catalog(data).all.filter(x=>!x.placeholder);
 const posts=blog(data);
const STATIC_URLS = [
  ...services.map(({ slug }) => ({
    loc: 'https://tougaardkommunikation.dk/ydelser/' + slug,
    changefreq: 'monthly', priority: '0.8',
  })),
  { loc: 'https://tougaardkommunikation.dk/', changefreq: 'monthly', priority: '1.0' },
  { loc: 'https://tougaardkommunikation.dk/ydelser', changefreq: 'monthly', priority: '0.8' },
];

  const postUrls = posts.map((p) => ({
    loc: `https://tougaardkommunikation.dk/indsigt/${p.slug}`,
    lastmod: (p.updatedAt > p.createdAt ? p.updatedAt : p.createdAt).slice(0, 10),
    changefreq: 'monthly',
    priority: '0.6',
  }));

  const urls = [...STATIC_URLS];
  if (posts.length) {
    urls.push({loc:'https://tougaardkommunikation.dk/indsigt', changefreq:'weekly', priority:'0.7'}, ...postUrls);
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>\n` : ''}    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
