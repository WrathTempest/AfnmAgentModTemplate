import { beforeAll, describe, expect, it } from 'vitest';
import { executeTechnique } from '../executeTechnique';
import { executeBuff } from './executeBuff';
import { registerTriggerEffectFunc } from './triggerEffects';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { jadewaveCuirassVI } from '../../data/items/clothing/jadewaveCuirass';
import { formationBlade } from '../../data/items/combatConsumables/formationParts/formationBlade';
import { formationCoreFlag } from '../../data/items/combatConsumables/formationParts/formationFlag';
import { splinteringFault, starbreakingWedge } from '../../data/items/talisman/starbreakingWedge';
import { pinpointDetonation } from '../../data/techniques/fist/4/pinpointDetonation';
import { animatedMasterpiece } from '../../data/monsters/meridianOpening/animatedMasterpiece';
import { mijun } from '../../data/monsters/lifeFlourishing/mijun';
import { essenceSiphon } from '../../data/life/forms/tier3/fateConduit/propheticLeech';
import { lightningStrike } from '../../data/techniques/cloud/1/lightningStrike';
import { tribulationBolt } from '../../data/techniques/cloud/4/tribulationBolt';
import { thunderAspect } from '../../data/techniques/cloud/cloud';
import { forgeDart } from '../../data/techniques/weapon/1/forgeDart';
import { forgeDancingKukri } from '../../data/techniques/weapon/6/forgeDancingKukri';
import { gateOfAThousandBlades } from '../../data/techniques/weapon/manual/5/gateOfAThousandBlades';
import { dancingWeaponFlag, metalShard } from '../../data/techniques/weapon/weapon';
import { gangtieBlessing } from '../../data/mysticalRegion/blessings/gangtie';
import { muBlessing } from '../../data/mysticalRegion/blessings/mu';
import { sixfoldResonanceStance } from '../../data/techniques/origin/sixfoldResonanceStance';
import { sufferingsEcho } from '../../data/life/forms/tier3/nightmareWeaver/undyingNightmare';
import type { Buff, CombatEntity, Technique } from '../../types';
import type { CurrentCombatState } from '../../types/combat';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const makeEntity = (): CombatEntity => {
  const entity = createDefaultEntity();
  entity.stats.hp = 1000000;
  entity.stats.maxhp = 1000000;
  entity.stats.power = 1000;
  return entity;
};

const state = (source: CombatEntity, target: CombatEntity): CurrentCombatState => ({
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
});

const counter = (trigger: string): Buff => ({
  name: 'Instance counter',
  icon: '',
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: { count: '0' },
  internalState: { count: 0 },
  triggeredBuffEffects: [
    {
      trigger,
      effects: [
        { kind: 'setState', key: 'count', value: { value: 1, stat: undefined }, mode: 'add' },
      ],
    },
  ],
});

const run = (technique: Technique, source: CombatEntity, target: CombatEntity) =>
  executeTechnique(
    technique,
    source,
    target,
    { techniques: [], used: [], doneUltimate: false },
    state(source, target),
    'test',
  );

const count = (entity: CombatEntity): number =>
  entity.buffs.find((buff) => buff.name === 'Instance counter')?.internalState?.count ?? 0;

const activePinpoint = (): Buff => {
  const pinpoint = pinpointDetonation.effects[0];
  if (pinpoint.kind !== 'buffSelf') throw new Error('Missing Pinpoint Detonation buff');
  return { ...pinpoint.buff, internalState: { active: 1 } };
};

