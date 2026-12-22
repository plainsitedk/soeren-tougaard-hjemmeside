(() => {
  const routes = JSON.parse(document.getElementById('service-data').textContent);
  const nav = document.querySelector('.ydelser-tabs');
  const panel = document.querySelector('.ydelse-panel');
  const intro = document.querySelector('.page-head');
  const title = panel.querySelector('.service-heading');
  let opened;
  function closePicker(focus = false) {
    if (!opened) return;
    const {trigger, list} = opened;
    opened = null;
    list.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    if (focus) trigger.focus({preventScroll:true});
  }
  function createPicker(id, label) {
    const box = document.createElement('div');
    box.className = 'picker ' + id;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'picker-trigger';
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('aria-controls',id);
    const list = document.createElement('div');
    list.id = id;
    list.className = 'picker-list';
    list.hidden = true;
    box.append(trigger,list);
    nav.append(box);
    function open() {
      closePicker();
      opened = {trigger,list};
      list.hidden = false;
      trigger.setAttribute('aria-expanded','true');
      const rect = trigger.getBoundingClientRect();
      const up = innerHeight - rect.bottom < 190 && rect.top > innerHeight / 2;
      list.classList.toggle('above',up);
      list.style.maxHeight = Math.min(360,(up ? rect.top : innerHeight - rect.bottom) - 14)+'px';
      const current = list.querySelector('[aria-current]');
      list.scrollTop = current ? current.offsetTop - list.clientHeight/2 : 0;
    }
    trigger.onclick = () => list.hidden ? open() : closePicker();
    box.addEventListener('keydown', e => {
      if (e.key === 'Escape') return closePicker(true);
      if (!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return;
      e.preventDefault();
      if (list.hidden) open();
      const items = [...list.children];
      const i = items.indexOf(e.target);
      const next = e.key==='Home' ? 0 : e.key==='End' ? items.length-1 :
        i<0 ? items.findIndex(el=>el.hasAttribute('aria-current')) :
        (i + (e.key==='ArrowDown'?1:-1) + items.length) % items.length;
      items[next].focus({preventScroll:true});
      items[next].scrollIntoView({block:'nearest',behavior:'instant'});
    });
    box.addEventListener('focusout',e=>{
      if (e.relatedTarget && !box.contains(e.relatedTarget) && opened?.list===list) closePicker();
    });
    return {
      fill(entries) {
        list.replaceChildren(...entries.map(([key,text])=>{
          const option = document.createElement('button');
          option.type='button';
          option.textContent=text;
          option.dataset.key=key;
          option.onclick=()=>{closePicker(true);visit(key)};
          return option;
        }));
      },
      select(key) {
        for (const option of list.children) {
          if (option.dataset.key===key) {
            trigger.textContent=option.textContent;
            trigger.setAttribute('aria-label',label + ', ' + option.textContent);
            option.setAttribute('aria-current','true');
          } else option.removeAttribute('aria-current');
        }
      }
    };
  }
  const category=createPicker('topic-picker','Kategori');
  const picker=createPicker('service-picker','Ydelse');
  category.fill([...nav.querySelectorAll('.topic')].map(t=>[t.querySelector('[data-slug]').dataset.slug,t.querySelector('.topic-link').textContent]));
  document.addEventListener('pointerdown',e=>{if (!e.target.closest('.picker')) closePicker()});
  window.addEventListener('resize',()=>closePicker());
  const links = [...nav.querySelectorAll('[data-slug]')];
  if(!links.length)return;
  const first = links[0].dataset.slug;
  const prices = document.getElementById('priser');
  const mobile = matchMedia('(max-width:799px)');
  const bar = document.querySelector('.topbar');
  let group, sections, active;
  history.scrollRestoration = 'manual';
  nav.classList.add('enhanced');

  function heading(node, tag) {
    if (node.localName === tag) return;
    const next = document.createElement(tag);
    next.className = node.className;
    next.textContent = node.textContent;
    node.replaceWith(next);
  }

  function show(slug) {
    const selected = slug || first;
    const link = links.find(a => a.dataset.slug === selected);
    const topic = link.closest('.topic');
    if (topic !== group) {
      group = topic;
      for (const item of nav.querySelectorAll('.topic')) {
        item.querySelector('.topic-link').setAttribute('aria-expanded', item === topic);
        item.querySelector('.topic-items').hidden = item !== topic;
      }
      sections = [...topic.querySelectorAll('[data-slug]')].map(a => {
        const article = document.createElement('article');
        article.dataset.slug = a.dataset.slug;
        article.innerHTML = routes[a.dataset.slug].panel;
        return article;
      });
      title.querySelector('.topic-title').textContent = topic.querySelector('.topic-link').textContent;
      const choices = [...topic.querySelectorAll('[data-slug]')];
      category.select(choices[0].dataset.slug);
      picker.fill(choices.map(a => [a.dataset.slug, a.textContent]));
      panel.replaceChildren(title, ...sections);
    }
    intro.hidden = Boolean(slug);
    active = slug;
    picker.select(selected);
    for (const a of links) {
      if (a === link) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    heading(document.querySelector('.intro-title'), slug ? 'div' : 'h1');
    for (const section of sections) {
      heading(section.firstElementChild, section.dataset.slug === slug ? 'h1' : 'h2');
    }
    const page = routes[slug];
    document.title = page.title;
    document.querySelector('meta[name=robots]').content = page.draft ? 'noindex,follow' : 'max-image-preview:large';
    document.querySelector('link[rel=canonical]').href = page.url;
    document.querySelector('meta[name=description]').content = page.description;
    for (const key of ['title','description','url']) {
      document.querySelector('meta[property="og:' + key + '"]').content = page[key];
    }
    document.getElementById('schema').textContent = JSON.stringify(page.schema);
  }

  const offset = () => bar.offsetHeight + (mobile.matches ? nav.offsetHeight : 0) + 22;
  let destination = null;
  let settle;
  function release() {
    clearTimeout(settle);
    destination = null;
  }
  function jump(slug, animate = false) {
    const target = sections.find(s => s.dataset.slug === slug);
    const start = target.getBoundingClientRect().top + scrollY - offset();
    // Keep the sticky menu inside its parent even for very short final sections.
    const bottom = panel.getBoundingClientRect().bottom + scrollY;
    const limit = bottom - parseFloat(getComputedStyle(nav).top) - nav.offsetHeight - 2;
    const top = target === sections[0] ? 0 : Math.max(0, Math.min(start, limit));
    const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    release();
    destination = Math.round(top);
    settle = setTimeout(release, 1500);
    window.scrollTo({top,behavior:smooth ? 'smooth' : 'instant'});
    if (animate && smooth) target.animate([
      {backgroundColor:'transparent'}, {backgroundColor:'#e7edff',offset:.45},
      {backgroundColor:'transparent'}
    ],{duration:1400});
  }
  window.addEventListener('wheel',release,{passive:true});
  window.addEventListener('touchstart',release,{passive:true});
  window.addEventListener('keydown',release);
  function visit(slug) {
    const path = '/ydelser/' + slug + location.search;
    if (location.pathname + location.search + location.hash !== path) history.pushState(null,'',path);
    show(slug);
    jump(slug, true);
    fetch('/api/event', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({type:'ydelse_click', slug})
    }).catch(() => {});
  }
  nav.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (!a || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (a.matches('.topic-link[aria-expanded="true"]')) {
      a.setAttribute('aria-expanded','false');
      a.nextElementSibling.hidden = true;
      return;
    }
    if (a.matches('.topic-link')) {
      a.setAttribute('aria-expanded','true');
      a.nextElementSibling.hidden = false;
    }
    visit(a.pathname.split('/').pop());
  });

  function restore() {
    release();
    const legacy = location.hash.slice(1);
    if (legacy && Object.hasOwn(routes,legacy)) history.replaceState(null,'','/ydelser/'+legacy);
    const slug = location.pathname.split('/')[2] || '';
    show(slug);
    if (location.hash === '#priser') prices.scrollIntoView({behavior:'instant'});
    else if (slug) jump(slug);
    else window.scrollTo({top:0,behavior:'instant'});
  }
  document.querySelectorAll('a[href="#priser"]').forEach(a => {
    a.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      release();
      if (location.hash !== '#priser') history.pushState(null,'','#priser');
      prices.scrollIntoView({behavior:'instant'});
    });
  });
  window.addEventListener('popstate',restore);
  restore();

  let queued = false;
  function sync() {
    queued = false;
    if (destination !== null) {
      clearTimeout(settle);
      settle = setTimeout(release, 125);
      return;
    }
    const line = offset() + 38;
    if (location.hash === '#priser' && prices.getBoundingClientRect().top < innerHeight) return;
    if (prices.getBoundingClientRect().top <= line) return;
    const current = sections.filter(s => s.getBoundingClientRect().top <= line).pop();
    if (!current) return;
    const slug = current.dataset.slug;
    if (slug === active && !location.hash) return;
    history.replaceState(null,'','/ydelser/'+slug+location.search);
    const before = current.getBoundingClientRect().top;
    show(slug);
    const delta = current.getBoundingClientRect().top - before;
    if (delta) window.scrollBy({top:delta,behavior:'instant'});
  }
  window.addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(sync);
    queued = true;
  },{passive:true});
})();
