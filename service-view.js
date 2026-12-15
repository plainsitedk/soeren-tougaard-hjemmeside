(() => {
  const routes = JSON.parse(document.getElementById('service-data').textContent);
  const links = [...document.querySelectorAll('.ydelse-tab')];
  const panel = document.querySelector('.ydelse-panel');

  function render(page) {
    const intro = document.querySelector('.intro-title');
    const heading = document.createElement(page.slug ? 'div' : 'h1');
    heading.className = intro.className;
    heading.textContent = intro.textContent;
    intro.replaceWith(heading);
    panel.innerHTML = page.panel;
    for (const link of links) {
      const active = link.dataset.slug === (page.slug || links[0].dataset.slug);
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    document.title = page.title;
    document.querySelector('link[rel=canonical]').href = page.url;
    document.querySelector('meta[name=description]').content = page.description;
    for (const key of ['title','description','url']) {
      document.querySelector('meta[property="og:' + key + '"]').content = page[key];
    }
    document.getElementById('schema').textContent = JSON.stringify(page.schema);
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const slug = link.dataset.slug;
      if (location.href !== link.href) history.pushState(null, '', link.href);
      render(routes[slug]);
      const rect = panel.getBoundingClientRect();
      const mobile = matchMedia('(max-width:799px)').matches;
      if (mobile || rect.top < (matchMedia('(min-width:901px)').matches ? 86 : 0)) {
        panel.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
      fetch('/api/event', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({type:'ydelse_click', slug})
      }).catch(() => {});
    });
  }

  function restore() {
    const legacy = links.find(link => link.dataset.slug === location.hash.slice(1));
    if (legacy) history.replaceState(null, '', legacy.href);
    const slug = location.pathname.split('/')[2] || '';
    if (Object.hasOwn(routes, slug)) render(routes[slug]);
    if (legacy) panel.scrollIntoView({block:'start'});
  }
  window.addEventListener('popstate', restore);
  if (location.hash) restore();
})();
