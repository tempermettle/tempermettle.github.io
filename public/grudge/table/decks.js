import { CARDS, KINDS, SETS } from './cards.js';
// A sensible deck for any two schools: two of everything they teach, and a circle of each kind from both.
export function starter(a, b, set = 'A') {
  const from = (t) => Object.keys(CARDS).filter((n) => CARDS[n].t === t && [a, b].includes(CARDS[n].school));
  const two = (l) => l.flatMap((n) => [n, n]);
  return {
    home: [a, b],
    spells: [...KINDS.flatMap((k) => Array(4).fill(k + ' Circle')), 'Spit', 'Clapped Erasers', 'Evil Eye', 'Everything I Never Said', ...two(from('hex')), ...two(from('charm')), ...two(from('ward'))],
    familiars: [...from('familiar'), ...SETS[set]],
  };
}
export const STARTERS = [
  { id: 's1', name: 'Slow burn', deck: starter('Kindling', 'Oathbinding', 'A') },
  { id: 's2', name: 'Small print', deck: starter('Alchemy', 'Leeching', 'B') },
];
