import { expect, it } from 'vitest';
import { celestialRod } from '../data/techniques/celestial/manual/2/celestialRod';
import { heavenPiercingRodsBuff } from '../data/techniques/celestial/manual/5/heavenPiercingRods';
import { getBuffCombatImage } from './buffCombatImage';

it('switches existing rods to Heaven-Piercing artwork only while the buff is active', () => {
  const effect = celestialRod.effects.find((entry) => entry.kind === 'buffSelf');
  if (effect?.kind !== 'buffSelf') throw new Error('Missing rod buff');
  const rod = effect.buff;
  expect(getBuffCombatImage(rod, [])).toBe(rod.combatImage);
  expect(getBuffCombatImage(rod, [heavenPiercingRodsBuff])).toBe(rod.combatImageByBuff?.image);
  expect(getBuffCombatImage(rod, [{ ...heavenPiercingRodsBuff, stacks: 0 }])).toBe(rod.combatImage);
  const waitingRod = { ...rod, internalState: { rodWaiting: 1 } };
  expect(getBuffCombatImage(waitingRod, [])).toBeUndefined();
  expect(getBuffCombatImage(waitingRod, [heavenPiercingRodsBuff])).toBeUndefined();
});
