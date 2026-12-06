const $ = (selector) => document.querySelector(selector);
const formMessage = $('#form-message');
$('#year') && ($('#year').textContent = new Date().getFullYear());
function showMessage(message, isError = true) {
  if (!formMessage) return;
  formMessage.textContent = message;
  formMessage.className = `form-message ${isError ? 'error' : 'success'}`;
}
async function submitAuth(form, endpoint) {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; button.classList.add('loading');
  showMessage('กำลังตรวจสอบข้อมูล...', false);
  const body = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่');
    showMessage(data.message || 'สำเร็จ', false);
    location.href = '/';
  } catch (error) { showMessage(error.message); }
  finally { button.disabled = false; button.classList.remove('loading'); }
}
$('#login-form')?.addEventListener('submit', (event) => { event.preventDefault(); submitAuth(event.currentTarget, '/api/auth/login'); });
$('#register-form')?.addEventListener('submit', (event) => { event.preventDefault(); submitAuth(event.currentTarget, '/api/auth/register'); });
