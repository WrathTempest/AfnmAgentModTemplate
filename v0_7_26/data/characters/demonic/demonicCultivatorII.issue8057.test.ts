import { describe, expect, it } from 'vitest';
import { demonicCultivatorsIILate } from './demonicCultivatorIILate';
import { formationParts } from '../../items/combatConsumables/formationParts/formationParts';
import { realms } from '../../../types/realm';

// Reproduction for issue #8057: the Meridian Opening Demonic Initiate
// (demonicCultivatorIILate) was dropping a Core Formation formation part
// (formationBead, realm: 'coreFormation'). The reporter saw the formation
// bead land as loot from a Meridian Opening enemy, where it can fire off
// several times per round and hit for ~40K at the player's level. That item
// is far too strong to be a Meridian Opening drop.
//
// Realm ordering follows src/types/realm.ts. Anything equal to or before
// 'meridianOpening' is acceptable; anything strictly after is not.
const realmIndex: Record<string, number> = Object.fromEntries(realms.map((r, i) => [r, i]));
const meridianOpeningIndex = realmIndex['meridianOpening'];

const formationPartNames = new Set(formationParts.map((p) => p.name));

describe('Demonic Initiate (Meridian Opening Late) drop tables are realm-appropriate (#8057)', () => {
  it('drops only formation parts at or below its own realm', () => {
    for (const character of demonicCultivatorsIILate) {
      for (const definition of character.definitions) {
        if (definition.kind !== 'enemy') continue;
        for (const statsEntry of definition.stats) {
          for (const drop of statsEntry.stats.drops ?? []) {
            if (!formationPartNames.has(drop.item.name)) continue;
            const dropRealm = (drop.item as { realm?: string }).realm ?? 'any';
            const dropIndex = realmIndex[dropRealm] ?? meridianOpeningIndex;
            expect(
              dropIndex <= meridianOpeningIndex,
              `Demonic Initiate "${character.name}" drops formation part "${drop.item.name}" from realm "${dropRealm}" while the enemy itself is meridianOpening`,
            ).toBe(true);
          }
        }
      }
    }
  });

});
