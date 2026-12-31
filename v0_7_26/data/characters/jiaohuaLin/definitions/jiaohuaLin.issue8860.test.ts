/**
 * Regression test for issue #8860: "PC Jiaohua uses CF artefact".
 *
 * Background: the player reported that Jiaohua Lin, at the Pillar Creation
 * (V) realm, is still carrying the Core Formation (IV) Duality Sphere S in
 * combat. The Duality Sphere S is a CF-realm artefact; once Jiaohua has
 * broken through to Pillar Creation she should be wielding its upgraded
 * Pillar Creation form, Duality Sphere U (V) (dualitySphereUV).
 *
 * Realm ordering follows src/types/realm.ts. The character's own definition
 * tags her realm, and every artefact she carries must be tagged at the same
 * realm or later (her upgrade), never at a strictly earlier realm.
 */

import { describe, it, expect } from 'vitest';
import { jiaohuaLin5LateDef } from './jiaohuaLin5LateDef';
import { itemMap } from '../../../items/items';
import { realms } from '../../../../types/realm';

const realmIndex: Record<string, number> = Object.fromEntries(realms.map((r, i) => [r, i]));

describe("Jiaohua Lin's Pillar Creation artefacts match her realm (#8860)", () => {
  it('every artefact she carries is at her realm or later', () => {
    // General guard: regardless of which artefact Jiaohua ends up wielding
    // after future content edits, no artefact on her 5LateDef may be tagged
    // at a realm strictly earlier than her own (pillarCreation).
    const characterRealm = jiaohuaLin5LateDef.realm;
    const characterRealmIndex = realmIndex[characterRealm];

    for (const statsEntry of jiaohuaLin5LateDef.stats) {
      for (const artefact of statsEntry.stats.artefacts ?? []) {
        if (!artefact?.name) continue;
        const item = itemMap[artefact.name] as { realm?: string } | undefined;
        expect(
          item,
          `Artefact "${artefact.name}" on jiaohuaLin5LateDef must resolve to a known item in itemMap.`,
        ).toBeDefined();
        const artefactRealm = item!.realm ?? characterRealm;
        const artefactRealmIndex = realmIndex[artefactRealm] ?? characterRealmIndex;
        expect(
          artefactRealmIndex,
          `Artefact "${artefact.name}" (realm "${artefactRealm}") is below jiaohuaLin5LateDef's realm (${characterRealm}); she is at pillarCreation and should not be wielding a lower-realm artefact.`,
        ).toBeGreaterThanOrEqual(characterRealmIndex);
      }
    }
  });
});
