// The public sitemap includes article URLs only after publication.
const version = new URL(location.href).searchParams.get('version');
if (version) {
 document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="/"]');
  if(!link||link.origin!==location.origin)return;
  const target=new URL(link.href);
  target.searchParams.set('version',version);
  link.href=target.href;
 },true);
}
fetch('/sitemap.xml'+(version?'?version='+encodeURIComponent(version):''))
  .then(response => response.ok ? response.text() : '')
  .then(xml => {
    if (xml.includes('/indsigt/')) document.documentElement.classList.add('has-posts');
  })
  .catch(() => {});

const toggle = document.getElementById('menuToggle');
const menu = document.getElementById('mobileMenu');
function closeMenu() {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '☰';
}
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !toggle.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '✕' : '☰';
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const appear = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('arrive');
      appear.unobserve(target);
    }
  });
  document.querySelectorAll('.step,.om-mig-photo,.kunder-grid,.pris-card').forEach(el => appear.observe(el));
}
