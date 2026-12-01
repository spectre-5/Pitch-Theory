import { lum } from './util.js';

export const NAMES = { sheet: 'Teamsheet', build: 'Build-up', attack: 'Attack', press: 'High press', block: 'Defensive block', setp: 'Set piece', real: 'Real move' };
export const PH_ORDER = ['sheet', 'build', 'attack', 'press', 'block', 'setp'];
export const KITS = { michels: ['NED', '#f36c21'], cruyff: ['BAR', '#a50044'], sacchi: ['MIL', '#b5121b'], ferguson: ['MUN', '#da291c'], wenger: ['ARS', '#e30613'], zagallo: ['BRA', '#f9dd16'], menotti: ['ARG', '#75aadb'], bilardo: ['ARG', '#75aadb'], heynckes: ['FCB', '#dc052d'], 'van-gaal': ['AJX', '#d2122e'], wiegman: ['ENG', '#f4f4f4'], hayes: ['CHE', '#034694'], guardiola: ['MCI', '#6cabdd'], arteta: ['ARS', '#e30613'], 'luis-enrique': ['PSG', '#16397a'], flick: ['BAR', '#a50044'], alonso: ['B04', '#e32221'], maresca: ['CHE', '#034694'], slot: ['LIV', '#c8102e'], iraola: ['BOU', '#b50e12'], klopp: ['LIV', '#c8102e'], ancelotti: ['RMA', '#f4f4f4'], simeone: ['ATM', '#cb3524'], mourinho: ['RMA', '#f4f4f4'], inzaghi: ['INT', '#0068a8'], gasperini: ['ATA', '#1e71b8'], conte: ['CHE', '#034694'], tuchel: ['CHE', '#034694'], 'de-zerbi': ['BHA', '#0057b8'], emery: ['AVL', '#670e36'], nagelsmann: ['GER', '#f4f4f4'], kompany: ['FCB', '#dc052d'], amorim: ['SCP', '#e8f3ec'], glasner: ['CRY', '#1b458f'], postecoglou: ['TOT', '#f4f4f4'], pochettino: ['TOT', '#f4f4f4'] };
export const REALKIT = { guardiola: ['BAR', '#a50044'], 'luis-enrique': ['BAR', '#a50044'], klopp: ['LIV', '#c8102e'], simeone: ['ATM', '#cb3524'], alonso: ['B04', '#e32221'], flick: ['GER', '#f4f4f4'], ancelotti: ['RMA', '#f4f4f4'], mourinho: ['RMA', '#f4f4f4'], emery: ['SEV', '#f4f4f4'], nagelsmann: ['GER', '#f4f4f4'], tuchel: ['BVB', '#fde100'], pochettino: ['TOT', '#f4f4f4'], gasperini: ['GEN', '#a3182c'] };
export function teamOf(id, real) { return kitTeam((real && REALKIT[id]) || KITS[id] || ['', '#c8102e']); }
export function kitTeam([abbr, kit]) {
  const light = lum(kit) > 0.6;
  return { abbr, kit, txt: lum(kit) > 0.5 ? '#14233a' : '#ffffff', gk: '#2b2f36', opp3: light ? '#1d2a44' : '#eef2f6', opp2: lum(kit) < 0.13 ? '#8a939e' : '#2a3240', opp2txt: '#fff' };
}
