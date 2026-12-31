import { jadeSeedJarMap, jadeSeedJarMapS } from '../data/items/battleTreasures/jadeSeedJar';
import {
  coagulatingCupMap,
  coagulatingCupMapS,
} from '../data/items/battleTreasures/coagulatingCup';
import {
  copperStormVaneMap,
  copperStormVaneMapS,
} from '../data/items/battleTreasures/copperStormVane';
import { marchingFistDrumMap } from '../data/items/battleTreasures/marchingFistDrum';
import { stormsteelRackMap } from '../data/items/battleTreasures/stormsteelRack';
import { turningSunDialMap } from '../data/items/battleTreasures/turningSunDial';
import { purifyingCenserMap } from '../data/items/battleTreasures/purifyingCenser';
import { wardStakesMap } from '../data/items/battleTreasures/wardStakes';
import { barrierSiphonSealMap } from '../data/items/battleTreasures/barrierSiphonSeal';
import {
  impactCatcherJarMapS,
  impactCatcherJarMap,
} from '../data/items/battleTreasures/impactCatcherJar';
import { returningPulseLanternMap } from '../data/items/battleTreasures/returningPulseLantern';
import { purgingNeedleCaseMap } from '../data/items/battleTreasures/purgingNeedleCase';
import { concordanceLensMap } from '../data/items/battleTreasures/concordanceLens';
import { retreatingCraneFigurineMap } from '../data/items/battleTreasures/retreatingCraneFigurine';
import { anchoringTripod } from '../data/items/battleTreasures/anchoringTripod';
import { bloodweftBanner } from '../data/items/battleTreasures/bloodweftBanner';
import { hookedBronzeKite } from '../data/items/battleTreasures/hookedBronzeKite';
import { huntersCompass } from '../data/items/battleTreasures/huntersCompass';
import { lastLightPearl } from '../data/items/battleTreasures/lastLightPearl';
import { marrowguardGong } from '../data/items/battleTreasures/marrowguardGong';
import { mercyBell } from '../data/items/battleTreasures/mercyBell';
import { moonwellBasin } from '../data/items/battleTreasures/moonwellBasin';
import { mulchBrazier } from '../data/items/battleTreasures/mulchBrazier';
import { puppetRelaySpindle } from '../data/items/battleTreasures/puppetRelaySpindle';
import { rallyStandard } from '../data/items/battleTreasures/rallyStandard';
import { resonanceChime } from '../data/items/battleTreasures/resonanceChime';
import { rimeLamp } from '../data/items/battleTreasures/rimeLamp';
import { siegebreakerHammer } from '../data/items/battleTreasures/siegebreakerHammer';
import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleArtEffect } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import type { BattleActor, EffectContext } from '../types/battleSimulation';
import type { BattleTreasureItem } from '../types/item';
import type { Realm } from '../types/realm';
import { BattleSimulation } from './simulation';
import { createBattleStart, replayBattle } from './replay';
import { realmAttributes } from './rules';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { expandedBattleTreasures } from '../data/items/battleTreasures/battleTreasures';
import { boundPuppet } from '../data/battleArts/summons/boundPuppet';

import { applyHarmonyAugment } from '../util/harmonyAugment';
import { describeBattleTreasure } from './describeTreasure';
import {
  battleTreasureSlots,
  reconcileBattleTreasures,
  resolveOwnedBattleTreasures,
} from './treasures';

const flat = (value: number) => ({ value, stat: undefined });
const idle: BattleArt = {
  name: 'Wait',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'protector',
  castTime: 0.1,
  cooldown: 0,
  targetting: { target: 'self' },
  effects: [],
};
const martial = (resource?: string, extras: BattleArtEffect[] = []): BattleArt => ({
  ...idle,
  name: resource ? 'Build ' + resource : 'Strike',
  school: resource ? (battleBuffMap[resource].school ?? 'none') : 'none',
  castTime: 0.1,
  cooldown: 0.8,
  targetting: { target: 'enemy', range: 'far', count: 1 },
  effects: [
    { kind: 'damage', amount: flat(1) },
    ...(resource
      ? [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: battleBuffMap[resource],
            amount: flat(2),
          } satisfies BattleArtEffect,
        ]
      : []),
    ...extras,
  ],
});
const special = (resource: string): BattleArt => ({
  ...idle,
  name: 'Spend ' + resource,
  type: 'special',
  targetting: { target: 'enemy', range: 'far', count: 1 },
  costs: [{ resource, amount: flat(4) }],
  effects: [{ kind: 'damage', amount: flat(1) }],
});