describe('technique hit instances', () => {
  it.each([
    { critchance: 0, hits: 3 },
    { critchance: 100, hits: 4 },
  ])('fires each bonus hit once per formation hit at $critchance% crit (#16375)', ({ critchance, hits }) => {
    const source = makeEntity();
    const target = makeEntity();
    const combat = state(source, target);
    const blade = formationBlade.effects[0];
    const cuirass = jadewaveCuirassVI.buffs?.[0].buff;
    if (blade.kind !== 'buffSelf' || !cuirass) {
      throw new Error('Missing formation or bonus hit buff');
    }
    source.stats.critchance = critchance;
    source.stats.maxbarrier = 100_000;
    source.stats.barrier = source.stats.maxbarrier;
    source.buffs.push(
      { ...blade.buff },
      { ...starbreakingWedge.buffs[0].buff },
      { ...cuirass },
      activePinpoint(),
      counter('use.damage'),
    );
    target.buffs.push(counter('takeDamage'));

    for (let activation = 1; activation <= 2; activation++) {
      triggerEffectsImpl(formationCoreFlag, source, target, combat, []);
      const fault = target.buffs.find((buff) => buff.name === splinteringFault.name);
      expect({ stacks: fault?.stacks, taken: count(target), dealt: count(source) }).toEqual({
        stacks: activation,
        taken: hits * activation,
        dealt: hits * activation,
      });
    }
  });

  it('lets a Wedge crit trigger Pinpoint when the original hit cannot crit (#16375)', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.stats.critchance = 100;
    source.buffs.push({ ...starbreakingWedge.buffs[0].buff }, activePinpoint(), counter('critDamage'));
    target.buffs.push(counter('takeDamage'));
    run(
      {
        name: 'Flat hit then power hit',
        icon: '',
        type: 'none',
        effects: [
          { kind: 'damage', amount: { value: 100, stat: undefined } },
          { kind: 'damage', amount: { value: 1, stat: 'power' } },
        ],
      },
      source,
      target,
    );
    // The flat hit chains Wedge -> Pinpoint. The power hit chains Pinpoint -> Wedge.
    expect(count(target)).toBe(6);
    expect(count(source)).toBe(5);
    expect(target.buffs.find((buff) => buff.name === splinteringFault.name)?.stacks).toBe(2);
  });

  it('Suffering’s Echo reflects damage while its owner is alive', () => {
    const player = makeEntity();
    const enemy = makeEntity();

    run(sufferingsEcho, player, enemy);
    run(
      {
        name: 'Test hit',
        icon: '',
        type: 'none',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      },
      enemy,
      player,
    );

    expect(enemy.stats.hp).toBe(999000);
  });

  it('Suffering’s Echo does not retaliate after its owner is killed by a hit', () => {
    const player = makeEntity();
    const enemy = makeEntity();
    player.stats.hp = 100;

    run(sufferingsEcho, player, enemy);
    run(
      {
        name: 'Lethal test hit',
        icon: '',
        type: 'none',
        effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
      },
      enemy,
      player,
    );

    expect(player.stats.hp).toBeLessThanOrEqual(0);
    expect(enemy.stats.hp).toBe(1000000);
  });

  it('Sixfold Resonance resolves its procs after the technique and counts its new school stack', () => {
    const source = makeEntity();
    const target = makeEntity();
    const stanceBuffEffect = sixfoldResonanceStance.effects[0];
    if (stanceBuffEffect.kind !== 'buffSelf') {
      throw new Error('Sixfold Resonance Stance should grant a buff');
    }

    source.buffs.push({ ...stanceBuffEffect.buff, stacks: 1 });
    source.buffs.push(
      ...['Blood Resonance', 'Blossom Resonance'].map(
        (name): Buff => ({
          name,
          icon: '',
          canStack: true,
          stacks: 1,
          stats: undefined,
          flag: 'sixfoldResonance',
        }),
      ),
    );

    run({ name: 'Cloud test', icon: '', type: 'cloud', effects: [] }, source, target);

    expect(target.stats.hp).toBeLessThan(1000000);
  });

  it('a monster barrage deals five separate hits and fires five damage reactions', () => {
    const technique = animatedMasterpiece.stances
      .flatMap((stance) => stance.techniques)
      .find((entry) => entry.name === 'Needlestorm');
    if (!technique) throw new Error('Missing Needlestorm');
    const source = makeEntity();
    const target = makeEntity();
    target.buffs.push(counter('takeDamage'));
    run(technique, source, target);
    expect(target.messages.filter((message) => message.bindPoint === 'hp')).toHaveLength(5);
    expect(count(target)).toBe(5);
    expect(target.stats.hp).toBe(1000000 - 1500);
  });

  it('monster swarm buffs also deal separate hits', () => {
    const source = makeEntity();
    const target = makeEntity();
    const summon = mijun.stances
      .flatMap((stance) => stance.techniques)
      .find((entry) => entry.name === 'Summon Cousin');
    const effect = summon?.effects[0];
    if (effect?.kind !== 'buffSelf') throw new Error('Missing Chittering Family');
    const buff = { ...effect.buff, stacks: 4 };
    source.buffs.push(buff);
    target.buffs.push(counter('takeDamage'));
    executeBuff(buff.onRoundEffects ?? [], buff, source, target, state(source, target), []);
    expect(count(target)).toBe(4);
    expect(target.stats.hp).toBe(1000000 - 320);
  });

  it('later hits use defenses gained from earlier damage reactions', () => {
    const source = makeEntity();
    const target = makeEntity();
    const guard: Buff = {
      name: 'Growing guard',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: { dr: { value: 20, stat: undefined, scaling: 'stacks' } },
    };
    const reaction = counter('takeDamage');
    reaction.triggeredBuffEffects?.[0].effects.push({
      kind: 'buffSelf',
      buff: guard,
      amount: { value: 1, stat: undefined },
    });
    target.buffs.push(reaction);
    run(
      {
        name: 'Three strikes',
        icon: '',
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: { value: 1, stat: 'power' },
            hits: { value: 3, stat: undefined },
          },
        ],
      },
      source,
      target,
    );
    expect(count(target)).toBe(3);
    // DR stacks combine multiplicatively, so the hits deal 1000, 800, then 640.
    expect(target.stats.hp).toBe(1000000 - 2440);
  });

  it('Essence Siphon heals three times and fires three healing reactions', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.stats.hp = 1000;
    source.buffs.push(counter('healthHealed'));
    run(essenceSiphon, source, target);
    expect(count(source)).toBe(3);
    expect(source.stats.hp).toBe(2500);
  });

  it('Cloud aspect scaling increases one hit without adding damage reactions', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.buffs.push({ ...thunderAspect, stacks: 12 });
    target.buffs.push(counter('takeDamage'));
    run(
      { ...lightningStrike, costs: [], effects: lightningStrike.effects.slice(0, 1) },
      source,
      target,
    );
    expect(count(target)).toBe(1);
    expect(target.stats.hp).toBe(1000000 - 4200);
  });

  it('Tribulation Bolt retains its ten progressively stronger hits', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.stats.qiDroplets = 2;
    source.buffs.push({ ...thunderAspect, stacks: 90 });
    target.buffs.push(counter('takeDamage'));
    run({ ...tribulationBolt, effects: tribulationBolt.effects.slice(0, 10) }, source, target);
    expect(count(target)).toBe(10);
  });

  it('Dart Spray combines consumed shards into one strike, capped at thirty shards', () => {
    const source = makeEntity();
    const target = makeEntity();
    source.buffs.push({ ...metalShard, stacks: 50 });
    target.buffs.push(counter('takeDamage'));
    run(forgeDart, source, target);
    expect(count(target)).toBe(1);
    expect(target.stats.hp).toBe(1000000 - 10800);
  });

  it('Dancing Kukris combine their damage while preserving temper and shard costs', () => {
    const source = makeEntity();
    const target = makeEntity();
    const effect = forgeDancingKukri.effects.find((entry) => entry.kind === 'buffSelf');
    if (effect?.kind !== 'buffSelf') throw new Error('Missing Dancing Kukri');
    const buff = { ...effect.buff, stacks: 3, internalState: { temper: 2 } };
    source.buffs.push(buff, { ...metalShard, stacks: 6 });
    target.buffs.push(counter('takeDamage'));
    executeBuff(
      buff.beforeTechniqueEffects ?? buff.onRoundEffects ?? [],
      buff,
      source,
      target,
      state(source, target),
      [],
    );
    expect(count(target)).toBe(1);
    expect(target.stats.hp).toBe(1000000 - 5400);
    expect(source.buffs.find((entry) => entry.name === metalShard.name)?.stacks ?? 0).toBe(0);
  });

  it.each([
    { swordTemper: 0, kukriTemper: 0, expectedDamage: 9000 },
    { swordTemper: 4, kukriTemper: 3, expectedDamage: 18000 },
  ])(
    'Gate of a Thousand Blades sums Temper per weapon, including stacked weapons ($expectedDamage damage)',
    ({ swordTemper, kukriTemper, expectedDamage }) => {
      const source = makeEntity();
      const target = makeEntity();
      source.stats.qiDroplets = 3;
      const sword: Buff = {
        name: 'Dancing Sword',
        icon: '',
        canStack: false,
        stacks: 1,
        stats: undefined,
        flag: dancingWeaponFlag,
        buffType: dancingWeaponFlag,
        internalState: { temper: swordTemper },
      };
      source.buffs.push(
        sword,
        {
          ...sword,
          name: 'Dancing Kukri',
          canStack: true,
          stacks: 2,
          internalState: { temper: kukriTemper },
        },
        { ...metalShard, internalState: { temper: 50 } },
      );

      run(gateOfAThousandBlades, source, target);

      expect(target.stats.hp).toBe(1000000 - expectedDamage);
    },
  );

  it.each([gangtieBlessing, muBlessing])(
    'blessing summons combine stack damage into one strike',
    (blessing) => {
      const source = makeEntity();
      const target = makeEntity();
      const effect = blessing.buff.onRoundEffects?.[0];
      if (effect?.kind !== 'buffSelf' || typeof effect.buff !== 'object' || 'kind' in effect.buff)
        throw new Error('Missing blessing summon');
      const buff = { ...effect.buff, stacks: 4 };
      source.buffs.push(buff);
      target.buffs.push(counter('takeDamage'));
      executeBuff(
        buff.beforeTechniqueEffects ?? buff.onRoundEffects ?? [],
        buff,
        source,
        target,
        state(source, target),
        [],
      );
      expect(count(target)).toBe(1);
      expect(target.stats.hp).toBeLessThan(1000000);
    },
  );
});
