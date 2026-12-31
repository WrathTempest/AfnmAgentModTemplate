/** Regression test for issue #9912: dealDamage used to ignore hybrid techniques' secondary school. */
import { beforeAll, afterEach, describe, expect, it, vi } from 'vitest';
import { dealDamage } from './dealDamage';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import type { Technique } from '../../types/technique';
import { sinewBoundWrapsS } from '../../data/items/clothing/sinewBoundWraps';
import { getTechniqueTypes } from '../../util/techniqueTypes';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[],
  stats: Partial<CombatStatsMap>,
  entityType: 'Player' | 'Enemy' = 'Player',
): CombatEntity =>
  ({
    entityType,
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, ...stats },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    defenseFactor: 1,
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeWrapsBuff = (): Buff => {
  const buff = structuredClone(sinewBoundWrapsS.buffs![0].buff) as Buff;
  buff.internalState = { storedDamage: 0 };
  return buff;
};

const dealOneHit = (
  technique: Technique,
  sourceBuffs: Buff[],
): { source: CombatEntity; target: CombatEntity } => {
  const source = makeEntity(sourceBuffs, {}, 'Player');
  const target = makeEntity([], {}, 'Enemy');
  const combatState = makeState(source, target);

  dealDamage(
    1000,
    {} as never,
    source,
    target,
    [],
    'test',
    '',
    undefined,
    combatState,
    undefined,
    getTechniqueTypes(technique),
    [],
    technique,
    'p',
  );

  return { source, target };
};

const wrapsStoredDamage = (source: CombatEntity): number | undefined =>
  source.buffs.find((b) => b.name === 'Sinew-Bound Wraps S')?.internalState?.storedDamage;

describe('Sinew-Bound Wraps stores secondary-type fist damage (issue #9912)', () => {
  it('stores damage dealt by a technique whose second type is fist', () => {
    const hybridTechnique: Technique = {
      name: 'Hybrid: celestial + fist',
      icon: '',
      type: ['celestial', 'fist'],
      effects: [],
    } as Technique;

    const { source } = dealOneHit(hybridTechnique, [makeWrapsBuff()]);

    expect(wrapsStoredDamage(source)).toBe(100);
  });

  it('still stores damage dealt by a pure-fist technique', () => {
    const fistTechnique: Technique = {
      name: 'Pure: fist',
      icon: '',
      type: 'fist',
      effects: [],
    } as Technique;

    const { source } = dealOneHit(fistTechnique, [makeWrapsBuff()]);

    expect(wrapsStoredDamage(source)).toBe(100);
  });

  it('does not double-count when a hybrid technique fires both typed triggers', () => {
    const hybridTechnique: Technique = {
      name: 'Hybrid: celestial + fist',
      icon: '',
      type: ['celestial', 'fist'],
      effects: [],
    } as Technique;

    const { source } = dealOneHit(hybridTechnique, [makeWrapsBuff()]);

    expect(wrapsStoredDamage(source)).toBe(100);
  });
});
