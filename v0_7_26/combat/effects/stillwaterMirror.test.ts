/**
 * Mirror Heart sorts every incoming blow into one of two counters, and the whole
 * artefact rests on that split being exact. It rides the damage pipeline's own
 * verdict rather than measuring anything itself:
 *
 *  - `blockDamage` fires when the blow ended at zero  -> Gathered Light (sharpens the strike).
 *  - `takeDamage`  fires when damage reached health   -> Quenched Silver (thickens the guard).
 *
 * These run the real `dealDamage`, so barrier is genuinely spent and the engine
 * picks the trigger. Zero barrierMitigation means barrier absorbs 1:1.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { dealDamage } from './dealDamage';
import { damageSelf } from './damageSelf';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import {
  stillwaterMirrorIII,
  stillwaterMirrorIV,
  stillwaterMirrorIVS,
  stillwaterMirrorSMap,
  stillwaterMirrors,
} from '../../data/items/artefacts/stillwaterMirror';
import {
  prismaticTideMirror,
  prismaticTideMirrorS,
  prismaticTideMirrors,
} from '../../data/items/artefacts/prismaticTideMirror';
import { collectItemUpgradeKeys } from '../../util/harmonyAugment';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (overrides: Partial<CombatStatsMap> = {}, buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: 'img',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 1e9, maxhp: 1e9, ...overrides },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const state = () => ({ combatLog: [], roundNum: 1 }) as unknown as CurrentCombatState;

/** The passive the artefact equips, cloned so no case mutates the shared definition. */
const mirrorHeart = (): Buff => structuredClone(stillwaterMirrorIII.buffs![0].buff);

const stacksOf = (entity: CombatEntity, name: string): number =>
  entity.buffs.filter((b) => b.name === name).reduce((total, b) => total + (b.stacks ?? 0), 0);

const strike = (source: CombatEntity, target: CombatEntity, power: number): void => {
  dealDamage(
    power,
    {},
    source,
    target,
    [],
    undefined,
    undefined,
    undefined,
    state(),
    undefined,
    [] as never,
    [],
    undefined,
    'p',
  );
};

/** Lands `power` on a Mirror Heart holder carrying `barrier`, and reports both counters. */
const takeBlow = (power: number, barrier: number): { light: number; silver: number } => {
  const target = makeEntity({ barrier, maxbarrier: Math.max(barrier, 1) }, [mirrorHeart()]);
  strike(makeEntity(), target, power);
  return {
    light: stacksOf(target, 'Gathered Light'),
    silver: stacksOf(target, 'Quenched Silver'),
  };
};

describe('Stillwater Mirror: Mirror Heart sorts blows into its two counters', () => {
  it('banks Gathered Light when the guard stops the blow dead', () => {
    expect(takeBlow(100, 500)).toEqual({ light: 1, silver: 0 });
  });

  it('banks Quenched Silver when the target has no guard at all', () => {
    expect(takeBlow(100, 0)).toEqual({ light: 0, silver: 1 });
  });

  it('banks Quenched Silver, not Gathered Light, when the guard only partly covers the blow', () => {
    // 100 damage into 40 barrier leaves 60 for health, so the blow reached it.
    expect(takeBlow(100, 40)).toEqual({ light: 0, silver: 1 });
  });

  it('counts a blow the guard exactly covers as Gathered Light', () => {
    expect(takeBlow(100, 100)).toEqual({ light: 1, silver: 0 });
  });

  it('never banks both counters for one blow', () => {
    for (const barrier of [0, 1, 40, 99, 100, 101, 500]) {
      const { light, silver } = takeBlow(100, barrier);
      expect(light + silver).toBe(1);
    }
  });

  it('reads temporary health as a blow stopped, not a blow landed', () => {
    const target = makeEntity({ barrier: 0, temphp: 500 }, [mirrorHeart()]);
    strike(makeEntity(), target, 100);
    expect(stacksOf(target, 'Gathered Light')).toBe(1);
    expect(stacksOf(target, 'Quenched Silver')).toBe(0);
  });

  it('accumulates across blows, so a mixed bout fills both counters', () => {
    const source = makeEntity();
    // The guard covers the first blow and is spent doing it, so the second lands.
    const target = makeEntity({ barrier: 100, maxbarrier: 100 }, [mirrorHeart()]);
    strike(source, target, 100);
    strike(source, target, 100);
    expect(stacksOf(target, 'Gathered Light')).toBe(1);
    expect(stacksOf(target, 'Quenched Silver')).toBe(1);
  });

  it('stacks the same counter when the same outcome repeats', () => {
    const source = makeEntity();
    const target = makeEntity({ barrier: 1000, maxbarrier: 1000 }, [mirrorHeart()]);
    for (let i = 0; i < 3; i++) strike(source, target, 100);
    expect(stacksOf(target, 'Gathered Light')).toBe(3);
    expect(stacksOf(target, 'Quenched Silver')).toBe(0);
  });
});

