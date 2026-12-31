import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerEntity } from '../../../types/entity';
import type { BreakthroughState } from '../../../types/breakthrough';

vi.mock('../../../util/getFullItem', () => ({ getFullItem: vi.fn() }));

import { getFullItem } from '../../../util/getFullItem';
import { getQiCondenseMultiplier } from '../../../util/getQiCondenseMultiplier';
import { enchantmentMap } from '../../enchantment/enchantments';
import { efficientProductionEnchantments } from './efficientProduction';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

const mockGetFullItem = vi.mocked(getFullItem);

const makePlayer = (overrides: Partial<PlayerEntity> = {}): PlayerEntity =>
  ({
    realm: 'pillarCreation',
    realmProgress: 'Early',
    physicalStats: { eyes: 10, meridians: 10, dantian: 10, muscles: 10, digestion: 10, flesh: 10 },
    socialStats: {
      age: 18,
      lifespan: 100,
      charisma: 10,
      battlesense: 10,
      pillsPerRound: 1,
      condenseEfficiency: 0,
    },
    mount: undefined,
    clothing: undefined,
    ...overrides,
  }) as unknown as PlayerEntity;

const makeBreakthrough = (overrides: Partial<BreakthroughState> = {}): BreakthroughState =>
  ({
    previous: {},
    ...overrides,
  }) as BreakthroughState;

const condensationArtKey = (enchantmentKind: string, rarity: string): string =>
  `condensation_art_${enchantmentKind}_${rarity}`;

beforeEach(() => {
  vi.resetAllMocks();
});

describe('Efficient Production vs Condensing (issue #10945)', () => {
  it('efficientProduction_pillarCreation_resplendent drives getQiCondenseMultiplier above the Condensing value', () => {
    const efficientProductionKey = condensationArtKey(
      `efficientProduction_pillarCreation_resplendent`,
      'resplendent',
    );
    const condensingKey = condensationArtKey('condensing_pillarCreation_resplendent', 'resplendent');

    const efficientProductionEnch = enchantmentMap[efficientProductionKey];
    const condensingEnch = enchantmentMap[condensingKey];

    expect(efficientProductionEnch).toBeDefined();
    expect(condensingEnch).toBeDefined();

    const btEp = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      enchantment: efficientProductionEnch,
    } as any);

    const multiplierEp = getQiCondenseMultiplier(makePlayer(), btEp);

    const btCo = makeBreakthrough({
      qiCondensation: { vessel: 'vessel', art: { name: 'TestArt' } },
    });
    mockGetFullItem.mockReturnValue({
      kind: 'condensation_art',
      enchantment: condensingEnch,
    } as any);

    const multiplierCo = getQiCondenseMultiplier(makePlayer(), btCo);

    expect(multiplierEp).toBeGreaterThan(multiplierCo);
  });

  it('Efficient Production gains condenseEfficiency with realm and rarity (monotonic over the full table)', () => {
    const byRealm = new Map<string, number>();
    for (const realm of realms) {
      const entries = efficientProductionEnchantments.filter((e) => e.realm === realm);
      if (entries.length === 0) continue;
      const min = Math.min(...entries.map((e) => e.condenseEfficiency ?? 0));
      byRealm.set(realm, min);
    }

    const presentRealms = [...byRealm.keys()];
    for (let i = 1; i < presentRealms.length; i++) {
      expect(byRealm.get(presentRealms[i])).toBeGreaterThanOrEqual(
        byRealm.get(presentRealms[i - 1]) ?? 0,
      );
    }

    for (const realm of presentRealms) {
      const entries = efficientProductionEnchantments
        .filter((e) => e.realm === realm)
        .map((e) => ({ rarity: e.rarity, value: e.condenseEfficiency ?? 0 }))
        .sort((a, b) => rarities.indexOf(a.rarity as never) - rarities.indexOf(b.rarity as never));
      for (let i = 1; i < entries.length; i++) {
        expect(entries[i].value).toBeGreaterThanOrEqual(entries[i - 1].value);
      }
    }
  });
});
