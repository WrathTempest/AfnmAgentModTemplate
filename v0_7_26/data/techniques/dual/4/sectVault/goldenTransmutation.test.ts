import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../../../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../../../combat/effects/triggerEffectsImpl';
import type { Buff } from '../../../../../types/buff';
import type { CurrentCombatState, EntityRoundState } from '../../../../../types/combat';
import type { CombatEntity } from '../../../../../types/entity';
import type { Technique } from '../../../../../types/technique';
import { createDefaultEntity } from '../../../../../util/buffTooltipHelpers';
import { getVariablesFromEntity } from '../../../../../util/getVariablesFromEntity';
import { applyCoreFormationMastery } from '../../../../../util/techniqueFromKnown';
import { flow } from '../../../fist/flow';
import { puppetFlag } from '../../../weapon/weapon';
import { goldenSentinel, goldenTransmutation } from './goldenTransmutation';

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

const makePuppet = (id: string, health: number): Buff => ({
  name: 'Test Puppet',
  icon: '',
  buffType: puppetFlag,
  canStack: false,
  allowMultipleInstances: true,
  stats: undefined,
  stacks: 1,
  uniqueId: id,
  guardianHp: health,
  guardianMaxHp: 100,
});

const run = (
  player: CombatEntity,
  enemy: CombatEntity,
  technique: Technique = goldenTransmutation,
) => {
  const roundState: EntityRoundState = { techniques: [], used: [], doneUltimate: false };
  executeTechnique(
    technique,
    player,
    enemy,
    roundState,
    makeCombatState(player, enemy),
    'test.goldenTransmutation',
  );
};

describe('Golden Transmutation', () => {
  it('consumes 9 Flow and destroys only the lowest-health puppet instance', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push({ ...flow, stacks: 9 }, makePuppet('healthy', 80), makePuppet('weak', 20));
    player.buffs.push({
      name: 'Puppet Destruction Listener',
      icon: '',
      canStack: false,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'puppetDestroyed',
          effects: [
            {
              kind: 'buffSelf',
              buff: {
                name: 'Destruction Recorded',
                icon: '',
                canStack: false,
                stats: undefined,
                stacks: 1,
              },
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    });

    run(player, enemy);

    expect(player.buffs.find((buff) => buff.name === flow.name)).toBeUndefined();
    expect(player.buffs.find((buff) => buff.uniqueId === 'healthy')?.guardianHp).toBe(80);
    expect(player.buffs.find((buff) => buff.uniqueId === 'weak')).toBeUndefined();
    const sentinels = player.buffs.filter((buff) => buff.name === 'Golden Sentinel');
    expect(sentinels).toHaveLength(1);
    expect(sentinels[0].guardianMaxHp).toBe(630);
    expect(sentinels[0].guardianIntercept?.percent.value).toBe(20);
    expect(getVariablesFromEntity(player, enemy).get('damageBoost')).toBe(15);
    expect(player.buffs.some((buff) => buff.name === 'Destruction Recorded')).toBe(true);
  });

  it('gains no Sentinel without a puppet and never exceeds three independent Sentinels', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    player.stats.qiDroplets = 15;
    player.buffs.push({ ...flow, stacks: 45 });

    run(player, enemy);
    expect(player.buffs.some((buff) => buff.name === 'Golden Sentinel')).toBe(false);

    for (let i = 0; i < 4; i++) {
      player.buffs.push(makePuppet(`fuel-${i}`, 100));
      run(player, enemy);
    }

    const sentinels = player.buffs.filter((buff) => buff.name === 'Golden Sentinel');
    expect(sentinels).toHaveLength(3);
    expect(new Set(sentinels.map((buff) => buff.uniqueId)).size).toBe(3);
    expect(getVariablesFromEntity(player, enemy).get('damageBoost')).toBe(45);
  });

  it('applies damage, interception, and health masteries to each created Sentinel', () => {
    let upgraded = applyCoreFormationMastery(goldenTransmutation, 'basePower', 'empowered');
    upgraded = applyCoreFormationMastery(upgraded, 'intercept', 'resplendent');
    upgraded = applyCoreFormationMastery(upgraded, 'maxhp', 'resplendent');

    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push({ ...flow, stacks: 9 }, makePuppet('fuel', 100));

    run(player, enemy, upgraded);

    const sentinel = player.buffs.find((buff) => buff.name === goldenSentinel.name);
    expect(sentinel).toMatchObject({
      guardianMaxHp: 756,
      guardianIntercept: { percent: { value: 24 } },
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 1.725 } }],
    });
  });

  it('replaces only the weakest Sentinel when three are already active', () => {
    const player = createDefaultEntity();
    const enemy = createDefaultEntity();
    player.realm = 'coreFormation';
    player.stats.qiDroplets = 3;
    player.buffs.push(
      { ...flow, stacks: 9 },
      { ...goldenSentinel, uniqueId: 'weak', guardianHp: 30, guardianMaxHp: 630 },
      { ...goldenSentinel, uniqueId: 'middle', guardianHp: 250, guardianMaxHp: 630 },
      { ...goldenSentinel, uniqueId: 'strong', guardianHp: 300, guardianMaxHp: 630 },
    );

    run(player, enemy);

    const sentinels = player.buffs.filter((buff) => buff.name === goldenSentinel.name);
    expect(sentinels).toHaveLength(3);
    expect(sentinels.some((buff) => buff.uniqueId === 'weak')).toBe(false);
    expect(sentinels.find((buff) => buff.uniqueId === 'middle')?.guardianHp).toBe(250);
    expect(sentinels.find((buff) => buff.uniqueId === 'strong')?.guardianHp).toBe(300);
    expect(getVariablesFromEntity(player, enemy).get('damageBoost')).toBe(45);
  });
});