/** Self-side pipeline coverage for issue #10052. */
describe('Stillwater Mirror: Mirror Heart also splits the self-side pipeline (issue #10052)', () => {
  /** Drop `power` of `damageType` on a Mirror Heart holder with `barrier`. */
  const selfTake = (
    power: number,
    barrier: number,
    damageType: 'normal' | 'corrupt' = 'normal',
  ): { light: number; silver: number; source: CombatEntity } => {
    const source = makeEntity({ barrier, maxbarrier: Math.max(barrier, 1) }, [mirrorHeart()]);
    const target = makeEntity();
    damageSelf(
      power,
      {},
      source,
      target,
      damageType === 'normal' ? undefined : damageType,
      state(),
      'test',
      undefined,
      undefined,
      [],
      undefined,
      undefined,
      'p',
    );
    return {
      light: stacksOf(source, 'Gathered Light'),
      silver: stacksOf(source, 'Quenched Silver'),
      source,
    };
  };

  it('banks Quenched Silver when a normal self-tick reaches health', () => {
    const result = selfTake(100, 0);
    expect(result.light).toBe(0);
    expect(result.silver).toBe(1);
  });

  it('banks Gathered Light when a normal self-tick is fully absorbed by barrier', () => {
    const result = selfTake(100, 500);
    expect(result.light).toBe(1);
    expect(result.silver).toBe(0);
  });

  it('banks Quenched Silver when a corrupt self-tick reaches health (shadow sickness)', () => {
    const result = selfTake(100, 0, 'corrupt');
    expect(result.light).toBe(0);
    expect(result.silver).toBe(1);
  });

  it('banks Gathered Light when a corrupt self-tick is fully absorbed by barrier', () => {
    const result = selfTake(100, 500, 'corrupt');
    expect(result.light).toBe(1);
    expect(result.silver).toBe(0);
  });

  it('never banks both counters for one self-tick', () => {
    for (const barrier of [0, 40, 99, 100, 500]) {
      for (const dt of ['normal', 'corrupt'] as const) {
        const { light, silver } = selfTake(100, barrier, dt);
        expect(light + silver, `barrier=${barrier} dt=${dt}`).toBe(1);
      }
    }
  });
});

describe('Stillwater Mirror: the counters feed opposite halves of one repeating slot', () => {
  const slotsOf = (item: typeof stillwaterMirrorIII) => item.techniques;

  it('gives every slot the same damage-and-barrier strike', () => {
    for (const item of [stillwaterMirrorIII, stillwaterMirrorIV]) {
      for (const slot of slotsOf(item)) {
        expect(slot.effects.map((e) => e.kind)).toEqual(['damage', 'barrier']);
      }
    }
    expect(slotsOf(stillwaterMirrorIII)).toHaveLength(5);
    expect(slotsOf(stillwaterMirrorIV)).toHaveLength(6);
  });

  it('scales damage on Gathered Light and barrier on Quenched Silver, never crossed', () => {
    const [damage, barrier] = slotsOf(stillwaterMirrorIII)[0].effects;
    if (damage.kind !== 'damage' || barrier.kind !== 'barrier') throw new Error('slot shape');
    expect(damage.amount.customScaling?.scaling).toBe('Gathered Light');
    expect(barrier.amount.customScaling?.scaling).toBe('Quenched Silver');
  });

  it('halves both counters at the end of a round rather than clearing them', () => {
    const heart = mirrorHeart();
    const light = heart.triggeredBuffEffects!.find((t) => t.trigger === 'blockDamage')!.effects[0];
    const silver = heart.triggeredBuffEffects!.find((t) => t.trigger === 'takeDamage')!.effects[0];
    if (light.kind !== 'buffSelf' || silver.kind !== 'buffSelf') throw new Error('effect shape');
    for (const buff of [light.buff, silver.buff]) {
      if (!('name' in buff)) throw new Error('expected concrete buff');
      expect(buff.onRoundEffects).toEqual([
        { kind: 'multiply', amount: { value: -0.5, stat: undefined, upgradeKey: 'retain' } },
      ]);
    }
  });

  it('gives each item its own counter buffs, so one harmony walk cannot reach another', () => {
    /** The two counters a mirror's Mirror Heart grants, in trigger order. */
    const countersOf = (item: typeof stillwaterMirrorIII): Buff[] =>
      item.buffs![0].buff.triggeredBuffEffects!.map((entry) => {
        const [effect] = entry.effects;
        if (effect.kind !== 'buffSelf') throw new Error('expected a buffSelf counter grant');
        if (!('name' in effect.buff)) throw new Error('expected concrete buff');
        return effect.buff;
      });

    const a = countersOf(stillwaterMirrorIII);
    const b = countersOf(stillwaterMirrorIV);
    expect(a.map((c) => c.name)).toEqual(b.map((c) => c.name));
    for (let i = 0; i < a.length; i++) {
      expect(a[i]).not.toBe(b[i]);
      expect(a[i].onRoundEffects).toBeDefined();
      expect(a[i].onRoundEffects).not.toBe(b[i].onRoundEffects);
    }
    // The two counters on one mirror must not share an array either, or a single
    // retention upgrade would land on whichever the walk reached first.
    expect(a[0].onRoundEffects).not.toBe(a[1].onRoundEffects);
  });
});

