import { beforeAll, describe, expect, it } from 'vitest';
import { Buff, BuffEffect, CombatEntity } from '../../../types';
import { CurrentCombatState } from '../../../types/combat';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { registerExecuteBuffFunc } from '../../../combat/effects/executeBuffRef';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { redoubledAssaultArmours } from './redoubledAssaultArmour';

beforeAll(() => {
  registerExecuteBuffFunc(executeBuff);
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const setup = (index = 0) => {
  const source = createDefaultEntity();
  const target = createDefaultEntity();
  const armour = redoubledAssaultArmours[index];
  source.realm = armour.realm;
  source.stats.hp = 1000;
  source.stats.maxhp = 10000;
  source.stats.maxbarrier = 10000;
  target.stats.hp = 10000;
  target.stats.maxhp = 10000;
  source.buffs = armour.buffs?.map(({ buff }) => ({ ...buff })) ?? [];
  const state: CurrentCombatState = {
    player: undefined,
    playerState: source,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: target,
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
  const action: Buff = {
    name: 'Test Action',
    icon: '',
    canStack: false,
    stacks: 1,
    stats: undefined,
  };
  const run = (...effects: BuffEffect[]) => executeBuff(effects, action, source, target, state, []);
  return { source, target, run };
};

const stacks = (source: CombatEntity, name: string) =>
  source.buffs.find((buff) => buff.name === name)?.stacks ?? 0;
const attack: BuffEffect = { kind: 'damage', amount: { value: 1, stat: 'power' } };
const defend = (kind: 'barrier' | 'heal' | 'temporaryHealth'): BuffEffect => ({
  kind,
  amount: { value: 1, stat: 'power' },
});

describe('Redoubled Assault Armour', () => {
  it('shares a three-stack assault reserve across all three defensive effects and spends it only once', () => {
    const { source, target, run } = setup();
    run(defend('barrier'), defend('heal'), defend('temporaryHealth'), defend('heal'));
    expect(stacks(source, 'Prepared Assault')).toBe(3);
    run(attack, attack);
    expect(target.stats.hp).toBe(10000 - 130 - 100);
    expect(stacks(source, 'Prepared Assault')).toBe(0);
    expect(stacks(source, 'Prepared Guard')).toBe(2);
  });

  it.each(['barrier', 'heal', 'temporaryHealth'] as const)(
    'spends the shared guard reserve on the next %s and restarts assault',
    (kind) => {
      const { source, run } = setup();
      run(attack, attack, attack, attack);
      expect(stacks(source, 'Prepared Guard')).toBe(3);
      run(defend(kind));
      expect(stacks(source, 'Prepared Guard')).toBe(0);
      expect(stacks(source, 'Prepared Assault')).toBe(1);
      const stat = kind === 'barrier' ? 'barrier' : kind === 'heal' ? 'hp' : 'temphp';
      expect(source.stats[stat]).toBe(kind === 'heal' ? 1130 : 130);
      run(defend(kind));
      expect(source.stats[stat]).toBe(kind === 'heal' ? 1230 : 230);
    },
  );

  it.each(redoubledAssaultArmours.map((armour, index) => ({ realm: armour.realm, index })))(
    'scales both reserves in $realm',
    ({ index }) => {
      const { source, target, run } = setup(index);
      // Match the existing amplifier pipeline's integer flooring.
      const boosted = Math.floor(100 * (1 + (3 * (10 + 5 * index)) / 100));
      run(defend('heal'), defend('heal'), defend('heal'));
      run(attack);
      expect(target.stats.hp).toBe(10000 - boosted);
      run(attack, attack);
      const hp = source.stats.hp;
      run(defend('heal'));
      expect(source.stats.hp - hp).toBe(boosted);
    },
  );

  it('leaves existing amplifiers inactive for unscaled effects', () => {
    const { source, target, run } = setup();
    source.buffs = [
      {
        name: 'Legacy Amplifier',
        icon: '',
        canStack: false,
        stacks: 1,
        stats: undefined,
        techniqueAmplifierEffects: [
          {
            appliesTo: ['damage', 'heal', 'tempHealth'],
            amplifier: { value: 2, stat: undefined },
            effects: [{ kind: 'negate' }],
          },
        ],
      },
    ];
    run(
      { kind: 'damage', amount: { value: 100, stat: undefined } },
      { kind: 'heal', amount: { value: 100, stat: undefined } },
      { kind: 'temporaryHealth', amount: { value: 100, stat: undefined } },
    );
    expect(target.stats.hp).toBe(9900);
    expect(source.stats.hp).toBe(1100);
    expect(source.stats.temphp).toBe(100);
    expect(stacks(source, 'Legacy Amplifier')).toBe(1);
  });

  it('renders the percentage, cap and consumption rule for both buffs at every realm', () => {
    for (const [index, armour] of redoubledAssaultArmours.entries()) {
      for (const trigger of armour.buffs?.[0].buff.triggeredBuffEffects ?? []) {
        for (const effect of trigger.effects) {
          if (effect.kind !== 'buffSelf') continue;
          if (!('name' in effect.buff)) throw new Error('expected concrete buff');
          const tooltip = getBuffTooltipString(effect.buff).tooltip;
          expect(tooltip).toContain(`${10 + index * 5}%`);
          expect(tooltip).toContain('3');
          expect(tooltip).toContain('remove all stacks');
          expect(tooltip).not.toMatch(/\{[^}]+\}/);
        }
      }
    }
  });
});
