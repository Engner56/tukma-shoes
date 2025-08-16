
async function loadStoreInfo() {
  try {
    const res = await fetch('/data/store.json', { cache: 'no-store' });
    const store = await res.json();
    const year = new Date().getFullYear();

    const sNameEls = document.querySelectorAll('#storeName, #footerStoreName, #heroStoreName');
    sNameEls.forEach(el => el && (el.textContent = store.name || 'Tukma Shoes'));

    const heroText = document.getElementById('heroText');
    if (heroText && store.hero) heroText.textContent = store.hero;

    const wa = store.whatsapp || '';
    const waLink = document.getElementById('whatsappLink');
    if (waLink) waLink.href = wa ? `https://wa.me/${wa.replace('+','')}` : '#';

    const fb = document.getElementById('fbLink');
    if (fb && store.facebook) { fb.href = store.facebook; } else if (fb) { fb.remove(); }

    const ig = document.getElementById('igLink');
    if (ig && store.instagram) { ig.href = store.instagram; } else if (ig) { ig.remove(); }

    const y = document.getElementById('year');
    if (y) y.textContent = year;

    window.__STORE__ = store;
  } catch (e) {
    console.error('Failed to load store.json', e);
  }
}
document.addEventListener('DOMContentLoaded', loadStoreInfo);
