import { beforeAll, describe, expect, it } from 'vitest';
import { registerTriggerEffectFunc } from '../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../combat/effects/triggerEffectsImpl';
import { rootReducer } from '../../store';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { itemMap } from '../../data/items/items';
import { physicalStatistics, type PhysicalStatistic } from '../../types/stat';
import type { BreakthroughState } from '../../types/breakthrough';
import type { PlayerEntity } from '../../types/entity';
import type { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import {
  getFlatHealth,
  getSparCultivation,
  getVitalityMultiplier,
  type CombatCultivation,
} from '../../util/battleLengthToTTK';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { evaluateDefensiveScaling } from '../../util/evaluateScaling';
import type { ClothingItem } from '../../types/item';
import { getChallengerPhysicalStats } from './challengerPhysicalStats';
import { buildSubmissionToEnemyEntity, createChallengerCombatEntity } from './sectSparringDisciple';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const ratios = {
  eyes: 0.4,
  muscles: 0.2,
  flesh: 0.1,
  meridians: 0.1,
  dantian: 0.1,
  digestion: 0.1,
};
const entry: ServerRosterEntry = {
  displayName: 'Seal Test',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  knownTechniques: [],
  currentStyle: null,
  equipment: { clothing: undefined, mount: undefined, talismans: [], artefacts: [] },
  physicalStatRelativeRatios: ratios,
};

function makePlayer(distribution = ratios): PlayerEntity {
  return {
    ...rootReducer(undefined, { type: '@@INIT' }).player.player,
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    physicalStats: getChallengerPhysicalStats('lifeFlourishing', 'Late', distribution),
    hp: Number.MAX_SAFE_INTEGER,
  };
}

function forging(stat: PhysicalStatistic, path?: string): BreakthroughState {
  return {
    previous: {},
    bodyForging: {
      forging: {
        count: 1,
        forgedStats: {
          eyes: stat === 'eyes',
          meridians: stat === 'meridians',
          dantian: stat === 'dantian',
          muscles: stat === 'muscles',
          digestion: stat === 'digestion',
          flesh: stat === 'flesh',
        },
      },
    },
    ...(path ? { greaterMeridianOpening: { open: true, count: 1, opened: { [stat]: path } } } : {}),
  };
}

function expectPlayerStats(breakthrough: BreakthroughState, focus?: PhysicalStatistic) {
  const distribution = focus
    ? {
        eyes: focus === 'eyes' ? 0.4 : 0.12,
        meridians: focus === 'meridians' ? 0.4 : 0.12,
        dantian: focus === 'dantian' ? 0.4 : 0.12,
        muscles: focus === 'muscles' ? 0.4 : 0.12,
        digestion: focus === 'digestion' ? 0.4 : 0.12,
        flesh: focus === 'flesh' ? 0.4 : 0.12,
      }
    : ratios;
  const player = createPlayerCombatEntity(makePlayer(distribution), breakthrough);
  const challenger = createChallengerCombatEntity(
    { ...entry, physicalStatRelativeRatios: distribution, breakthrough },
    {},
  );
  for (const stat of [
    'maxhp',
    'maxbarrier',
    'power',
    'artefactpower',
    'resistance',
    'critchance',
    'critmultiplier',
    'barrierMitigation',
    'itemEffectiveness',
    'overcrit',
    'damageBoost',
  ] as const) {
    expect(challenger.stats[stat], stat).toBeCloseTo(player.stats[stat]);
    expect(getVariablesFromEntity(challenger).get(stat), `resolved ${stat}`).toBeCloseTo(
      getVariablesFromEntity(player).get(stat) ?? 0,
    );
  }
  expect(challenger.startingBarrierPercent).toBe(player.startingBarrierPercent);
  expect(challenger.buffs).toEqual(player.buffs);
  expect(
    evaluateDefensiveScaling({ value: 1, stat: 'power' }, getVariablesFromEntity(challenger), 1),
  ).toBe(evaluateDefensiveScaling({ value: 1, stat: 'power' }, getVariablesFromEntity(player), 1));
}

describe('challenge seal forging and awakenings', () => {
  it('keeps posted seals at their submitted realm while scaling the local player for sparring', () => {
    const high = makePlayer();
    const low = { ...high, realm: 'mundane', realmProgress: 'Late' } as const;
    const cultivation = getSparCultivation(high, low);
    expect(cultivation).toEqual(getSparCultivation(low, high));
    expect(cultivation).toEqual({ realm: low.realm, realmProgress: low.realmProgress });

    const breakthrough = { previous: {} };
    const fullRealm = createPlayerCombatEntity(high, breakthrough);
    const suppressed = createPlayerCombatEntity(high, breakthrough, {}, cultivation);
    const challenger = createChallengerCombatEntity(entry, {});
    const enemy = buildSubmissionToEnemyEntity(entry);
    const npc = createEnemyCombatEntity(enemy, {}, cultivation);
    const npcReference = createEnemyCombatEntity({ ...enemy, ...cultivation }, {});
    for (const stat of ['power', 'artefactpower', 'maxhp', 'maxbarrier'] as const) {
      expect(challenger.stats[stat]).toBeCloseTo(fullRealm.stats[stat]);
      expect(npc.stats[stat]).toBe(npcReference.stats[stat]);
    }
    expect(suppressed.stats.maxhp).toBeLessThan(fullRealm.stats.maxhp);
    expect(suppressed.stats.hp).toBe(suppressed.stats.maxhp);
    expect(suppressed.vitalityMultiplier).toBe(getVitalityMultiplier(low.realm, low.realmProgress));
    expect(challenger.vitalityMultiplier).toBe(
      getVitalityMultiplier('lifeFlourishing', 'Late'),
    );
    expect(npc.defensivePowerMultiplier).toBe(npcReference.defensivePowerMultiplier);
    expect([suppressed.realm, challenger.realm, npc.realm]).toEqual(Array(3).fill(high.realm));
  });

  it('reconstructs player physical scaling without breakthrough data on legacy seals', () => {
    expectPlayerStats({ previous: {} });
    const legacy = createChallengerCombatEntity(entry, {});
    expect(legacy.stats.maxhp).toBeGreaterThan(0);
  });

  it('sets the droplet restoration cap from the submitted seal build', () => {
    const challenger = createChallengerCombatEntity({ ...entry, qiDroplets: 45 }, {});

    expect(challenger.stats.qiDroplets).toBe(45);
    expect(challenger.maxqiDroplets).toBe(45);
  });

  it('includes earned compression altar rewards in a seal after Core Formation', () => {
    const breakthrough: BreakthroughState = {
      previous: {},
      coreFormation: { compressions: 2, beatenAltars: ['Collapsed Ruin', 'Nine Mountain Sect'] },
    };
    expectPlayerStats(breakthrough);

    for (const [realm, expectedBonus] of [
      ['coreFormation', 0],
      ['lifeFlourishing', 3],
    ] as const) {
      const base = createChallengerCombatEntity({ ...entry, realm }, {});
      const seal = createChallengerCombatEntity({ ...entry, realm, breakthrough }, {});
      expect(seal.stats.critchance - base.stats.critchance).toBeCloseTo(expectedBonus);
    }
  });

  for (const stat of physicalStatistics) {
    it(`matches player scaling and base thresholds for forged ${stat}`, () => {
      expectPlayerStats(forging(stat), stat);
    });
    for (const path of Object.keys(forgedStats[stat].paths)) {
      it(`matches player thresholds for awakened ${path}`, () => {
        expectPlayerStats(forging(stat, path), stat);
      });
    }
  }

  it('does not activate an awakening without an open greater meridian', () => {
    const breakthrough = forging('muscles', 'Apocalyptic Muscles');
    if (breakthrough.greaterMeridianOpening) breakthrough.greaterMeridianOpening.open = false;
    const sealed = createChallengerCombatEntity({ ...entry, breakthrough }, {});
    const base = createChallengerCombatEntity({ ...entry, breakthrough: forging('muscles') }, {});
    expect(sealed.stats).toEqual(base.stats);
    expect(sealed.buffs).toEqual(base.buffs);
  });

  it('preserves additive equipment stats and resolves descriptor-based equipment buffs', () => {
    const clothing: ClothingItem = {
      kind: 'clothing',
      name: 'Challenge Seal Test Clothing',
      description: '',
      icon: '',
      stacks: 1,
      realm: 'lifeFlourishing',
      rarity: 'mundane',
      charisma: 0,
      stats: { maxhp: 123, maxbarrier: 234, power: 31, artefactpower: 17, critchance: 9 },
      buffs: [
        {
          buff: {
            name: 'Challenge Seal Test Buff',
            icon: '',
            canStack: false,
            stacks: 1,
            stats: undefined,
          },
          buffStacks: { value: 1, stat: undefined },
        },
      ],
    };
    itemMap[clothing.name] = clothing;
    try {
      const bare = createChallengerCombatEntity(entry, {});
      const equipped = createChallengerCombatEntity(
        {
          ...entry,
          equipment: { ...entry.equipment, clothing: { name: clothing.name } },
        },
        {},
      );
      for (const stat of ['maxhp', 'maxbarrier', 'power', 'artefactpower', 'critchance'] as const) {
        expect(equipped.stats[stat] - bare.stats[stat], stat).toBeCloseTo(
          clothing.stats[stat] ?? 0,
        );
      }
      expect(equipped.buffs.some((buff) => buff.name === 'Challenge Seal Test Buff')).toBe(true);
    } finally {
      delete itemMap[clothing.name];
    }
  });

  it('scales flat equipment combat stats to the lower spar realm', () => {
    const clothing: ClothingItem = {
      kind: 'clothing',
      name: 'Spar Health Scaling Test Clothing',
      description: '',
      icon: '',
      stacks: 1,
      realm: 'coreFormation',
      rarity: 'mundane',
      charisma: 0,
      stats: { maxhp: 100_000, maxbarrier: 20_000, power: 10_000 },
      buffs: [],
    };
    itemMap[clothing.name] = clothing;

    try {
      const breakthrough = { previous: {} };
      const player: PlayerEntity = {
        ...makePlayer(),
        realm: 'coreFormation',
        realmProgress: 'Late',
        clothing: { name: clothing.name },
      };
      const lowerCultivation: CombatCultivation = {
        realm: 'bodyForging',
        realmProgress: 'Late',
      };
      const fullRealm = createPlayerCombatEntity(player, breakthrough);
      const spar = createPlayerCombatEntity(player, breakthrough, {}, lowerCultivation);
      const playerWithoutClothing = { ...player, clothing: undefined };
      const fullRealmBase = createPlayerCombatEntity(playerWithoutClothing, breakthrough);
      const sparBase = createPlayerCombatEntity(
        playerWithoutClothing,
        breakthrough,
        {},
        lowerCultivation,
      );
      const realmHealthRatio =
        getFlatHealth(lowerCultivation.realm, lowerCultivation.realmProgress) /
        getFlatHealth(player.realm, player.realmProgress);

      expect(fullRealm.stats.maxhp - fullRealmBase.stats.maxhp).toBe(100_000);
      expect(spar.stats.maxhp - sparBase.stats.maxhp).toBe(Math.floor(100_000 * realmHealthRatio));
      expect(fullRealm.stats.maxbarrier - fullRealmBase.stats.maxbarrier).toBe(20_000);
      expect(spar.stats.maxbarrier - sparBase.stats.maxbarrier).toBe(
        Math.floor(20_000 * realmHealthRatio),
      );
      expect(fullRealm.stats.power - fullRealmBase.stats.power).toBe(10_000);
      expect(spar.stats.power - sparBase.stats.power).toBe(Math.floor(10_000 * realmHealthRatio));
      expect(spar.stats.maxhp).toBeLessThan(fullRealm.stats.maxhp);
      expect(spar.stats.hp).toBe(spar.stats.maxhp);
    } finally {
      delete itemMap[clothing.name];
    }
  });
});