function fixture(
  treasures: BattleTreasureItem[],
  loadouts: BattleUnitDefinition['arts'][] = [{ martial: idle }, { martial: idle }],
  realm: Realm = 'qiCondensation',
  enemyArt = idle,
) {
  const stats = realmAttributes(realm);
  const roster: BattleRosterUnit[] = loadouts.map((arts, index) => ({
    id: String(index),
    source: 'sectMember',
    sourceId: String(index),
    availability: 'available',
    knownArts: Object.values(arts).flatMap((art) => (art ? [art.name] : [])),
    unlockedSlots: ['martial', 'special', 'finisher'],
    unit: {
      name: String(index),
      realm,
      primarySchool: 'none',
      image: {},
      stats: { ...stats, speed: 0 },
      arts,
    },
  }));
  const encounter = {
    name: 'Fixture',
    description: '',
    background: '',
    width: 20,
    depth: 20,
    capacity: roster.length,
    deploymentArea: { x: 0, y: 0, width: 8, depth: 18 },
    enemies: [{ unit: 'enemy', position: { x: 5, y: 2 } }],
  };
  const formation = {
    name: 'Fixture',
    treasures: treasures.map((item) => item.name),
    units: roster.map((entry, index) => ({
      rosterUnitId: entry.id,
      position: { x: 2, y: 2 + index * 1.1 },
    })),
  };
  const catalogue = {
    arts: {},
    buffs: battleBuffMap,
    treasures: Object.fromEntries(treasures.map((item) => [item.name, item])),
    enemies: {
      enemy: {
        name: 'Enemy',
        realm,
        primarySchool: 'none',
        image: {},
        stats: { ...stats, maxhp: stats.maxhp * 100, speed: 0 },
        arts: { martial: enemyArt },
      } satisfies BattleUnitDefinition,
    },
  };
  const initial = createBattleStart(catalogue, encounter, roster, formation, 42);
  const simulation = replayBattle(catalogue, initial);
  const actors = simulation.state.actors.filter((actor) => actor.side === 'ally');
  const enemy = simulation.state.actors.find((actor) => actor.side === 'enemy');
  if (!enemy) throw new Error('Missing enemy');
  return { simulation, actors, enemy, stats, catalogue, initial, roster, formation, encounter };
}
const stacks = (actor: BattleActor, resource: string) => actor.resources[resource]?.stacks ?? 0;
const set = (actor: BattleActor, resource: string, amount: number) => {
  actor.resources[resource] = { stacks: amount, variables: {} };
};
const enemyAttack = (coefficient = 0.2): BattleArt => ({
  ...martial(),
  name: 'Enemy Attack',
  effects: [{ kind: 'damage', amount: { value: coefficient, stat: 'power' } }],
});

describe('whole battle resource counts', () => {
  it('floors gains after Martial bonuses and stack caps', () => {
    const buff = { ...battleBuffMap.Hoarfrost, maxStacks: flat(5.8) };
    const art: BattleArt = {
      ...idle,
      name: 'Build whole resources',
      school: buff.school ?? 'none',
      cooldown: 100,
      effects: [
        {
          kind: 'createBuff',
          buff: {
            name: 'Resource gain bonus',
            icon: '',
            canStack: false,
            stats: { martialResourceGain: flat(50) },
          },
          amount: flat(1),
        },
        { kind: 'createBuff', buff, amount: flat(2.5) },
      ],
    };
    const f = fixture([], [{ martial: art }]);
    f.simulation.catalogue.buffs = { ...battleBuffMap, [buff.name]: buff };
    f.simulation.advance(0.2);
    expect(stacks(f.actors[0], buff.name)).toBe(3);
    f.actors[0].cooldowns[art.name] = 0;
    f.simulation.advance(1);
    expect(stacks(f.actors[0], buff.name)).toBe(5);
    expect(f.actors[0].statistics.resourcesBuilt).toBe(5);
  });

  it('floors resource payments and records only whole stacks consumed', () => {
    const art: BattleArt = {
      ...idle,
      name: 'Pay whole resources',
      cooldown: 100,
      costs: [{ resource: 'Hoarfrost', amount: flat(1.8) }],
      effects: [{ kind: 'createBuff', buff: battleBuffMap.Frostbite, amount: flat(1) }],
    };
    const f = fixture([], [{ martial: art }]);
    set(f.actors[0], 'Hoarfrost', 1);
    f.simulation.advance(0.2);
    expect(stacks(f.actors[0], 'Hoarfrost')).toBe(0);
    expect(f.actors[0].statistics.resourcesSpent).toBe(1);
  });

  it('keeps source attribution whole when spending and cleansing mixed sources', () => {
    const art: BattleArt = {
      ...idle,
      name: 'Consume whole resources',
      cooldown: 100,
      effects: [{ kind: 'consumeBuff', buff: 'Frostbite', amount: flat(1.8) }],
    };
    const f = fixture([], [{ martial: art }]);
    const target = f.actors[0];
    const context: EffectContext = {
      caster: target.id,
      origin: target.id,
      target: target.id,
      art,
      release: 1,
      random: 1,
      consumed: 0,
      values: {},
      event: {},
      excludedCharge: [],
      visited: [],
    };
    target.resources.Frostbite = {
      stacks: 4,
      sources: {
        [target.id]: { stacks: 2, context },
        [f.enemy.id]: { stacks: 2, context: { ...context, caster: f.enemy.id } },
      },
    };
    f.simulation.advance(0.2);
    const resource = target.resources.Frostbite;
    expect(resource.stacks).toBe(3);
    expect(Object.values(resource.sources ?? {}).map((source) => source.stacks)).toEqual([2, 1]);
    target.definition = {
      ...target.definition,
      arts: {
        martial: {
          ...art,
          name: 'Cleanse whole resources',
          effects: [{ kind: 'cleanse', amount: flat(2) }],
        },
      },
    };
    f.simulation.advance(1);
    expect(resource.stacks).toBe(2);
    expect(target.statistics.resourcesSpent).toBe(1);
  });
});

