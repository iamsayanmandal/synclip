import '../styles/Toast.css';

let toastTimeout = null;

export function toast(msg, isError = false) {
  const el = document.getElementById('sc-toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { el.classList.remove('show'); }, 2800);
}

export function Toast() {
  return <div id="sc-toast" className="toast" />;
}
