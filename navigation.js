// The public sitemap includes article URLs only after publication.
fetch('/sitemap.xml')
  .then(response => response.ok ? response.text() : '')
  .then(xml => {
    if (xml.includes('/indsigt/')) document.documentElement.classList.add('has-posts');
  })
  .catch(() => {});
