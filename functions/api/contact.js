// Local previews validate the request without contacting a mail provider.
const attempts = new Map();
function limited(ip) {
  const now = Date.now();
  if (attempts.size > 2000) {
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
    if (attempts.size > 2000) return true;
  }
  let bucket = attempts.get(ip);
  if (!bucket || bucket.until <= now) {
    bucket = {count:0, until:now + 60000};
    attempts.set(ip, bucket);
  }
  return ++bucket.count > 5;
}
export async function onRequestPost({request, env}) {
  const reply = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  const url = new URL(request.url);

  if (request.headers.get('origin') !== url.origin) return reply({},403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply({},415);
  if (limited(request.headers.get('CF-Connecting-IP') || 'local')) return reply({},429);
  if (Number(request.headers.get('content-length')) > 32768) return reply({},413);
  const values = await request.json().catch(()=>null);
  if (!values || values.website || !['navn','email','besked'].every(k=>typeof values[k]==='string' && values[k].trim())) return reply({},400);
  const [name,email,message] = [values.navn,values.email,values.besked].map(s=>s.trim());
  if (name.length>100 || /[\r\n]/.test(name) || email.length>254 ||
      !/^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(email) || message.length>5000) return reply({},400);
  return reply({demo:true});
}
