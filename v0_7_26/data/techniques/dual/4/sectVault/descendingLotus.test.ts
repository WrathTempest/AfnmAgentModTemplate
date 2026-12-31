import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { Buff } from '../../../../../types/buff';
import type { CurrentCombatState, EntityRoundState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import type { Technique } from '../../../../../types/technique';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { getBuffTooltipString } from '../../../../../util/getBuffTooltipString';
import { applyCoreFormationMastery } from '../../../../../util/techniqueFromKnown';
import { fungalBuffType, rot } from '../../../blossom/blossom';
import { flow } from '../../../fist/flow';
import { descendingLotus, descendingLotusBuff } from './descendingLotus';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState => ({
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
});

const makeFungal = (name: string, stacks: number): Buff => ({
  name,
  icon: '',
  type: 'blossom',
  buffType: fungalBuffType,
  canStack: true,
  stats: undefined,
  stacks,
});

const twoHitTechnique: Technique = {
  name: 'Two Hit Test Technique',
  icon: '',
  type: 'none',
  realm: 'coreFormation',
  effects: [
    { kind: 'damage', amount: { value: 0.1, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.1, stat: 'power' } },
  ],
};

const run = (technique: Technique, player: CombatEntity, enemy: CombatEntity) => {
  const roundState: EntityRoundState = { techniques: [], used: [], doneUltimate: false };
  executeTechnique(
    technique,
    player,
    enemy,
    roundState,
    makeCombatState(player, enemy),
    'test.lotus',
  );
};

describe('Descending Lotus', () => {
  it('scales the hit from all Fungal stacks and grants Rot for each damage effect', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    enemy.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push(
      { ...flow, stacks: 5 },
      makeFungal('Fungal One', 4),
      makeFungal('Fungal Two', 6),
    );

    run(descendingLotus, player, enemy);

    expect(player.buffs.some((buff) => buff.name === flow.name)).toBe(false);
    expect(enemy.stats.hp).toBe(340);
    expect(player.buffs.find((buff) => buff.name === rot.name)?.stacks).toBe(1);
    expect(player.buffs.some((buff) => buff.name === descendingLotusBuff.name)).toBe(true);

    run(twoHitTechnique, player, enemy);

    expect(enemy.stats.hp).toBe(320);
    expect(player.buffs.find((buff) => buff.name === rot.name)?.stacks).toBe(3);
    expect(descendingLotusBuff.onRoundEffects).toEqual([{ kind: 'negate' }]);
  });

  it('caps Rot gained from Descending Lotus at fifteen stacks per round', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    enemy.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push({ ...flow, stacks: 5 });

    run(descendingLotus, player, enemy);
    run(
      {
        ...twoHitTechnique,
        effects: Array.from({ length: 20 }, () => ({
          kind: 'damage' as const,
          amount: { value: 0.1, stat: 'power' as const },
        })),
      },
      player,
      enemy,
    );

    expect(player.buffs.find((buff) => buff.name === rot.name)?.stacks).toBe(15);
    expect(
      player.buffs.find((buff) => buff.name === descendingLotusBuff.name)?.internalState?.rotGained,
    ).toBe(15);
  });

  it('raises the per-round Rot cap with its mastery upgrade', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    enemy.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push({ ...flow, stacks: 5 });

    const upgradedLotus = applyCoreFormationMastery(descendingLotus, 'rotCap', 'empowered');
    const upgradedBuff = upgradedLotus.effects[0];
    if (upgradedBuff.kind !== 'buffSelf') {
      throw new Error('Expected Descending Lotus to grant its buff first');
    }
    expect(getBuffTooltipString(upgradedBuff.buff).tooltip).toContain('>18</span>');

    run(upgradedLotus, player, enemy);
    run(
      {
        ...twoHitTechnique,
        effects: Array.from({ length: 20 }, () => ({
          kind: 'damage' as const,
          amount: { value: 0.1, stat: 'power' as const },
        })),
      },
      player,
      enemy,
    );

    expect(player.buffs.find((buff) => buff.name === rot.name)?.stacks).toBe(18);
    expect(
      player.buffs.find((buff) => buff.name === descendingLotusBuff.name)?.internalState?.rotGained,
    ).toBe(18);
  });
});
