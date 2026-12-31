import { describe, it, expect } from 'vitest';
import { getTrophyPlayerRealm } from '../util/getTrophyPlayerRealm';
import { realms } from '../types/realm';
import type { PlayerEntity } from '../types/entity';
import type { Realm } from '../types/realm';

// Minimal PlayerEntity stub. Only fields used by the pavilion realm math matter.
const makePlayer = (
  realm: Realm,
  overrides: { realmOverride?: Realm; contentRealmOverride?: Realm } = {},
): PlayerEntity =>
  ({
    realm,
    realmOverride: overrides.realmOverride,
    contentRealmOverride: overrides.contentRealmOverride,
  }) as unknown as PlayerEntity;

/**
 * Mirror the playerRealmIndex computation that ManualPavilionScreen.tsx
 * MUST perform after the fix. ManualPavilionScreen.tsx:395 used to be:
 *
 *   const playerRealmIndex = Math.max(1, realms.indexOf(player.realmOverride ?? player.realm));
 *
 * which silently dropped contentRealmOverride. The canonical pattern used by
 * RecipeLibraryScreen, HerbGardenScreen, MarketScreen, etc. (and codified in
 * getTrophyPlayerRealm) takes the higher of realmOverride and
 * contentRealmOverride and uses it as the effective realm.
 */
const computePavilionPlayerRealmIndex = (player: PlayerEntity): number =>
  Math.max(1, realms.indexOf(getTrophyPlayerRealm(player)));

// Regression test for issue #7329: the Manual Pavilion header does not update
// when the player realmbreaks. The screen only considered realmOverride and
// ignored contentRealmOverride, so a player with a higher
// contentRealmOverride (acquired via event) could not see manuals above their
// raw realm tier.
describe('ManualPavilionScreen playerRealmIndex, issue #7329', () => {
  it('respects contentRealmOverride that is higher than player.realm', () => {
    // Player is at Pillar Creation in their cultivation, but earned
    // Life Flourishing access via an event (contentRealmOverride). The pavilion
    // must show Life Flourishing manuals.
    const player = makePlayer('pillarCreation', {
      contentRealmOverride: 'lifeFlourishing',
    });
    expect(computePavilionPlayerRealmIndex(player)).toBe(
      realms.indexOf('lifeFlourishing'),
    );
  });

  it('falls back to player.realm when no overrides are set', () => {
    const player = makePlayer('pillarCreation');
    expect(computePavilionPlayerRealmIndex(player)).toBe(
      realms.indexOf('pillarCreation'),
    );
  });

  it('lets realmOverride win when it is higher than player.realm', () => {
    const player = makePlayer('bodyForging', { realmOverride: 'coreFormation' });
    expect(computePavilionPlayerRealmIndex(player)).toBe(
      realms.indexOf('coreFormation'),
    );
  });

  it('lets contentRealmOverride win over realmOverride when it is higher', () => {
    const player = makePlayer('bodyForging', {
      realmOverride: 'coreFormation',
      contentRealmOverride: 'lifeFlourishing',
    });
    expect(computePavilionPlayerRealmIndex(player)).toBe(
      realms.indexOf('lifeFlourishing'),
    );
  });

  it('keeps the effective realm when contentRealmOverride is lower than player.realm', () => {
    // Defensive: contentRealmOverride is monotonic-up but never let a stale
    // override reduce accessible content.
    const player = makePlayer('coreFormation', {
      contentRealmOverride: 'meridianOpening',
    });
    expect(computePavilionPlayerRealmIndex(player)).toBe(
      realms.indexOf('coreFormation'),
    );
  });

  it('floors the effective realm index at 1 (Body Forging) for a mundane player', () => {
    // Matches the existing Math.max(1, …) behaviour used by RecipeLibraryScreen
    // and the original ManualPavilionScreen so mundane players still see Body
    // Forging manuals.
    const player = makePlayer('mundane');
    expect(computePavilionPlayerRealmIndex(player)).toBe(1);
  });
});