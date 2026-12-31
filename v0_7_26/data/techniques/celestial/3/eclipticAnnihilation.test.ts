/**
 * Regression test for issue #7252: Ecliptic Annihilation's moonlight-scaled
 * damage was using a much higher power value than the sunlight-scaled damage.
 *
 * Root cause: runTechnique in src/combat/executeTechnique.ts called
 * `currentVars.child(originalVariables)` with a shared overrides reference,
 * then mutated it via `variables.set('power', ...)`. The first effect's
 * (1 + affinity/boost/mastery)-multiplied power leaked into the second
 * effect's `variables.get('power')` read, which checked overrides before
 * delegating to the parent scope. With affinity/boost/mastery all zero
 * the leak was invisible (Y1 = X * 1 = X); once any were non-zero, the
 * second effect's displayed power compounded by (1 + mults).
 */

import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../combat/effects/triggerEffectsImpl';
import { eclipticAnnihilation } from './eclipticAnnihilation';
import { moonlight, sunlight } from '../celestial';
import type { CurrentCombatState } from '../../../../types/combat';
import type { CombatEntity } from '../../../../types/entity';
import { combatStatistics, type CombatStatsMap } from '../../../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'coreFormation',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100000, maxhp: 100000, power: 1000 },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const makeRoundState = () => ({
  techniques: [],
  used: [],
  doneUltimate: false,
});

const seedBuff = (player: CombatEntity, buff: typeof moonlight, stacks: number) => {
  player.buffs.push({ ...buff, stacks, uniqueId: buff.name });
};

const buffStacks = (player: CombatEntity, name: string): number =>
  player.buffs.find((b) => b.name === name)?.stacks ?? 0;

const runEclipticAnnihilation = (player: CombatEntity) => {
  const enemy = makeEntity();
  const combatState = makeCombatState(player, enemy);
  executeTechnique(
    eclipticAnnihilation,
    player,
    enemy,
    makeRoundState(),
    combatState,
    'combat.round.1.player',
  );
  return combatState;
};

const extractPowerFromLog = (entry: any): { power: number; stacks: number; key: string } | null => {
  if (!entry.message || typeof entry.message !== 'object') return null;
  const v = entry.message.variables;
  if (!v?.p1?.variables?.key) return null;
  const key = v.p1.variables.key;
  if (key !== 'Moonlight' && key !== 'Sunlight') return null;
  return {
    power: parseInt(v.p0.variables.val.replace(/,/g, '')),
    stacks: parseInt(v.p1.variables.val.replace(/,/g, '')),
    key,
  };
};

describe('Ecliptic Annihilation: power value used for sunlight and moonlight damage (issue #7252)', () => {
  it('uses the same power value for sunlight and moonlight damage (basic)', () => {
    const player = makeEntity();
    seedBuff(player, sunlight, 55);
    seedBuff(player, moonlight, 34);

    const combatState = runEclipticAnnihilation(player);

    const powerLogs = combatState.combatLog
      .map(extractPowerFromLog)
      .filter((l): l is NonNullable<typeof l> => l !== null);

    expect(powerLogs.length).toBe(2);

    const moonlightLog = powerLogs.find((l) => l.key === 'Moonlight')!;
    const sunlightLog = powerLogs.find((l) => l.key === 'Sunlight')!;

    expect(moonlightLog.power).toBe(sunlightLog.power);
  });

  it('uses the same power value with celestial affinity non-zero', () => {
    const player = makeEntity();
    // The bug only surfaces when affinity/boost/mastery are non-zero. With
    // affinity=100% the second effect saw a doubled power before the fix.
    player.stats.celestialAffinity = 100;
    seedBuff(player, sunlight, 55);
    seedBuff(player, moonlight, 34);

    const combatState = runEclipticAnnihilation(player);

    const powerLogs = combatState.combatLog
      .map(extractPowerFromLog)
      .filter((l): l is NonNullable<typeof l> => l !== null);

    expect(powerLogs.length).toBe(2);

    const moonlightLog = powerLogs.find((l) => l.key === 'Moonlight')!;
    const sunlightLog = powerLogs.find((l) => l.key === 'Sunlight')!;

    expect(moonlightLog.power).toBe(sunlightLog.power);
  });

  it('uses the same power value with celestial boost and affinity', () => {
    const player = makeEntity();
    player.stats.celestialAffinity = 50;
    player.stats.celestialBoost = 200;
    seedBuff(player, sunlight, 55);
    seedBuff(player, moonlight, 34);

    const combatState = runEclipticAnnihilation(player);

    const powerLogs = combatState.combatLog
      .map(extractPowerFromLog)
      .filter((l): l is NonNullable<typeof l> => l !== null);

    expect(powerLogs.length).toBe(2);

    const moonlightLog = powerLogs.find((l) => l.key === 'Moonlight')!;
    const sunlightLog = powerLogs.find((l) => l.key === 'Sunlight')!;

    expect(moonlightLog.power).toBe(sunlightLog.power);
  });

  it('consumes all Sunlight and Moonlight stacks', () => {
    const player = makeEntity();
    seedBuff(player, sunlight, 55);
    seedBuff(player, moonlight, 34);

    runEclipticAnnihilation(player);

    expect(buffStacks(player, sunlight.name)).toBe(0);
    expect(buffStacks(player, moonlight.name)).toBe(0);
  });
});