describe('Prismatic Tide Mirror: healing on a full block', () => {
  it('heals the holder when a hit is fully blocked and still grants Gathered Light', () => {
    const target = makeEntity(
      { hp: 1000, maxhp: 2000, artefactpower: 1000, barrier: 500, maxbarrier: 500 },
      [structuredClone(prismaticTideMirror.buffs![0].buff)],
    );
    const source = makeEntity();
    strike(source, target, 100);
    expect(target.stats.hp).toBe(1050);
    expect(stacksOf(target, 'Gathered Light')).toBe(1);
    expect(source.stats.hp).toBe(1e9);
  });

  it('does not heal when damage reaches health', () => {
    const target = makeEntity(
      { hp: 1000, maxhp: 2000, artefactpower: 1000, barrier: 40, maxbarrier: 500 },
      [structuredClone(prismaticTideMirror.buffs![0].buff)],
    );
    strike(makeEntity(), target, 100);
    expect(target.stats.hp).toBe(940);
    expect(stacksOf(target, 'Quenched Silver')).toBe(1);
  });
});

describe('Stillwater Mirror: sublime harmonies', () => {
  it('keeps the arena Sublime tier at Core Formation and adds a Life Flourishing successor', () => {
    expect(Object.keys(stillwaterMirrorSMap)).toEqual(['coreFormation']);
    expect(
      [...stillwaterMirrors, ...prismaticTideMirrors].filter((m) => m.rarity === 'incandescent'),
    ).toEqual([stillwaterMirrorIVS, prismaticTideMirrorS]);
  });

  it('carries harmonies on Sublime variants and their reforge upgrades', () => {
    for (const item of [...stillwaterMirrors, ...prismaticTideMirrors]) {
      expect(Boolean(item.upgradeHarmonies)).toBe(
        item.rarity === 'incandescent' || item.upgradedFrom !== undefined,
      );
    }
  });

  it('splits Prismatic Tide Mirror barrier and healing across different harmonies', () => {
    expect(prismaticTideMirrorS.upgradeHarmonies?.alchemical?.upgradeKey).toBe('barrier');
    expect(prismaticTideMirrorS.upgradeHarmonies?.enhancingEcho?.upgradeKey).toBe(
      'mirrorHeartHealing',
    );
  });

  it('maps every harmony to an upgradeKey the item actually tags', () => {
    const tagged = collectItemUpgradeKeys(stillwaterMirrorIVS);
    const mapped = Object.values(stillwaterMirrorIVS.upgradeHarmonies!)
      .flat()
      .map((u) => u.upgradeKey);
    expect(mapped.sort()).toEqual(
      ['barrier', 'damage', 'lightStacks', 'retain', 'silverStacks'].sort(),
    );
    for (const key of mapped) {
      expect(tagged.has(key)).toBe(true);
    }
  });

  it('keeps the retention step from ever inverting the round-end loss', () => {
    const retain = stillwaterMirrorIVS.upgradeHarmonies!.eccentricDecree!;
    // -0.5 shed per round, trimmed by `change` every `threshold` quality. Quality
    // would have to reach 5 x 13 before the loss became a gain, far past any craft.
    expect(retain.change).toBeGreaterThan(0);
    expect(retain.threshold * Math.ceil(0.5 / retain.change)).toBeGreaterThan(50);
  });
});
