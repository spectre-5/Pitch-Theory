/* Preview only: a strip above the lesson to compare looks. Once one is chosen, delete this file, css/looks.css and the unused art styles. */
const LOOKS = [['contours', 'Contours'], ['zones', 'Zones'], ['stands', 'The stands'], ['net', 'The net']], KEY = 'pt-look';
export function looks(lx, art) {
  if (!document.getElementById('looksCss')) document.head.insertAdjacentHTML('beforeend', '<link id="looksCss" rel="stylesheet" href="/css/looks.css">');
  const asked = new URLSearchParams(location.search).get('look'), ok = k => LOOKS.some(l => l[0] === k); let now = 'contours';
  try { now = localStorage.getItem(KEY) || now; } catch { /* private window */ }
  if (ok(asked)) now = asked; if (!ok(now)) now = 'contours';
  const bar = document.createElement('div'); bar.className = 'lk'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Compare looks');
  bar.innerHTML = '<span>Compare looks</span>' + LOOKS.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
  const set = k => { lx.dataset.look = k; for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === k); try { localStorage.setItem(KEY, k); } catch { /* private window */ } art.style(k); };
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.k); });
  lx.querySelector('.lx-wrap').before(bar); set(now); document.getElementById('looksCss').addEventListener('load', () => art.style(lx.dataset.look));
}
