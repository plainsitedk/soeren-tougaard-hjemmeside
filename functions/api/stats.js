import {authed,catalog,published} from '../_content.js';
export async function onRequestGet({request,env}){
  if(!await authed(request,env))return Response.json({}, {status:401});
  const REF_BUCKETS = ['direct', 'google', 'bing', 'duckduckgo', 'facebook', 'instagram', 'linkedin', 'twitter', 'other'];
  const HOUR_BUCKETS = ['morgen', 'eftermiddag', 'aften', 'nat'];
  const YDELSE_SLUGS = catalog(await published(env)).all.map(x=>x.slug);
  const blogViews=await env.TOUGAARD_STAGE.get('views:indsigt');
  const [total, indexViews, ydelserViews, refCounts, deviceCounts, hourCounts, contactSubmits, ydelseCounts] = await Promise.all([
    env.TOUGAARD_STAGE.get('views:total'),
    env.TOUGAARD_STAGE.get('views:index'),
    env.TOUGAARD_STAGE.get('views:ydelser'),
    Promise.all(REF_BUCKETS.map((b) => env.TOUGAARD_STAGE.get(`views:ref:${b}`))),
    Promise.all(['mobile', 'desktop'].map((d) => env.TOUGAARD_STAGE.get(`views:device:${d}`))),
    Promise.all(HOUR_BUCKETS.map((h) => env.TOUGAARD_STAGE.get(`views:hour:${h}`))),
    env.TOUGAARD_STAGE.get('events:contact_submit'),
    Promise.all(YDELSE_SLUGS.map((s) => env.TOUGAARD_STAGE.get(`events:ydelse:${s}`))),
  ]);

  const days = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  const dayCounts = await Promise.all(days.map((d) => env.TOUGAARD_STAGE.get(`views:day:${d}`)));

  return new Response(
    JSON.stringify({
      ok: true,
      blog:Number(blogViews||0),
      total: parseInt(total || '0', 10),
      index: parseInt(indexViews || '0', 10),
      ydelser: parseInt(ydelserViews || '0', 10),
      daily: days.map((d, i) => ({ date: d, count: parseInt(dayCounts[i] || '0', 10) })),
      referrers: REF_BUCKETS.map((b, i) => ({ source: b, count: parseInt(refCounts[i] || '0', 10) }))
        .filter((r) => r.count > 0)
        .sort((a, b) => b.count - a.count),
      devices: {
        mobile: parseInt(deviceCounts[0] || '0', 10),
        desktop: parseInt(deviceCounts[1] || '0', 10),
      },
      hours: HOUR_BUCKETS.map((h, i) => ({ bucket: h, count: parseInt(hourCounts[i] || '0', 10) })),
      contactSubmits: parseInt(contactSubmits || '0', 10),
      ydelseClicks: YDELSE_SLUGS.map((s, i) => ({ slug: s, count: parseInt(ydelseCounts[i] || '0', 10) }))
        .filter((y) => y.count > 0)
        .sort((a, b) => b.count - a.count),
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}
