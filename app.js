const $ = (selector) => document.querySelector(selector);
const toast = (message) => { const el = $('#toast'); if (!el) return; el.textContent = message; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 3000); };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadProducts() {
  const grid = $('#product-grid'); if (!grid) return;
  try {
    const response = await fetch('/api/products'); const data = await response.json();
    if (!response.ok || !data.success) throw new Error('โหลดสินค้าไม่สำเร็จ');
    grid.innerHTML = data.products.map((product, index) => `<article class="product-card ${index === 1 ? 'featured' : ''}"><div class="product-top"><span class="product-label">${escapeHtml(product.tag || (index ? 'BEST VALUE' : 'POPULAR'))}</span><span class="product-symbol">${index ? '✧' : '✦'}</span></div><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.description)}</p><div class="price"><strong>฿${Number(product.price).toLocaleString('th-TH')}</strong><small>/ package</small></div><ul>${(product.features || []).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul><a class="btn ${index === 1 ? 'btn-primary' : 'btn-outline'} product-cta" href="/register">สมัครเพื่อใช้งาน</a></article>`).join('');
  } catch (error) { toast(error.message); }
}
async function loadUser() {
  try {
    const response = await fetch('/api/auth/me'); const data = await response.json();
    if (data.authenticated && data.user) {
      $('#guest-actions')?.classList.add('hidden'); $('#user-actions')?.classList.remove('hidden');
      $('#nav-username').textContent = data.user.username;
      $('#hero-register')?.classList.add('hidden');
      $('#bottom-title').textContent = `ยินดีต้อนรับ ${data.user.username}`;
      $('#bottom-description').textContent = 'คุณเข้าสู่ระบบแล้ว สามารถเลือกดูแพ็กเกจด้านบนได้เลย';
      const action = $('#bottom-action'); action.textContent = 'เลือกดูสินค้า →'; action.href = '#products';
      document.querySelectorAll('.product-cta').forEach(link => { link.textContent = 'ดูรายละเอียดแพ็กเกจ'; link.href = '#products'; });
    }
  } catch (_) { /* Catalog remains visible even if auth status is temporarily unavailable. */ }
}
$('#logout-button')?.addEventListener('click', async () => {
  try { await fetch('/api/auth/logout', { method: 'POST' }); location.href = '/'; }
  catch (_) { toast('ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง'); }
});
$('#year') && ($('#year').textContent = new Date().getFullYear());
loadProducts(); loadUser();
