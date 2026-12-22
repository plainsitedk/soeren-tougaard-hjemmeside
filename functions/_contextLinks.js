const links = {
  home: [
    ['kommunikationskonsulent', 'hyr-kommunikator'],
    ['omsætte strategi til budskaber', 'kommunikationsstrategi'],
    ['forandringskommunikation og krisestyring', 'ledelse-krisestyring']
  ],
  kommunikationsstrategi: [
    ['mærkesager', 'maerkesager'],
    ['indhold på sociale medier, nyhedsbreve, web', 'digitalt-indhold'],
    ['analyse af nuværende kanaler', 'indholdstjek']
  ],
  'digitalt-indhold': [['formål og kernebudskaber', 'kernefortaelling']],
  maerkesager: [['pitch til medier', 'pressearbejde']],
  'ledelse-krisestyring': [['ekstern kommunikatør', 'hyr-kommunikator']],
  'hyr-kommunikator': [
    ['jeres strategi', 'kommunikationsstrategi'],
    ['rådgive ledelsen', 'ledelse-krisestyring']
  ],
  indholdstjek: [['indhold på sociale medier, web, nyhedsbreve', 'digitalt-indhold']],
  pressearbejde: [['fast pris', '#priser']]
};

// Only link the first occurrence in rendered text. Leave editor links and tags intact.
export function contextLinks(source, html, data) {
  if (!Object.hasOwn(links, source)) return html;
  const pending = new Map(links[source].filter(([,target]) => {
    const service = data['service/' + target];
    return target === '#priser' || (service && !service.hidden && !service.placeholder);
  }));
  return html.replace(/<a\b[^>]*>[\s\S]*?<\/a>|<[^>]*>|[^<]+/gi, part => {
    if (part.startsWith('<')) return part;
    for (const [phrase, target] of pending) {
      if (!part.includes(phrase)) continue;
      const href = target === '#priser' ? target : '/ydelser/' + target;
      part = part.replace(phrase, `<a class="context-link" href="${href}">${phrase}</a>`);
      pending.delete(phrase);
    }
    return part;
  });
}
