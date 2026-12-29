(() => {
  const json = s => { const e = document.querySelector(s); return e ? JSON.parse(e.textContent) : null; };

  // Selects and cart quantities that submit their form when changed
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-submit]');
    if (!el) return;
    const btn = el.dataset.submit && el.form.querySelector(`[name="${el.dataset.submit}"]`);
    btn ? el.form.requestSubmit(btn) : el.form.requestSubmit();
  });

  // Leave empty price filters out of the address
  document.querySelector('[data-filters]')?.addEventListener('submit', e => {
    e.target.querySelectorAll('input[type=number]').forEach(i => { if (!i.value) i.disabled = true; });
  });

  // Close open menus on outside click or Escape
  const menus = '.menu, .drop, .filter';
  document.addEventListener('click', e => document.querySelectorAll(menus).forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    document.querySelectorAll(menus).forEach(d => { if (d.open) { d.open = false; d.querySelector('summary').focus(); } });
  });

  // Product options
  const form = document.querySelector('[data-product-form]');
  const variants = json('[data-variants]');
  const text = json('[data-strings]');
  if (form && variants) form.addEventListener('change', e => {
    if (!e.target.closest('[data-option]')) return;
    const picked = [...form.querySelectorAll('[data-option] input:checked')].map(i => i.value);
    const v = variants.find(x => x.options.every((o, i) => o === picked[i]));
    const add = form.querySelector('[data-add]');
    add.disabled = !v?.available;
    add.textContent = !v ? text.unavailable : v.available ? text.add : text.sold_out;
    if (!v) return;
    const id = form.querySelector('[name=id]');
    id.value = v.id;
    id.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('[data-price]').innerHTML = v.price;
    const url = new URL(location.href);
    url.searchParams.set('variant', v.id);
    history.replaceState({}, '', url);
    const pic = v.media && document.querySelector(`[data-media="${v.media}"]`);
    if (pic) pic.parentElement.prepend(pic);
  });

  // Related products load after the page
  const rel = document.querySelector('[data-related]');
  if (rel) fetch(rel.dataset.related).then(r => r.ok ? r.text() : '').then(html => {
    const got = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-related]');
    if (got) rel.innerHTML = got.innerHTML;
  }).catch(() => {});
})();
