
function currencyIQD(n) {
  try {
    return new Intl.NumberFormat('ar-IQ').format(n);
  } catch {
    return n;
  }
}

function getQueryId() {
  const url = new URL(window.location.href);
  return url.searchParams.get('id');
}

function renderProduct(p) {
  if (!p) return;
  const mainImg = document.getElementById('mainImg');
  const thumbs = document.getElementById('thumbs');
  const pName = document.getElementById('pName');
  const pBrand = document.getElementById('pBrand');
  const pPrice = document.getElementById('pPrice');
  const pSizes = document.getElementById('pSizes');
  const pColors = document.getElementById('pColors');
  const pDesc = document.getElementById('pDesc');
  const waBtn = document.getElementById('waBtn');

  const imgs = p.images || [];
  if (imgs.length) {
    mainImg.src = imgs[0];
    thumbs.innerHTML = imgs.map(src => `<img src="${src}" class="w-16 h-16 rounded-md object-cover cursor-pointer border" data-src="${src}">`).join('');
    thumbs.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.dataset && t.dataset.src) mainImg.src = t.dataset.src;
    });
  }

  pName.textContent = p.name;
  pBrand.textContent = p.brand || '';
  pPrice.textContent = currencyIQD(p.price);
  pDesc.textContent = p.description || '';

  pSizes.innerHTML = (p.sizes || []).map(s => `<span class="inline-block bg-white border rounded-md px-2 py-1 text-sm">${s}</span>`).join(' ');
  pColors.innerHTML = (p.colors || []).map(c => `<span class="inline-block bg-white border rounded-md px-2 py-1 text-sm">${c}</span>`).join(' ');

  // WhatsApp order link
  const storeWA = (window.__STORE__ && window.__STORE__.whatsapp) ? window.__STORE__.whatsapp : '';
  const wa = p.whatsapp || storeWA || '';
  if (wa) {
    const msg = encodeURIComponent(`مرحبا، أريد هذا المنتج: ${p.name} (ID: ${p.id}). المقاس المطلوب: ____ .`);
    waBtn.href = `https://wa.me/${wa.replace('+','')}?text=${msg}`;
  } else {
    waBtn.remove();
  }
}

async function loadProduct() {
  const id = getQueryId();
  if (!id) return;
  try {
    const res = await fetch('/data/products.json', { cache: 'no-store' });
    const data = await res.json();
    const p = (data.items || []).find(x => String(x.id) === String(id));
    renderProduct(p);
  } catch (e) {
    console.error('Failed to load product', e);
  }
}

document.addEventListener('DOMContentLoaded', loadProduct);
