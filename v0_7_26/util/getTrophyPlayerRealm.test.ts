import { describe, it, expect } from 'vitest';
import { getTrophyPlayerRealm } from './getTrophyPlayerRealm';
import { groupItemsGrid } from './groupItems';
import { items } from '../data/items/items';
import { getFullItem } from './getFullItem';
import { realms } from '../types/realm';
import type { PlayerEntity } from '../types/entity';
import type { Realm } from '../types/realm';

// Minimal PlayerEntity stub. Only fields used by getTrophyPlayerRealm matter.
const makePlayer = (
  realm: Realm,
  overrides: { realmOverride?: Realm; contentRealmOverride?: Realm } = {},
): PlayerEntity =>
  ({
    realm,
    realmOverride: overrides.realmOverride,
    contentRealmOverride: overrides.contentRealmOverride,
  }) as unknown as PlayerEntity;

describe('getTrophyPlayerRealm', () => {
  it('returns player.realm when no overrides are set', () => {
    expect(getTrophyPlayerRealm(makePlayer('bodyForging'))).toBe('bodyForging');
  });

  it('returns realmOverride when it is set and contentRealmOverride is absent', () => {
    expect(
      getTrophyPlayerRealm(makePlayer('mundane', { realmOverride: 'meridianOpening' })),
    ).toBe('meridianOpening');
  });

  // Regression test for issue #7221: a mundane player with a Meridian Opening
  // reputation (contentRealmOverride = meridianOpening) should be able to see
  // MO-tier trophies in the Trophy Cabinet. Previously TrophyDialog used
  // player.realm directly, so a mundane player saw an empty cabinet even
  // after earning MO-tier trophies via reputation.
  it('returns contentRealmOverride when it is higher than the base realm', () => {
    const player = makePlayer('mundane', { contentRealmOverride: 'meridianOpening' });
    expect(getTrophyPlayerRealm(player)).toBe('meridianOpening');
  });

  it('keeps the base realm when contentRealmOverride is lower than the base realm', () => {
    // contentRealmOverride is monotonic-up only, but defensive: never let an
    // override reduce the player's accessible realm.
    const player = makePlayer('coreFormation', {
      contentRealmOverride: 'meridianOpening',
    });
    expect(getTrophyPlayerRealm(player)).toBe('coreFormation');
  });

  it('lets contentRealmOverride win over realmOverride when it is higher', () => {
    const player = makePlayer('bodyForging', {
      realmOverride: 'bodyForging',
      contentRealmOverride: 'meridianOpening',
    });
    expect(getTrophyPlayerRealm(player)).toBe('meridianOpening');
  });

  it('lets realmOverride win over contentRealmOverride when it is higher', () => {
    const player = makePlayer('mundane', {
      realmOverride: 'coreFormation',
      contentRealmOverride: 'meridianOpening',
    });
    expect(getTrophyPlayerRealm(player)).toBe('coreFormation');
  });
});

// Integration test reproducing the exact TrophyDialog filtering flow.
// This is the bug captured by issue #7221.
describe('TrophyDialog filter, issue #7221', () => {
  // Mirrors the filter expression from TrophyDialog.tsx so the test fails
  // for the same reason the dialog was broken.
  const filterTrophies = (playerRealm: Realm) => {
    const playerRealmIndex = realms.indexOf(playerRealm);
    return items
      .map(getFullItem)
      .filter(
        (e) =>
          e.kind === 'trophy' && e.realm !== 'any' && realms.indexOf(e.realm) <= playerRealmIndex,
      );
  };

  it('old filter (player.realm only) hides MO trophies from a mundane player', () => {
    // Document the bug: a mundane player with no overrides sees zero trophies.
    const trophies = filterTrophies('mundane');
    expect(trophies).toHaveLength(0);
  });

  it('fixed filter (effective realm) shows MO trophies to a mundane player with MO override', () => {
    const player = makePlayer('mundane', { contentRealmOverride: 'meridianOpening' });
    const effectiveRealm = getTrophyPlayerRealm(player);
    const trophies = filterTrophies(effectiveRealm);
    // MO trophies exist in the data set: confirm at least one shows up.
    const moTrophies = trophies.filter((e) => e.realm === 'meridianOpening');
    expect(moTrophies.length).toBeGreaterThan(0);
  });

  it('fixed filter groups MO trophies under the MO group, not the mundane group', () => {
    const player = makePlayer('mundane', { contentRealmOverride: 'meridianOpening' });
    const effectiveRealm = getTrophyPlayerRealm(player);
    const trophies = filterTrophies(effectiveRealm);
    const grouped = groupItemsGrid(trophies, 9, effectiveRealm, 'trophy');
    const realmGroups = grouped.groups.map((g) => g.realm);
    // The effective realm is 'meridianOpening' so MO group should be present.
    expect(realmGroups).toContain('meridianOpening');
  });
});