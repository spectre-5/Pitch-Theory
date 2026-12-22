/* Starting positions, goalkeeper first. Your team attacks to the right. m() turns a shape round for the side attacking left. */
const P = s => s.trim().split(/\s+/).map(t => t.split(',').map(Number));
const L4 = 'GK LB CB CB RB 6 8 8 W 9 W'.split(' '), L442 = 'GK LB CB CB RB W M M W 9 9'.split(' '), L5 = 'GK WB CB CB CB WB M M M 9 9'.split(' '), L10 = Array(11).fill('');
const m = p => p.map(([x, y]) => [105 - x, 68 - y]);
const S = {
  /* your team with the ball */
  build: [P('6,34 24,8 17,24 17,44 24,60 30,34 42,22 42,46 56,6 62,34 56,62'), L4],
  mid: [P('14,34 44,10 36,25 36,43 44,58 48,34 60,22 60,46 68,5 74,34 68,63'), L4],
  attack: [P('22,34 62,12 50,26 50,42 62,56 60,34 74,22 74,46 79,5 88,34 79,63'), L4],
  /* your team without it, defending the left-hand goal */
  block: [P('6,34 27,16 26,28 26,40 27,52 38,15 39,28 39,40 38,53 50,29 50,39'), L442],
  low: [P('3,34 14,20 13,29 13,39 14,48 24,18 25,29 25,39 24,50 38,30 38,38'), L442],
  five: [P('3,34 15,12 13,23 12,34 13,45 15,56 26,24 27,34 26,44 40,29 40,39'), L5],
  press: [P('22,34 50,12 46,27 46,41 50,56 60,18 60,30 60,42 62,54 78,28 78,40'), L442]
};
/* the opponent, defending the right-hand goal */
const O = {
  oPress2: P('88,34 66,14 68,27 68,41 66,54 46,12 45,28 45,40 46,56 27,28 27,40'),
  oPress3: P('88,34 66,14 68,27 68,41 66,54 44,22 42,34 44,46 28,16 25,34 28,52'),
  oMid: P('98,34 79,16 80,28 80,40 79,52 67,15 66,28 66,40 67,53 54,29 54,39'),
  oLow: P('102,34 91,20 92,29 92,39 91,48 81,17 80,28 80,40 81,51 67,30 67,38'),
  oHigh: P('86,34 64,14 63,27 63,41 64,54 53,14 52,28 52,40 53,54 42,29 42,39'),
  oFive: P('102,34 89,10 92,22 93,34 92,46 89,58 80,24 79,34 80,44 66,29 66,39')
};
export const SHAPES = {};
for (const k in S) { SHAPES[k] = { p: S[k][0], l: S[k][1] }; SHAPES['o_' + k] = { p: m(S[k][0]), l: L10 }; }
for (const k in O) SHAPES[k] = { p: O[k], l: L10 };
