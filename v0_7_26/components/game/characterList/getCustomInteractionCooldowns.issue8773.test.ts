/**
 * Regression test for issue #8773: the relationship tab shows "Imbue
 * Potential" (Fei Na Li's hidden potential service) before it is unlocked.
 *
 * The journal tooltip at `ReputationComponent.tsx` listed every custom
 * interaction with a `cooldown` in the "Available interactions" block,
 * ignoring the interaction's `condition`. The dialog at
 * `addCustomInteraction.tsx` already respected `condition`, so the bug was
 * journal-specific: at the Friends tier, Fei Na Li's "Imbue Potential"
 * (gated by `Fei_Na_Li_relationshipIndex >= 2`) was leaking into the
 * tooltip despite being locked out of the dialog.
 *
 * The fix is a tiny shared helper that applies the same gating the dialog
 * uses (cooldown AND condition), so both surfaces agree. This test drives
 * that helper against the real Fei Na Li definition and asserts the
 * interaction is filtered out at the Friends tier and present at Close
 * Friends.
 */

import { describe, expect, it } from 'vitest';

import {
  getCustomInteractionCooldowns,
} from './getCustomInteractionCooldowns';
import { feiNaLi } from '../../../data/characters/feiNaLi/feiNaLi';

const IMBUE_POTENTIAL = 'Imbue Potential';
const STUDY_A_GARMENT = 'Study a Garment';

const flagsFor = (relationshipIndex: number): Record<string, number> => ({
  Fei_Na_Li_relationshipIndex: relationshipIndex,
});

describe('getCustomInteractionCooldowns, Fei Na Li Imbue Potential gating (#8773)', () => {
  it('does NOT surface Imbue Potential at the Friends tier (relationshipIndex 1)', () => {
    const def = feiNaLi.definitions[0];
    const entries = getCustomInteractionCooldowns(
      def.customInteractions,
      {},
      flagsFor(1),
    );

    const names = entries.map((e) => e.name);
    // Study a Garment is the other always-on interaction; its presence proves
    // the helper ran the loop and produced results rather than no-oping.
    expect(names).toContain(STUDY_A_GARMENT);
    expect(names).not.toContain(IMBUE_POTENTIAL);
  });

  it('does NOT surface Imbue Potential at the Acquaintance tier (relationshipIndex 0)', () => {
    const def = feiNaLi.definitions[0];
    const entries = getCustomInteractionCooldowns(
      def.customInteractions,
      {},
      flagsFor(0),
    );

    expect(entries.map((e) => e.name)).not.toContain(IMBUE_POTENTIAL);
  });

  it('DOES surface Imbue Potential at the Close Friends tier (relationshipIndex 2)', () => {
    const def = feiNaLi.definitions[0];
    const entries = getCustomInteractionCooldowns(
      def.customInteractions,
      {},
      flagsFor(2),
    );

    const names = entries.map((e) => e.name);
    expect(names).toContain(STUDY_A_GARMENT);
    expect(names).toContain(IMBUE_POTENTIAL);
  });

  it('propagates the per-character cooldown value through to the entry', () => {
    const def = feiNaLi.definitions[0];
    const entries = getCustomInteractionCooldowns(
      def.customInteractions,
      { [STUDY_A_GARMENT]: 3 },
      flagsFor(2),
    );

    const study = entries.find((e) => e.name === STUDY_A_GARMENT);
    expect(study?.cooldown).toBe(3);
  });

  it('returns an empty list when there are no custom interactions', () => {
    const entries = getCustomInteractionCooldowns(undefined, {}, flagsFor(1));
    expect(entries).toEqual([]);
  });
});