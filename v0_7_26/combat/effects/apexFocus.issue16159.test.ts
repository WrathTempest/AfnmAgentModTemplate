import { beforeAll, describe, expect, it } from 'vitest';
import { apexFocus } from '../../data/life/forms/tier3/phantomScribe/spectralApex';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { doEndOfRoundBuffs } from '../roundHandling';
import type { CurrentCombatState } from '../../types/combat';
import type { Buff } from '../../types/buff';
import { getActualStat } from '../../util/getActualStat';
import { mutateCombatEntity } from '../../util/mutateCombatEntity';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const makeEntity = (buffs: Buff[] = []) => {
  const entity = createDefaultEntity();
  entity.stats = { ...entity.stats, hp: 1000, maxhp: 1000, power: 100 };
  entity.buffs = buffs;
  return entity;
};

const actualMax = { maxhp: 1000, maxtoxicity: 100, maxbarrier: 0 };

describe('Apex Focus (#16159)', () => {
  it('only boosts damage at five Spectral Inscriptions and still decays below that threshold', () => {
    const focus = { ...apexFocus, stacks: 2 };
    const spectrals: Buff = {
      name: 'Spectral Strike Inscription',
      icon: '',
      canStack: true,
      stats: undefined,
      flag: 'Spectral Inscription',
      stacks: 4,
    };
    const player = makeEntity([focus, spectrals]);
    const enemy = makeEntity();
    const state: CurrentCombatState = {
      player: undefined,
      playerState: player,
      breakthrough: undefined,
      playerStanceData: undefined,
      enemies: [],
      foughtEnemies: [],
      enemyState: enemy,
      lastEnemyStance: undefined,
      currentPhase: 0,
      allPhases: [],
      phaseTransitioning: false,
      roundNum: 1,
      roundState: undefined,
      consumedPills: 0,
      playerEffectTracking: {},
      enemyEffectTracking: {},
      stanceTracking: {},
      partyStanceTracking: {},
      pillTracking: {},
      autoUseRowTracking: {},
      loot: [],
      kills: [],
      qi: 0,
      combatState: undefined,
      combatLog: [],
      gameFlags: {},
      precalculatedLoot: [],
      lootBurstTriggered: false,
      lootBurstQueue: [],
    };

    expect(getActualStat('damageBoost', player, actualMax)).toBe(0);

    doEndOfRoundBuffs(state);

    expect(player.buffs.find((buff) => buff.name === apexFocus.name)?.stacks).toBe(1);

    mutateCombatEntity(player, (entity) => {
      const currentSpectrals = entity.buffs.find(
        (buff) => buff.name === 'Spectral Strike Inscription',
      );
      if (currentSpectrals) currentSpectrals.stacks = 5;
    });
    expect(getActualStat('damageBoost', player, actualMax)).toBe(30);
  });
});
