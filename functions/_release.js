// One immutable snapshot per release. The primary key prevents two editors
// from committing the same expected next version.
export function releaseDB(env){
 return env.LIVE_RELEASES || env.CMS_DB;
}
export async function readRelease(db,number){
 const row=number==null?
   await db.prepare('SELECT * FROM releases ORDER BY number DESC LIMIT 1').first():
   await db.prepare('SELECT * FROM releases WHERE number=?').bind(number).first();
 return row && {...row,snapshot:JSON.parse(row.snapshot)};
}
export function ready(data){
 const output={}, skipped=[];
 for(const [id,item] of Object.entries(data)){
  if(item.placeholder||/søren skriv din tekst her/i.test(JSON.stringify(item))){
   skipped.push(item.title||id);
   continue;
  }
  output[id]=item;
 }
 return {output,skipped};
}
export function diff(old,data){
 return [...new Set([...Object.keys(old),...Object.keys(data)])].sort()
  .filter(id=>JSON.stringify(old[id])!==JSON.stringify(data[id]))
  .map(id=>({id,before:old[id]||null,after:data[id]||null}));
}
