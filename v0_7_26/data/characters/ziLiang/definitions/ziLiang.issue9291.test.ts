/**
 * Regression test for issue #9291: "Zi Liang using QC artefact at CF early, mid, late".
 * Verifies his CF definitions wield coreFormation-realm artefacts, not qiCondensation.
 */

import { describe, it, expect } from 'vitest';
import { ziLiang4EarlyDef } from './ziLiang4EarlyDef';
import { ziLiang4MidDef } from './ziLiang4MidDef';
import { ziLiang4LateDef } from './ziLiang4LateDef';
import { itemMap } from '../../../items/items';
import { realms } from '../../../../types/realm';

const realmIndex: Record<string, number> = Object.fromEntries(realms.map((r, i) => [r, i]));

const cfDefs = [
  { def: ziLiang4EarlyDef, label: 'Early' },
  { def: ziLiang4MidDef, label: 'Mid' },
  { def: ziLiang4LateDef, label: 'Late' },
];

describe("Zi Liang's Core Formation artefacts match his realm (#9291)", () => {
  it('every artefact he carries is at his realm or later', () => {
    for (const { def, label } of cfDefs) {
      const characterRealm = def.realm;
      const characterRealmIndex = realmIndex[characterRealm];

      for (const statsEntry of def.stats) {
        for (const artefact of statsEntry.stats.artefacts ?? []) {
          if (!artefact?.name) continue;
          const item = itemMap[artefact.name] as { realm?: string } | undefined;
          expect(
            item,
            `Artefact "${artefact.name}" on ziLiang4${label}Def must resolve to a known item in itemMap.`,
          ).toBeDefined();
          const artefactRealm = item!.realm ?? characterRealm;
          const artefactRealmIndex = realmIndex[artefactRealm] ?? characterRealmIndex;
          expect(
            artefactRealmIndex,
            `Artefact "${artefact.name}" (realm "${artefactRealm}") is below ziLiang4${label}Def's realm (${characterRealm}); Zi Liang is at coreFormation and should not be wielding a lower-realm artefact.`,
          ).toBeGreaterThanOrEqual(characterRealmIndex);
        }
      }
    }
  });
});