describe('data-defined battle treasures in the shared simulation', () => {
  it('runs an anonymous data-only treasure without a registered family or runtime handler', () => {
    const item: BattleTreasureItem = {
      kind: 'battle_treasure',
      name: 'Anonymous data',
      icon: '',
      description: '',
      realm: 'any',
      rarity: 'empowered',
      stacks: 1,
      colour: '#fff',
      targetting: { target: 'ally', range: 'far', count: 1 },
      triggeredEffects: [
        {
          trigger: 'martialReleased',
          cooldown: 2,
          effects: [{ kind: 'grantResource', resource: 'Bloom Sap', amount: flat(1.5) }],
        },
      ],
    };
    const f = fixture([item], [{ martial: martial() }, { martial: idle }]);
    f.actors[1].hp /= 2;
    f.simulation.advance(4);
    expect(stacks(f.actors[1], 'Bloom Sap')).toBeGreaterThan(0);
    expect(Number.isInteger(stacks(f.actors[1], 'Bloom Sap'))).toBe(true);
    expect(f.actors[1].statistics.healing).toBeGreaterThan(0);
  });

  it('stores every expanded treasure as ordinary effects and serializable item data', () => {
    for (const item of expandedBattleTreasures) {
      expect('program' in item).toBe(false);
      expect(
        item.triggeredEffects?.length ||
          item.intervalEffects?.length ||
          item.conditionalStats?.length,
      ).toBeTruthy();
      expect(structuredClone(item)).toEqual(item);
    }
  });

  it.each([
    ['jadeSeedJar', jadeSeedJarMap.meridianOpening, 'Bloom Sap', 'Bloom Sap', 'meridianOpening'],
    [
      'coagulatingCup',
      coagulatingCupMap.coreFormation,
      'Vital Reserve',
      'Vital Reserve',
      'coreFormation',
    ],
    [
      'copperStormVane',
      copperStormVaneMap.coreFormation,
      'Storm Canopy',
      'Solar Crown',
      'coreFormation',
    ],
  ] satisfies [string, BattleTreasureItem, string, string, Realm][])(
    '%s grants bonuses without spending the giver resources or requiring a receiver loadout',
    (_id, item, input, output, realm) => {
      const f = fixture([item], [{ martial: martial(input) }, { martial: idle }], realm);
      const control = fixture([], [{ martial: martial(input) }, { martial: idle }], realm);
      f.simulation.advance(6);
      control.simulation.advance(6);
      expect(stacks(f.actors[0], input)).toBe(stacks(control.actors[0], input));
      expect(stacks(f.actors[1], output)).toBeGreaterThan(0);
      expect(f.actors[1].definition.arts.special).toBeUndefined();
    },
  );

  it.each([2, 6])(
    'adds Sap to every native Blossom pool in a party of %i without quadratic generation',
    (size) => {
      const loadouts = Array.from({ length: size }, () => ({ martial: martial('Bloom Sap') }));
      const item = jadeSeedJarMap.qiCondensation;
      const f = fixture([item], loadouts),
        control = fixture([], loadouts);
      f.simulation.advance(10);
      control.simulation.advance(10);
      let extra = 0;
      for (const [index, actor] of f.actors.entries()) {
        const bonus = stacks(actor, 'Bloom Sap') - stacks(control.actors[index], 'Bloom Sap');
        expect(bonus).toBeGreaterThan(0);
        expect(bonus).toBeLessThanOrEqual(9.0001);
        extra += bonus;
      }
      expect(extra).toBeLessThanOrEqual(size * 9.0001);
    },
  );

  it('lets a gifted Sap holder use its healing passive with no matching Martial or Special', () => {
    const f = fixture(
      [jadeSeedJarMap.qiCondensation],
      [{ martial: martial('Bloom Sap') }, { martial: martial('Hoarfrost') }],
    );
    f.actors[1].hp /= 2;
    f.simulation.advance(6);
    expect(stacks(f.actors[1], 'Bloom Sap')).toBeGreaterThan(0);
    expect(f.actors[1].statistics.healing).toBeGreaterThan(0);
  });

  it('respects the giver range without creating an alternative targeting system', () => {
    const f = fixture(
      [jadeSeedJarMap.qiCondensation],
      [{ martial: martial('Bloom Sap') }, { martial: idle }],
    );
    f.actors[1].position = { x: 18, y: 18 };
    f.simulation.advance(6);
    expect(stacks(f.actors[1], 'Bloom Sap')).toBe(0);
  });

  it('grants to native Cadence builders without a Special and retains the per-recipient bound', () => {
    const f = fixture(
      [marchingFistDrumMap.qiCondensation],
      [{ martial: martial('Hoarfrost'), special: special('Hoarfrost') }, { martial: idle }],
    );
    f.simulation.advance(10);
    expect(stacks(f.actors[1], 'War Cadence')).toBeGreaterThan(4);
    expect(stacks(f.actors[1], 'War Cadence')).toBeLessThanOrEqual(9.5001);
  });

  it.each([2, 6])(
    'bounds concentrated resource grants per recipient for %i Special users',
    (size) => {
      const f = fixture(
        [marchingFistDrumMap.qiCondensation],
        Array.from({ length: size }, () => ({
          martial: martial('Hoarfrost'),
          special: special('Hoarfrost'),
        })),
      );
      f.simulation.advance(10);
      for (const actor of f.actors)
        expect(stacks(actor, 'War Cadence')).toBeLessThanOrEqual(9.5001);
    },
  );

  it.each([
    ['stormsteelRack', stormsteelRackMap.coreFormation, 'Edge Directives', 'Hoarfrost'],
    ['turningSunDial', turningSunDialMap.coreFormation, 'Solar Crown', 'Lunar Shroud'],
  ] satisfies [string, BattleTreasureItem, string, string][])(
    '%s delivers a queued gift while respecting the shared burst limit',
    (_id, item, input, output) => {
      const f = fixture(
        [item],
        [{ martial: idle, special: special(input) }, { martial: idle }],
        'coreFormation',
      );
      set(f.actors[0], input, 4);
      f.simulation.advance(0.14);
      const early = stacks(f.actors[1], output);
      expect(early).toBeGreaterThan(0);
      expect(Number.isInteger(early)).toBe(true);
      expect(early).toBeLessThanOrEqual(3.0001);
      f.simulation.advance(2);
      expect(stacks(f.actors[1], output)).toBe(4);
    },
  );

  it('generates Lunar Shroud from holding Barrier without consuming it', () => {
    const f = fixture([moonwellBasin]);
    f.actors[0].barrier = f.stats.power;
    f.simulation.advance(6.1);
    expect(stacks(f.actors[0], 'Lunar Shroud')).toBe(6);
    expect(f.actors[0].barrier).toBe(f.stats.power);
    expect(stacks(f.actors[1], 'Lunar Shroud')).toBe(0);
  });

  it('uses an owner reaction and a paid resource effect for damaged puppets', () => {
    const f = fixture([puppetRelaySpindle], undefined, 'qiCondensation', enemyAttack());
    const owner = f.actors[0];
    set(owner, 'Puppet Writs', 1);
    const puppet: BattleActor = {
      ...structuredClone(owner),
      id: 99,
      ownerId: owner.id,
      creation: boundPuppet,
      position: { x: 4, y: 2 },
      hp: f.stats.maxhp,
      maxhp: f.stats.maxhp,
    };
    f.simulation.state.actors.push(puppet);
    f.simulation.advance(0.4);
    expect(stacks(owner, 'Puppet Writs')).toBe(0);
    expect(stacks(f.actors[1], 'Vital Reserve')).toBe(2);
    f.simulation.advance(2);
    expect(stacks(f.actors[1], 'Vital Reserve')).toBe(2);
  });

  it('recycles enemy-killed creations while leaving their owners alive', () => {
    const f = fixture([mulchBrazier], undefined, 'qiCondensation', enemyAttack());
    const owner = f.actors[0];
    const creation: BattleActor = {
      ...structuredClone(owner),
      id: 99,
      ownerId: owner.id,
      creation: boundPuppet,
      position: { x: 4, y: 2 },
      hp: 1,
      maxhp: 1,
    };
    f.simulation.state.actors.push(creation);
    f.simulation.advance(0.4);
    expect(creation.defeated).toBe(true);
    expect(owner.hp).toBeGreaterThan(0);
    expect(f.actors.reduce((sum, actor) => sum + stacks(actor, 'Grave Mulch'), 0)).toBe(2);
  });

  it('uses a timed mark buff for cooperative Rime hits and enemy immunity', () => {
    const f = fixture([rimeLamp], [{ martial: martial('Hoarfrost') }, { martial: idle }]);
    set(f.actors[0], 'Hoarfrost', 5);
    set(f.enemy, 'Frostbite', 10);
    f.simulation.advance(1);
    expect(f.enemy.stunUntil).toBe(0);
    f.actors[1].definition.arts.martial = martial();
    f.actors[1].nextAction = 0;
    f.simulation.advance(0.5);
    expect(stacks(f.enemy, 'Frostbite')).toBe(8);
    expect(f.enemy.stunUntil).toBeGreaterThan(f.simulation.time);
    f.simulation.advance(2);
    expect(stacks(f.enemy, 'Frostbite')).toBe(8);
  });

  it('cleanses resource-backed afflictions and heals only after successful removal', () => {
    const f = fixture([purifyingCenserMap.qiCondensation]);
    const target = f.actors[0];
    target.hp = f.stats.maxhp / 2;
    const context: EffectContext = {
      caster: f.enemy.id,
      origin: f.enemy.id,
      target: target.id,
      art: idle,
      release: 1,
      random: 1,
      consumed: 0,
      values: {},
      event: {},
      excludedCharge: [],
      visited: [],
    };
    target.resources.Frostbite = {
      stacks: 1,
      variables: {},
      sources: { [f.enemy.id]: { stacks: 1, context } },
    };
    const expected = target.hp + Math.floor(f.stats.power * 0.3);
    f.simulation.advance(4.1);
    expect(stacks(target, 'Frostbite')).toBe(0);
    expect(target.hp).toBeCloseTo(expected);
    f.simulation.advance(4);
    expect(target.hp).toBeCloseTo(expected);
  });

  it('opens once and transfers only existing enemy Barrier using standard effects', () => {
    const ward = fixture([wardStakesMap.qiCondensation]);
    ward.simulation.advance(0.1);
    expect(ward.actors[0].barrier).toBe(Math.floor(ward.stats.maxbarrier * 0.3));
    ward.actors[0].barrier = 0;
    ward.simulation.advance(1);
    expect(ward.actors[0].barrier).toBe(0);
    const siphon = fixture([barrierSiphonSealMap.coreFormation], undefined, 'coreFormation');
    siphon.enemy.barrier = 100;
    siphon.simulation.advance(3.1);
    expect(siphon.enemy.barrier).toBe(0);
    expect(siphon.actors.reduce((sum, actor) => sum + actor.barrier, 0)).toBe(100);
  });

  it('caps actual harmony effects and still excludes duplicate treasure families', () => {
    const item = structuredClone(impactCatcherJarMapS.coreFormation);
    item.harmonyAugment = { type: 'forge', quality: 1000 };
    applyHarmonyAugment(item);
    const f = fixture([item], undefined, 'coreFormation', enemyAttack(1));
    f.actors[0].barrier = f.stats.maxbarrier;
    f.simulation.advance(0.3);
    expect(f.actors[0].statuses[0]?.stats?.damageReduction?.value).toBe(35);
    const ordinary = impactCatcherJarMap.coreFormation;
    const formation = { name: 'Duplicate', units: [], treasures: [ordinary.name, item.name] };
    expect(reconcileBattleTreasures(formation, [ordinary, item]).treasures).toEqual([
      ordinary.name,
      '',
    ]);
    expect(() =>
      battleTreasureSlots({ [ordinary.name]: ordinary, [item.name]: item }, formation.treasures),
    ).toThrow();
  });

  it('keeps the chosen harmony copy and replay state deterministic', () => {
    const item = structuredClone(jadeSeedJarMapS.coreFormation);
    item.harmonyAugment = { type: 'alchemical', quality: 8 };
    applyHarmonyAugment(item);
    const f = fixture(
      [item],
      [{ martial: martial('Bloom Sap') }, { martial: idle }],
      'coreFormation',
    );
    const formation = { ...f.formation, treasureAugments: { [item.name]: item.harmonyAugment } };
    const selected = resolveOwnedBattleTreasures(
      { [item.name]: jadeSeedJarMapS.coreFormation },
      formation,
      [item],
    );
    expect(selected[item.name]).toBe(item);
    f.simulation.advance(5);
    const restored = new BattleSimulation(f.catalogue, f.simulation.snapshot());
    restored.advance(5);
    f.simulation.advance(5);
    expect(restored.snapshot()).toEqual(f.simulation.snapshot());
    const replay = replayBattle(f.catalogue, f.initial);
    replay.advance(5);
    replay.advance(5);
    expect(replay.snapshot()).toEqual(f.simulation.snapshot());
  });

  it.each([
    ['jadeSeedJar', jadeSeedJarMapS, 'Bloom Sap', 'Bloom Sap'],
    ['coagulatingCup', coagulatingCupMapS, 'Vital Reserve', 'Vital Reserve'],
    ['copperStormVane', copperStormVaneMapS, 'Storm Canopy', 'Solar Crown'],
  ] satisfies [string, typeof jadeSeedJarMapS, string, string][])(
    '%s improves resource generation without adding protection, including old harmony copies',
    (_id, variants, input, output) => {
      for (const item of Object.values(variants)) {
        expect(item.upgradeHarmonies?.alchemical?.upgradeKey).toBe('amount');
        expect(item.upgradeHarmonies?.resonance).toBeUndefined();
      }
      const base = variants.coreFormation;
      const alchemical = structuredClone(base);
      alchemical.harmonyAugment = { type: 'alchemical', quality: 8 };
      applyHarmonyAugment(alchemical);
      const resonance = structuredClone(base);
      resonance.harmonyAugment = { type: 'resonance', quality: 8 };
      applyHarmonyAugment(resonance);
      const excessive = structuredClone(base);
      excessive.harmonyAugment = { type: 'resonance', quality: 1000 };
      applyHarmonyAugment(excessive);
      const run = (item: BattleTreasureItem) => {
        const f = fixture(
          [item],
          [{ martial: martial(input) }, { martial: idle }],
          'coreFormation',
        );
        f.simulation.advance(0.3);
        return {
          received: stacks(f.actors[1], output),
          barrier: f.actors[1].barrier,
          power: f.stats.power,
        };
      };
      const ordinary = run(base);
      const abundant = run(alchemical);
      const protectedAlly = run(resonance);
      expect(abundant.received).toBeGreaterThan(ordinary.received);
      expect(abundant.barrier).toBe(0);
      expect(protectedAlly.received).toBe(ordinary.received);
      expect(protectedAlly.barrier).toBe(0);
      expect(run(excessive).barrier).toBe(0);
      const description = (item: BattleTreasureItem) =>
        describeBattleTreasure(item)
          .flatMap((section) => section.effects)
          .join(' ');
      expect(description(base)).not.toContain('barrier');
      expect(description(alchemical)).not.toContain('barrier');
      expect(description(resonance)).toBe(description(base));
      expect(description(resonance)).not.toContain('. and');
      expect(description(resonance)).not.toMatch(/[{};]/);
    },
  );

  it('generates Marrow from another ally Barrier without reacting to its own passive', () => {
    const ward: BattleArt = {
      ...idle,
      name: 'Friendly ward',
      cooldown: 100,
      targetting: { target: 'ally', range: 'far', count: 1 },
      effects: [{ kind: 'barrier', amount: { value: 0.6, stat: 'power' } }],
    };
    const f = fixture([marrowguardGong], [{ martial: ward }, { martial: idle }]);
    f.simulation.advance(6);
    expect(stacks(f.actors[1], 'Golden Marrow')).toBeCloseTo(1);
    expect(f.actors[1].barrier).toBeGreaterThan(f.stats.power * 0.6);
  });

  it('selects only one Burden healer for each sacrifice through a source-changing sequence', () => {
    const sacrifice: BattleArt = {
      ...idle,
      name: 'Sacrifice',
      cooldown: 100,
      effects: [{ kind: 'damageSelf', amount: { value: 0.1, stat: 'maxhp' } }],
    };
    const f = fixture(
      [bloodweftBanner],
      [{ martial: sacrifice }, { martial: idle }, { martial: idle }],
    );
    f.actors[0].hp = f.stats.maxhp / 2;
    set(f.actors[1], 'Crimson Burden', 4);
    set(f.actors[2], 'Crimson Burden', 4);
    f.simulation.advance(0.3);
    const sacrificePaid = Math.floor(f.stats.maxhp * 0.1);
    expect(f.actors[0].hp).toBeCloseTo(
      f.stats.maxhp / 2 - sacrificePaid + Math.floor(sacrificePaid * 0.2),
    );
    expect(f.actors[1].statistics.healing).toBeGreaterThan(0);
    expect(f.actors[2].statistics.healing).toBe(0);
  });

  it('counts team Martials for the lantern without generating incidental treasure Finisher Qi', () => {
    const loadouts = [{ martial: martial() }, { martial: martial() }, { martial: idle }];
    const f = fixture([returningPulseLanternMap.coreFormation], loadouts, 'coreFormation');
    const control = fixture([], loadouts, 'coreFormation');
    for (const run of [f, control]) {
      run.actors[2].hp /= 2;
      for (const actor of run.actors) actor.maxFinisherQi = 100;
      run.simulation.advance(6);
    }
    expect(f.actors[2].hp).toBeGreaterThan(control.actors[2].hp);
    for (const [index, actor] of f.actors.entries())
      expect(actor.finisherQi).toBeCloseTo(control.actors[index].finisherQi);
  });

  it('purges only temporary beneficial stacks and leaves permanent buffs and resources intact', () => {
    const freeSpecial: BattleArt = { ...martial(), type: 'special' };
    const f = fixture(
      [purgingNeedleCaseMap.qiCondensation],
      [{ martial: idle, special: freeSpecial }],
    );
    const context: EffectContext = {
      caster: f.enemy.id,
      origin: f.enemy.id,
      target: f.enemy.id,
      art: idle,
      release: 1,
      random: 1,
      consumed: 0,
      values: {},
      event: {},
      excludedCharge: [],
      visited: [],
    };
    const status = {
      id: 90,
      definition: { name: 'Temporary ward', icon: '', canStack: false },
      caster: f.enemy.id,
      stacks: 5,
      art: idle,
      expires: 100,
      nextTicks: [],
      variables: {},
      context,
    };
    f.enemy.statuses.push(status, {
      ...structuredClone(status),
      id: 91,
      definition: { name: 'Permanent ward', icon: '', canStack: false },
      expires: undefined,
    });
    set(f.enemy, 'Solar Crown', 10);
    f.simulation.advance(2);
    expect(status.stacks).toBe(3);
    expect(f.enemy.statuses.find((entry) => entry.id === 91)?.stacks).toBe(5);
    expect(stacks(f.enemy, 'Solar Crown')).toBe(10);
  });

  it('grants Lens Qi to the ally closest to a full Finisher', () => {
    const freeSpecial: BattleArt = { ...martial(), type: 'special' };
    const f = fixture(
      [concordanceLensMap.pillarCreation],
      [{ martial: idle, special: freeSpecial }, { martial: idle }],
      'pillarCreation',
    );
    for (const actor of f.actors) actor.maxFinisherQi = 100;
    f.actors[1].finisherQi = 50;
    f.simulation.advance(2);
    expect(f.actors[1].finisherQi).toBe(62);
  });

  it('expires the opening Rally buff and heals survivors on the first allied defeat', () => {
    const rally = fixture([rallyStandard]);
    rally.simulation.advance(0.1);
    expect(rally.actors[0].statuses[0]?.stats?.actionSpeed?.value).toBe(20);
    rally.simulation.advance(8.1);
    expect(rally.actors[0].statuses).toEqual([]);
    const mercy = fixture(
      [mercyBell],
      [{ martial: idle }, { martial: idle }, { martial: idle }],
      'qiCondensation',
      enemyAttack(),
    );
    mercy.actors[0].hp = 1;
    mercy.actors[0].position.x = 4;
    mercy.actors[1].hp /= 2;
    mercy.actors[2].hp /= 2;
    mercy.simulation.advance(0.3);
    expect(mercy.actors[0].defeated).toBe(true);
    expect(mercy.actors[1].hp).toBe(mercy.stats.maxhp / 2 + Math.floor(mercy.stats.maxhp * 0.25));
    expect(mercy.actors[2].hp).toBe(mercy.stats.maxhp / 2 + Math.floor(mercy.stats.maxhp * 0.25));
  });

  it('uses data-defined caster selection and damage type for the siege hammer', () => {
    const f = fixture([siegebreakerHammer]);
    f.actors[1].base.power *= 2;
    f.enemy.barrier = f.stats.maxbarrier;
    f.simulation.advance(5.1);
    expect(f.enemy.barrier).toBe(f.stats.maxbarrier - 2 * Math.floor(f.stats.power * 2 * 0.8));
  });

  it('applies the Compass conditional stat only when attacking an enemy creation', () => {
    const run = (equipped: boolean, creation: boolean) => {
      const f = fixture(equipped ? [huntersCompass] : [], [{ martial: enemyAttack(0.1) }]);
      let target = f.enemy;
      if (creation) {
        target = {
          ...structuredClone(f.enemy),
          id: 99,
          ownerId: f.enemy.id,
          creation: boundPuppet,
          position: { x: 3.5, y: 2 },
        };
        f.simulation.state.actors.push(target);
      }
      const before = target.hp;
      f.simulation.advance(0.3);
      return before - target.hp;
    };
    expect(run(true, false)).toBe(run(false, false));
    expect(run(true, true)).toBeGreaterThan(run(false, true));
  });

  it('waits for a preparation before spending the Tripod cooldown', () => {
    const f = fixture([anchoringTripod]);
    f.simulation.advance(3);
    expect(f.enemy.stunUntil).toBe(0);
    f.enemy.definition.arts.martial = { ...enemyAttack(), castTime: 5 };
    f.enemy.nextAction = 0;
    f.simulation.advance(0.3);
    expect(f.enemy.stunUntil).toBeGreaterThan(f.simulation.time);
    expect(f.enemy.cast).toBeDefined();
  });

  it('pulls from the frontmost ally position through ordinary targeting and movement', () => {
    const f = fixture([hookedBronzeKite]);
    f.actors[1].position = { x: 4, y: 2 };
    f.enemy.position = { x: 9, y: 2 };
    f.simulation.advance(4.1);
    expect(f.enemy.position.x).toBeCloseTo(7);
  });

  it('applies the Crane rescue once per unit and the Pearl rescue once per side', () => {
    const crane = fixture(
      [retreatingCraneFigurineMap.meridianOpening],
      undefined,
      'meridianOpening',
      enemyAttack(1),
    );
    crane.actors[0].position.x = 4;
    crane.actors[0].hp = crane.stats.maxhp * 0.4;
    crane.simulation.advance(0.3);
    expect(crane.actors[0].position.x).toBeLessThan(4);
    expect(crane.actors[0].barrier).toBe(Math.floor(crane.stats.power * 0.8));
    const pearl = fixture([lastLightPearl], undefined, 'qiCondensation', enemyAttack(1));
    pearl.actors[0].position.x = 4;
    pearl.actors[0].hp = pearl.stats.maxhp * 0.25;
    pearl.simulation.advance(0.3);
    const rescuedHealth =
      pearl.stats.maxhp * 0.25 - pearl.stats.power + Math.floor(pearl.stats.maxhp * 0.3);
    expect(pearl.actors[0].hp).toBeCloseTo(rescuedHealth);
    pearl.simulation.advance(1);
    expect(pearl.actors[0].hp).toBeCloseTo(rescuedHealth);
  });

  it('shares Finisher Qi through the Chime without recharging its own caster', () => {
    const finisher: BattleArt = {
      ...martial(),
      type: 'finisher',
      name: 'Release',
      finisher: { requiredQi: 100 },
    };
    const f = fixture(
      [resonanceChime],
      [{ martial: idle, finisher }, { martial: idle }, { martial: idle }],
    );
    for (const actor of f.actors) actor.maxFinisherQi = 100;
    f.actors[0].finisherQi = 100;
    f.actors[1].finisherQi = 30;
    f.actors[2].finisherQi = 50;
    f.simulation.advance(0.3);
    expect(f.actors[1].finisherQi).toBe(40);
    expect(f.actors[2].finisherQi).toBe(60);
    expect(f.actors[0].finisherQi).toBeLessThan(10);
  });
});
