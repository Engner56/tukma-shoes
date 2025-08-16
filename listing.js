
let productsCache = [];

function currencyIQD(n) {
  try {
    return new Intl.NumberFormat('ar-IQ').format(n);
  } catch {
    return n;
  }
}

function productCard(p) {
  const firstImg = (p.images && p.images[0]) ? p.images[0] : '';
  const sizes = (p.sizes || []).join('، ');
  return `
  <a href="/product.html?id=${encodeURIComponent(p.id)}" class="group bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition block">
    <div class="aspect-[4/3] bg-gray-100 overflow-hidden">
      <img src="${firstImg}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition">
    </div>
    <div class="p-3">
      <div class="text-sm text-gray-500">${p.brand || ''}</div>
      <div class="font-bold text-lg">${p.name}</div>
      <div class="text-sm text-gray-600">مقاسات: ${sizes || '-'}</div>
      <div class="mt-1 font-extrabold">${currencyIQD(p.price)} <span class="text-gray-500 text-sm">دينار</span></div>
      ${p.inStock ? '' : '<div class="text-xs text-red-600 mt-1">غير متوفر حالياً</div>'}
    </div>
  </a>`;
}

function collectAllSizes(items) {
  const set = new Set();
  items.forEach(p => (p.sizes || []).forEach(s => set.add(s)));
  return Array.from(set).sort();
}

function renderSizesFilter(allSizes) {
  const el = document.getElementById('sizesFilter');
  if (!el) return;
  el.innerHTML = '';
  allSizes.forEach(s => {
    const id = `size-${s}`;
    el.insertAdjacentHTML('beforeend', `
      <label class="inline-flex items-center gap-1 text-sm">
        <input type="checkbox" value="${s}" id="${id}" class="accent-black">
        <span>${s}</span>
      </label>
    `);
  });
  el.addEventListener('change', applyFilters);
}

function renderProducts(items) {
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  if (!grid || !empty) return;

  if (!items.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  grid.innerHTML = items.map(productCard).join('');
}

function getActiveSizes() {
  const el = document.getElementById('sizesFilter');
  if (!el) return [];
  return Array.from(el.querySelectorAll('input[type="checkbox"]:checked')).map(i => i.value);
}

function applyFilters() {
  const q = (document.getElementById('searchInput')?.value || '').trim().toLowerCase();
  const min = parseInt(document.getElementById('minPrice')?.value || '0', 10);
  const maxRaw = document.getElementById('maxPrice')?.value;
  const max = maxRaw ? parseInt(maxRaw, 10) : Number.MAX_SAFE_INTEGER;
  const sizes = getActiveSizes();

  const out = productsCache.filter(p => {
    const text = `${p.name} ${p.brand || ''}`.toLowerCase();
    const okQ = !q || text.includes(q);
    const okPrice = (p.price >= min) && (p.price <= max);
    const okSize = !sizes.length || (p.sizes || []).some(s => sizes.includes(String(s)));
    return okQ && okPrice && okSize;
  });

  renderProducts(out);
}

async function loadProducts() {
  try {
    const res = await fetch('/data/products.json', { cache: 'no-store' });
    const data = await res.json();
    productsCache = data.items || [];
    renderProducts(productsCache);
    renderSizesFilter(collectAllSizes(productsCache));
  } catch (e) {
    console.error('Failed to load products.json', e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  ['searchInput','minPrice','maxPrice'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', applyFilters);
  });
});
