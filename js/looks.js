/* Preview only: a strip above the lesson to compare artworks. Once one is chosen, delete this file, css/looks.css and the unused artworks. */
const LOOKS = [['stands', 'The stands'], ['mosaic', 'The mosaic'], ['plan', 'The blueprint'], ['streets', 'The old ground'], ['park', 'Sunday league']], KEY = 'pt-look';
export function looks(lx, art) {
  if (!document.getElementById('looksCss')) document.head.insertAdjacentHTML('beforeend', '<link id="looksCss" rel="stylesheet" href="/css/looks.css">');
  const asked = new URLSearchParams(location.search).get('look'), ok = k => LOOKS.some(l => l[0] === k); let now = 'stands';
  try { now = localStorage.getItem(KEY) || now; } catch { /* private window */ }
  if (ok(asked)) now = asked; if (!ok(now)) now = 'stands';
  const bar = document.createElement('div'); bar.className = 'lk'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Compare artwork');
  bar.innerHTML = '<span>Compare artwork</span>' + LOOKS.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
  const set = k => { lx.dataset.look = k; for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === k); try { localStorage.setItem(KEY, k); } catch { /* private window */ } art.style(k); const b = bar.querySelector('[aria-pressed=true]'); bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2; };
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.k); });
  lx.querySelector('.lx-wrap').before(bar); set(now); document.getElementById('looksCss').addEventListener('load', () => set(lx.dataset.look));
}
