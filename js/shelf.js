/* My tactics: the tactics you build, kept in this browser (localStorage) so you can come back to them, with no sign-up.
   Each entry is { id, name, code, ph, fin, rec, mix, at }: code is the share code (tactics.js encode), ph the phase you
   were on, fin the code it had when you last pressed Finish, rec its record then. The board's drawings live in the
   whiteboard's own store under the entry's id. */
import { esc } from './util.js';

const KEY = 'pitchtheory.shelf', MAX_NAME = 40;
const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(e => e && e.id && e.code) : []; } catch (_) { return []; } };
let list = read(), full = false;
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); full = false; } catch (_) { full = true; } };
/* another tab saved or deleted something: pick it up so this one does not write over it */
addEventListener('storage', e => { if (e.key === KEY) { list = read(); shelf.onOutside && shelf.onOutside(); } });

export const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
const ago = t => {
  const d = Math.floor((Date.now() - t) / 864e5), day = new Date(t).toDateString() === new Date().toDateString();
  if (day) return 'today'; if (d < 2) return 'yesterday'; if (d < 7) return `${d} days ago`;
  return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
};

export const shelf = {
  onOutside: null,
  get full() { return full; },
  all: () => list.slice().sort((a, b) => b.at - a.at),
  get: id => list.find(e => e.id === id) || null,
  add(e) { const n = { ...e, id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: e.at || Date.now(), name: cleanName(e.name) || 'My tactics' }; list.push(n); write(); return n; },
  update(id, patch) { const e = this.get(id); if (!e) return null; Object.assign(e, patch); if ('name' in patch) e.name = cleanName(patch.name) || e.name; write(); return e; },
  remove(id) { const i = list.findIndex(e => e.id === id); if (i < 0) return null; const [e] = list.splice(i, 1); write(); return e; },
  restore(e) { if (!this.get(e.id)) { list.push(e); write(); } },
  /* a name nobody has used yet: "My 4-3-3", then "My 4-3-3 (2)" */
  fresh(base) { const names = new Set(list.map(e => e.name)); if (!names.has(base)) return base; let n = 2; while (names.has(`${base} (${n})`)) n++; return `${base} (${n})`; }
};

/* one card on the shelf: a chalk sketch of the shape, the name, the formation and the last record */
export function cardHTML(e, { cur, form, thumb, editing }) {
  const r = e.rec && e.fin === e.code ? `W${e.rec.w} D${e.rec.d} L${e.rec.l}` : e.rec ? 'changed since its last match' : 'not played yet';
  const name = editing
    ? `<input class="tc-in" data-ren-in="${e.id}" value="${esc(e.name)}" maxlength="${MAX_NAME}" aria-label="New name for ${esc(e.name)}" enterkeyhint="done" autocomplete="off">`
    : `<span class="tc-n">${esc(e.name)}</span>`;
  return `<li class="tcard${cur ? ' cur' : ''}"${cur ? ' aria-current="true"' : ''}>
    <button class="tc-open" data-open="${e.id}" aria-label="Open ${esc(e.name)}"${editing ? ' tabindex="-1"' : ''}><svg viewBox="-3 -3 111 74" aria-hidden="true">${thumb}</svg></button>
    <div class="tc-tx">${name}<span class="tc-m">${esc(form)} · ${esc(r)}</span><span class="tc-m">${cur ? 'On the board' : `Edited ${ago(e.at)}`}</span></div>
    <div class="tc-acts">${editing ? `<button class="linkbtn" data-ren-ok="${e.id}">Save name</button>` : `<button class="linkbtn" data-ren="${e.id}" aria-label="Rename ${esc(e.name)}">Rename</button><button class="linkbtn" data-del="${e.id}" aria-label="Delete ${esc(e.name)}">Delete</button>`}</div>
  </li>`;
}
