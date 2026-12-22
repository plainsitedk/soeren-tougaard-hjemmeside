import { services } from './_services.js';
const labels = ['Kernefortælling', 'Kommunikationsstrategi og plan', 'Ledelsesrådgivning og krisestyring', 'Digitalt indhold', 'Mærkesager', 'Presse', 'Hyr en erfaren kommunikatør', 'Få viden om jeres indhold'];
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

export const home={
  "heroButton": "Book et gratis møde",
  "serviceTitle": "Det jeg tilbyder",
  "serviceButton": "Se alle ydelser og priser",
  "processTitle": "Samarbejde er en tillidssag. Altid.",
  "confidential": "Al viden om jeres forretning forbliver fortroligt mellem jer og mig.",
  "processButton": "Book det indledende møde",
  "clientsTitle": "Et udpluk",
  "clientsIntro": "Jeg har tidligere løst opgaver for en række virksomheder og interesseorganisationer.",
  "contactTitle": "Skal vi tage en snak?",
  "title": "Tougaard Kommunikation\n— når din virksomhed vil vokse",
  "lead": "De bedste vækstbetingelser starter med klar kommunikation. Jeg hjælper små og mellemstore B2B-virksomheder med at styrke tillid, relationer og synligheden til kunder, samarbejdspartnere og omverden, så de kan vokse.",
  "seo": "Kommunikationskonsulent i Aarhus | Tougaard Kommunikation",
  "description": "Søren Tougaard er kommunikationskonsulent i Aarhus med speciale i B2B-kommunikation. Få hjælp til strategi, pressearbejde og kernefortælling.",
  "aboutTitle": "Erfaren kommunikatør, erhvervsjournalist og projektleder",
  "contact": "Er du på jagt efter en erfaren kommunikatør, der kan styrke din forretning med kompetent rådgivning og løsninger på jeres kommunikationsudfordringer?\nDu er altid velkommen til at hive fat i mig. Den indledende dialog er naturligvis altid gratis. Ring, skriv eller lad os mødes over en kop kaffe for at drøfte de nærmere muligheder i et samarbejde.",
  "email": "soren@tougaardkommunikation.dk",
  "phone": "+45 20 78 17 90",
  "about": "Jeg bringer +15 års erfaring med ind i vores samarbejde fra job som kommunikationskonsulent, erhvervsjournalist og nyhedsredaktør.\n\nJeg er uddannet journalist. Den gode historie er min platform. Overalt øjner jeg nye historier.\n\nMin erfaring har givet mig en stærk evne til at formidle klart til modtageren, luge ud i støj og buzzword, analysere komplekse problemstillinger, omsætte strategi til budskaber og rådgive ledelsen om forandringskommunikation og krisestyring.\n\nMin brancheindsigt spænder fra energi, forsyning og tech til retail, FMCG og medier.\n\nJeg er nysgerrig på mit fag. Derfor efteruddanner jeg mig løbende, følger med i AI, ligesom jeg er censor i journalistik. De senere år har jeg udbygget mine kompetencer med en Mini MBA i ledelse og en certificering i projektledelse, hvilket har styrket min indsigt i strategi og forretningsforståelse.",
  "clients": "Allerød Spildevand\nCJ A/S\nDansk Fjernvarme\nElis\nHus Forbi\nKamstrup\nLandbrug & Fødevarer\nLanghøj\nSydbank",
  "benefit0": "Kommercielt falkeblik med indsigt i strategi, forretningsudvikling og samfundsdagsordener",
  "benefit1": "Seniorrådgiver med 15 års erfaring som erhvervsjournalist og kommunikationskonsulent",
  "benefit2": "Fleksible løsninger, der skaber resultater og værdi for din forretning",
  "step0": "Indledende møde",
  "text0": "Vi tager et indledende møde, hvor jeg bliver klogere på jeres udfordringer. Mødet er gratis.",
  "step1": "Tilbud og aftale",
  "text1": "Vi aftaler opgavens indhold, deadline og pris. Ved længerevarende samarbejder laver vi altid en skriftlig aftale.",
  "step2": "Hurtig opstart",
  "text2": "Jeg sætter i værk hurtigst muligt. Typisk inden for en uge.",
  "step3": "Materiale til godkendelse",
  "text3": "Jeg sender altid materiale til gennemsyn inden endelig godkendelse."
};
export const prices=[
  {
    "title": "Enkelt opgave",
    "sub": "F.eks. til kundecase",
    "price": "1.300 kr.",
    "unit": "i timen"
  },
  {
    "title": "10 timer",
    "sub": "F.eks. til nyhedsbrev",
    "price": "12.000 kr.",
    "unit": ""
  },
  {
    "title": "20 timer",
    "sub": "F.eks. til løbende driftsopgaver og rådgivning",
    "price": "20.000 kr.",
    "unit": ""
  },
  {
    "title": "Ekstern kommunikationskonsulent",
    "sub": "Fast tilknytning",
    "price": "7.500 kr.",
    "unit": "om dagen ved månedsaftale"
  },
  {
    "title": "Udviklingsprojekt",
    "sub": "F.eks. kernefortælling eller strategi",
    "price": "Få et tilbud",
    "unit": ""
  },
  {
    "title": "Pressemeddelelse",
    "sub": "Fast pris",
    "price": "6.995 kr.",
    "unit": "inkl. udsendelse"
  }
];
export const defaults = {
 home, prices:{rows:prices}, groups:{names:groups.map(g=>g[0])}
};
groups.forEach(([,keys],group)=>keys.forEach((slug,order)=>{
 const i=services.findIndex(x=>x.slug===slug), item=services[i];
 defaults['service/'+slug]={
  title:item?.title||drafts[slug],label:labels[i]||drafts[slug],group,order,
  seo:item?.seoTitle||'',description:item?.description||'',
  content:item?.body.split('<div class="ydelse-cta">')[0].trim()||'',placeholder:!item
 };
}));
defaults.layout={groups:groups.map((_,i)=>i),items:groups.map(([,keys])=>keys.map(k=>'service/'+k))};

// Older CMS records copied the original defaults. Preserve editorial changes.
export function readContent(id, raw) {
  const item = JSON.parse(raw);
  if (id !== 'service/hyr-kommunikator' || !item) return item;
  if (item.seo === 'Hyr en ekstern kommunikationskonsulent') item.seo = defaults[id].seo;
  if (item.description === 'Har I brug for ekstra hænder i kommunikationsteamet? Hyr mig på uge- eller månedsbasis til en fast aftalt pris.') {
    item.description = defaults[id].description;
  }
  return item;
}
