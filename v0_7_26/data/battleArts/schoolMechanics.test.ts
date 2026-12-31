import { getBattleArtResource } from '../../battle/targetting';
import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleArtEffect, BattleSchool } from '../../types/battleArt';
import type { BattleArtLoadout, BattleRosterUnit } from '../../types/battle';
import { battleArts, battleArtMap } from './battleArts';
import { battleStackingBuffs, battleBuffMap } from './battleBuffs';
import { warCadence } from './fist/warCadence/warCadence';
import { bloomSap } from './blossom/bloomSap/bloomSap';
import { frostbite } from './cloud/sharedBuffs/frostbite';
import { hoarfrost } from './cloud/hoarfrost/hoarfrost';
import { bloodforgedStrength } from './blood/sharedBuffs/bloodforgedStrength';
import { crimsonBurden } from './blood/crimsonBurden/crimsonBurden';
import { vitalReserve } from './blood/vitalReserve/vitalReserve';
import { corruptingCut } from './blood/crimsonBurden/corruptingCut';
import {
  bloodforgeMantle,
  bloodforgeMantleBuff,
} from './blood/crimsonBurden/specials/bloodforgeMantle';
import { lastBreath } from './none/lifesaving/lastBreath';
import { BattleSimulation } from '../../battle/simulation';
import { battleSlots, defaultBattleLoadout } from '../../battle/content';
import { evaluateScaling } from '../../util/evaluateScaling';
const schools: (BattleSchool | 'none')[] = [
  'fist',
  'blood',
  'blossom',
  'weapon',
  'cloud',
  'celestial',
];
const art = (
  name: string,
  effects: BattleArtEffect[],
  extra: Partial<BattleArt> = {},
): BattleArt => ({
  name,
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'striker',
  castTime: 0.25,
  cooldown: 0,
  effects,
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
  },
  ...extra,
});
const idle = art('idle', [], {
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
  },
});
function scenario(arts: BattleArtLoadout, enemy: BattleArt = idle): BattleSimulation {
  const unit = {
    name: 'disciple',
    image: {},
    realm: 'qiCondensation' as const,
    primarySchool: arts.martial.school,
    arts,
    stats: { maxhp: 1000, power: 100, maxbarrier: 1000, speed: 2 },
  };
  const roster: BattleRosterUnit[] = [
    {
      id: 'owner',
      source: 'sectMember',
      sourceId: 'owner',
      unit,
      availability: 'available',
      knownArts: Object.keys(battleArtMap).concat(arts.martial.name),
      unlockedSlots: battleSlots,
    },
    {
      id: 'companion',
      source: 'sectMember',
      sourceId: 'companion',
      unit: { ...unit, arts: { martial: idle } },
      availability: 'available',
      knownArts: [idle.name],
      unlockedSlots: ['martial'],
    },
  ];
  const simulation = BattleSimulation.create(
    {
      arts: {
        ...battleArtMap,
        [idle.name]: idle,
        [arts.martial.name]: arts.martial,
      },
      buffs: battleBuffMap,
      enemies: {
        enemy: {
          ...unit,
          name: 'enemy',
          arts: { martial: enemy },
          stats: { ...unit.stats, maxhp: 100000, speed: 0 },
        },
      },
    },
    {
      name: 'core school test',
      description: '',
      background: '',
      width: 24,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 10, depth: 8 },
      capacity: 2,
      enemies: [{ unit: 'enemy', position: { x: 10, y: 4 } }],
    },
    roster,
    {
      name: '',
      treasures: [],
      units: [
        { rosterUnitId: 'owner', position: { x: 8, y: 4 } },
        { rosterUnitId: 'companion', position: { x: 7, y: 4.9 } },
      ],
    },
    42,
  );
  simulation.state.actors[1].hp = 250;
  return simulation;
}
describe('six core school redesign', () => {
  it.each([
    { stacks: 1, healing: 2.12 },
    { stacks: 8, healing: 16 },
    { stacks: 80, healing: 25 },
  ])(
    'keeps $stacks Vital Reserve stacks while limiting recovery to $healing per second',
    ({ stacks, healing }) => {
      const simulation = scenario({ martial: idle });
      const owner = simulation.state.actors[0];
      owner.hp = 500;
      owner.resources[vitalReserve.name] = { stacks, nextEffectAt: [1] };
      simulation.advance(1.1);
      expect(owner.hp).toBe(500 + healing);
      expect(owner.resources[vitalReserve.name].stacks).toBe(stacks);
      expect(simulation.getStatBonuses(owner.id)?.damageBoost).toBe(0);
    },
  );

  it.each([
    { stacks: 1, healing: 2 },
    { stacks: 6, healing: 12 },
    { stacks: 60, healing: 16 },
  ])(
    'transfers $healing of sacrificed Health with $stacks Crimson Burden stacks',
    ({ stacks, healing }) => {
      const simulation = scenario({
        martial: art('synthetic sacrifice', [
          {
            kind: 'damageSelf',
            amount: { value: 20, stat: undefined },
            damageType: 'true',
          },
        ]),
      });
      const [owner, ally] = simulation.state.actors;
      owner.resources[crimsonBurden.name] = { stacks };
      simulation.advance(0.3);
      expect(owner.hp).toBe(980);
      expect(ally.hp).toBe(250 + healing);
      expect(owner.resources[crimsonBurden.name].stacks).toBe(stacks);
      expect(simulation.getStatBonuses(owner.id)?.damageBoost).toBe(0);
    },
  );

  it.each([
    { barrier: 20, healing: 0 },
    { barrier: 10, healing: 8 },
  ])(
    'does not transfer sacrificed Barrier as Health when $barrier Barrier absorbs the hit',
    ({ barrier, healing }) => {
      const simulation = scenario({
        martial: art('synthetic shielded sacrifice', [
          { kind: 'damageSelf', amount: { value: 20, stat: undefined } },
        ]),
      });
      const [owner, ally] = simulation.state.actors;
      owner.resources[crimsonBurden.name] = { stacks: 60 };
      owner.barrier = barrier;
      simulation.advance(0.3);
      expect(owner.hp).toBe(1000 - (20 - barrier));
      expect(ally.hp).toBe(250 + healing);
    },
  );

  it('does not trigger Crimson Burden from enemy damage or heal a distant ally', () => {
    const incoming = scenario(
      { martial: idle },
      art('synthetic enemy hit', [{ kind: 'damage', amount: { value: 20, stat: undefined } }]),
    );
    incoming.state.actors[0].resources[crimsonBurden.name] = { stacks: 6 };
    incoming.advance(0.3);
    expect(incoming.state.actors[0].hp).toBe(980);
    expect(incoming.state.actors[1].hp).toBe(250);

    const distant = scenario({
      martial: art('synthetic distant sacrifice', [
        {
          kind: 'damageSelf',
          amount: { value: 20, stat: undefined },
          damageType: 'true',
        },
      ]),
    });
    distant.state.actors[0].resources[crimsonBurden.name] = { stacks: 6 };
    distant.state.actors[1].position = { x: 1, y: 1 };
    distant.advance(0.3);
    expect(distant.state.actors[1].hp).toBe(250);
  });

  it.each([
    { stacks: 14, damage: 28 },
    { stacks: 15, damage: 30 },
    { stacks: 150, damage: 30 },
  ])(
    'limits $stacks Bloodforged Strength stacks to $damage percent damage',
    ({ stacks, damage }) => {
      const simulation = scenario({ martial: idle });
      const owner = simulation.state.actors[0];
      owner.resources[bloodforgedStrength.name] = { stacks };
      expect(simulation.getStatBonuses(owner.id)?.damageBoost).toBe(damage);
      expect(owner.resources[bloodforgedStrength.name].stacks).toBe(stacks);
    },
  );

  it.each(['ally', 'selfOrAlly'] as const)(
    '%s controls whether the art can select its own caster',
    (target) => {
      const simulation = scenario({
        martial: art(
          'recipient selection',
          [
            {
              kind: 'heal',
              amount: { value: 100, stat: undefined },
            },
          ],
          {
            targetting: {
              target: target,
              range: 'far',
              count: 1,
              selection: 'closest',
            },
          },
        ),
      });
      const [owner, ally] = simulation.state.actors;
      owner.hp = 100;
      simulation.advance(0.3);
      expect(owner.hp).toBe(target === 'selfOrAlly' ? 200 : 100);
      expect(ally.hp).toBe(target === 'ally' ? 350 : 250);
    },
  );
  it.each([
    { target: 'ally', maxTargets: 3, ownerStacks: 0, allyStacks: 2 },
    { target: 'selfOrAlly', maxTargets: 3, ownerStacks: 2, allyStacks: 2 },
    { target: 'ally', maxTargets: 1, ownerStacks: 0, allyStacks: 2 },
    { target: 'selfOrAlly', maxTargets: 1, ownerStacks: 2, allyStacks: 0 },
  ] as const)(
    '$target filters the caster before selecting up to $maxTargets recipients',
    ({ target, maxTargets, ownerStacks, allyStacks }) => {
      const simulation = scenario({
        martial: art(
          'area recipients',
          [
            {
              kind: 'createBuff',
              targetting: 'nearbyTargets',
              buff: warCadence,
              amount: { value: 2, stat: undefined },
            },
          ],
          {
            targetting: {
              target: 'enemy',
              range: 'far',
              count: 1,
              selection: 'closest',
              named: {
                nearbyTargets: {
                  target: target,
                  count: maxTargets,
                  range: 'close',
                },
              },
            },
          },
        ),
      });
      simulation.advance(0.3);
      const [owner, ally, enemy] = simulation.state.actors;
      expect(owner.resources[warCadence.name]?.stacks ?? 0).toBe(ownerStacks);
      expect(ally.resources[warCadence.name]?.stacks ?? 0).toBe(allyStacks);
      expect(enemy.resources[warCadence.name]).toBeUndefined();
    },
  );
  it('inherits ally-only selection for an area effect without a target override', () => {
    const simulation = scenario({
      martial: art(
        'allied area',
        [
          {
            kind: 'createBuff',
            targetting: 'nearbyAllies',
            buff: warCadence,
            amount: { value: 2, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'ally',
            range: 'far',
            count: 1,
            selection: 'closest',
            named: {
              nearbyAllies: {
                target: 'ally',
                type: 'circle',
                center: 'source',
                range: 'close',
              },
            },
          },
        },
      ),
    });
    simulation.advance(0.3);
    const [owner, ally] = simulation.state.actors;
    expect(owner.resources[warCadence.name]).toBeUndefined();
    expect(ally.resources[warCadence.name].stacks).toBe(2);
  });
  it.each(['self', 'enemy'] as const)('createBuff respects an explicit %s recipient', (target) => {
    const simulation = scenario({
      martial: art(
        'buff targeting',
        [
          {
            kind: 'createBuff',
            targetting: target === 'self' ? 'self' : 'targets',
            buff: warCadence,
            amount: { value: 2, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
            named: {
              targets: {
                target: 'enemy',
                range: 'far',
                count: 1,
                selection: 'closest',
              },
            },
          },
        },
      ),
    });
    simulation.advance(0.3);
    const [owner, ally, enemy] = simulation.state.actors;
    expect(owner.resources[warCadence.name]?.stacks ?? 0).toBe(target === 'self' ? 2 : 0);
    expect(enemy.resources[warCadence.name]?.stacks ?? 0).toBe(target === 'enemy' ? 2 : 0);
    expect(ally.resources[warCadence.name]).toBeUndefined();
  });
  it('directly grants both Mantle buffs to an ally on each cast', () => {
    const simulation = scenario({ martial: idle, special: bloodforgeMantle });
    const [owner, ally] = simulation.state.actors;
    owner.resources[crimsonBurden.name] = { stacks: 6 };
    simulation.advance(0.6);
    expect(owner.resources[bloodforgedStrength.name]).toBeUndefined();
    expect(ally.resources[bloodforgedStrength.name].stacks).toBe(3);
    expect(
      ally.statuses.filter((status) => status.definition.name === bloodforgeMantleBuff.name),
    ).toHaveLength(1);
    expect(simulation.getStatBonuses(ally.id)?.damageBoost).toBe(6);
    expect(simulation.getStatBonuses(ally.id)?.actionSpeed).toBe(28);
    simulation.advance(2);
    expect(ally.resources[bloodforgedStrength.name].stacks).toBe(6);
    expect(
      ally.statuses.filter((status) => status.definition.name === bloodforgeMantleBuff.name),
    ).toHaveLength(1);
    expect(owner.resources[crimsonBurden.name]?.stacks ?? 0).toBe(0);
    simulation.advance(9);
    expect(
      ally.statuses.some((status) => status.definition.name === bloodforgeMantleBuff.name),
    ).toBe(false);
    expect(ally.resources[bloodforgedStrength.name].stacks).toBe(6);
    expect(simulation.getStatBonuses(ally.id)?.damageBoost).toBe(12);
    expect(simulation.getStatBonuses(ally.id)?.actionSpeed).toBe(0);
  });
  it.each([
    { power: 100, maxhp: 1000, cost: 20 },
    { power: 1000, maxhp: 1000, cost: 20 },
    { power: 100, maxhp: 2000, cost: 40 },
  ])(
    'scales Blood self damage from max Health at Power $power and max Health $maxhp',
    ({ power, maxhp, cost }) => {
      const simulation = scenario({ martial: corruptingCut });
      const owner = simulation.state.actors[0];
      owner.base.power = owner.power = power;
      owner.base.maxhp = owner.maxhp = owner.hp = maxhp;
      simulation.advance(0.3);
      expect(owner.hp).toBe(maxhp - cost);
      expect(owner.statistics.resourcesBuilt).toBe(1);
    },
  );
  it('authors constant per-stack gains before applying optional benefit caps', () => {
    for (const resource of battleStackingBuffs.filter(
      (entry) => entry.school !== undefined && schools.includes(entry.school),
    )) {
      const amounts = [
        ...Object.values(resource.stats ?? {}),
        ...(resource.intervalEffects ?? []).flatMap((periodic) =>
          periodic.effects.flatMap((effect) =>
            effect.kind === 'createBuff'
              ? Object.values(effect.buff.stats ?? {})
              : 'amount' in effect
                ? [effect.amount]
                : [],
          ),
        ),
      ];
      for (const amount of amounts) {
        // Check the authored relationship before the shared whole-number combat rounding.
        const output = (stacks: number) =>
          evaluateScaling(
            amount,
            {
              get: (key: string) => {
                const values: Record<string, number> = {
                  stacks,
                  power: 100,
                  maxhp: 1000,
                  distance: 0,
                };
                return values[key];
              },
              getObject: (key: string) =>
                key === 'event' ? { get: () => 1, getObject: () => undefined } : undefined,
            },
            1,
            undefined,
            true,
            true,
          );
        expect(output(20), resource.name).toBeCloseTo(output(1) * 20);
        expect(output(1000) - output(999), resource.name).toBeCloseTo(output(1));
      }
    }
  });
  const martials = battleArts.filter(
    (entry) =>
      schools.includes(entry.school) &&
      entry.type === 'martial' &&
      Boolean(getBattleArtResource(entry)),
  );
  for (const martial of martials)
    for (const special of battleArts.filter(
      (entry) =>
        entry.type === 'special' &&
        entry.school === martial.school &&
        entry.costs?.some((cost) => cost.resource === getBattleArtResource(martial)),
    ))
      it(`${martial.name} can fund and use ${special.displayName ?? special.name} without another school`, () => {
        const simulation = scenario({ martial, special });
        simulation.advance(24);
        const owner = simulation.state.actors[0];
        expect(owner.statistics.artUses[special.name]).toBeGreaterThan(0);
        expect(owner.statistics.resourcesSpent).toBeGreaterThanOrEqual(
          special.costs?.[0].amount.value ?? 0,
        );
        for (const actor of simulation.state.actors)
          for (const value of [actor.hp, actor.power, actor.barrier, actor.finisherQi])
            expect(Number.isFinite(value)).toBe(true);
      });
  it('defaults to the cheap spender and a Finisher suited to the Martial role', () => {
    for (const school of schools) {
      if (school === 'none') continue;
      for (const branch of [0, 1]) {
        const loadout = defaultBattleLoadout(school, branch);
        const specials = battleArts.filter(
          (art) =>
            art.type === 'special' &&
            art.school === school &&
            getBattleArtResource(art) === getBattleArtResource(loadout.martial),
        );
        const lowestCost = Math.min(
          ...specials.map((art) => art.costs?.[0]?.amount.value ?? Infinity),
        );
        expect(loadout.special?.costs?.[0]?.amount.value).toBe(lowestCost);
        expect(loadout.finisher?.role).toBe(
          school === 'weapon' && loadout.martial.role === 'enhancer'
            ? 'protector'
            : loadout.martial.role,
        );
      }
    }
  });
  it('retains large resource banks through inactivity', () => {
    const simulation = scenario({
      martial: art(
        'bank',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: warCadence,
            amount: { value: 1000, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    });
    simulation.advance(0.3);
    const owner = simulation.state.actors[0];
    owner.nextAction = 100;
    simulation.advance(15);
    expect(owner.resources[warCadence.name].stacks).toBe(1000);
    expect(owner.resources[warCadence.name].expiresAt).toBeUndefined();
    expect(owner.statistics.resourcesSpent).toBe(0);
  });
  it('heals passively from banked Sap without manufacturing Finisher Qi from pre-existing injuries', () => {
    const simulation = scenario({
      martial: art(
        'sap bank',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: bloomSap,
            amount: { value: 20, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    });
    simulation.advance(0.3);
    simulation.state.actors[0].nextAction = 100;
    simulation.advance(5);
    expect(simulation.state.actors[1].hp).toBeGreaterThan(250);
    expect(simulation.state.actors[0].statistics.finisherQiGenerated).toBe(0);
    expect(simulation.state.actors[0].resources[bloomSap.name].stacks).toBe(20);
  });
  it('consumes and converts the buff stacks explicitly named by authored effects', () => {
    const simulation = scenario({
      martial: art(
        'illegal recycling',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: bloodforgedStrength,
            amount: { value: 5, stat: undefined },
          },
          {
            kind: 'convertResource',
            targetting: 'self',
            source: bloodforgedStrength.name,
            resource: hoarfrost.name,
            amount: { value: 5, stat: undefined },
            output: { value: 50, stat: undefined },
          },
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: frostbite,
            amount: { value: 5, stat: undefined },
          },
          {
            kind: 'consumeBuff',
            targetting: 'self',
            buff: frostbite.name,
            amount: { value: 5, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    });
    simulation.advance(0.3);
    const owner = simulation.state.actors[0];
    expect(owner.resources[bloodforgedStrength.name].stacks).toBe(0);
    expect(owner.resources[frostbite.name].stacks).toBe(0);
    expect(owner.resources[hoarfrost.name].stacks).toBe(50);
  });
  it('consumes Lifesaving once even when a lethal hit requires its rescue floor', () => {
    const lethal = art(
      'lethal',
      [
        {
          kind: 'damage',
          amount: { value: 10000, stat: undefined },
        },
      ],
      {
        targetting: {
          target: 'enemy',
          range: 'far',
          count: 1,
          selection: 'closest',
        },
      },
    );
    const rescue: BattleArt = { ...lastBreath, lifesavingFloor: 0.1 };
    const simulation = scenario({ martial: idle, lifesaving: rescue }, lethal);
    simulation.advance(0.4);
    const owner = simulation.state.actors[0];
    expect(owner.lifesavingUsed).toBe(true);
    expect(owner.hp).toBeGreaterThan(0);
    simulation.advance(1.2);
    expect(owner.hp).toBe(0);
    expect(owner.statistics.artUses[rescue.name]).toBe(1);
  });
  it('clears source attribution with consumed buff stacks before reapplication', () => {
    const simulation = scenario({
      martial: art(
        'reapply',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: frostbite,
            amount: { value: 12, stat: undefined },
          },
          {
            kind: 'consumeBuff',
            targetting: 'self',
            amount: { value: 12, stat: undefined },
            buff: frostbite.name,
          },
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: frostbite,
            amount: { value: 1, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    });
    simulation.advance(0.3);
    const owner = simulation.state.actors[0];
    expect(owner.resources[frostbite.name].stacks).toBe(1);
    expect(simulation.getStatBonuses(owner.id)?.vulnerability).toBe(1);
  });
  it('seeds attribution for initial stacks before adding a new stack', () => {
    const simulation = scenario({
      martial: art(
        'initial bank',
        [
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: bloodforgedStrength,
            amount: { value: 1, stat: undefined },
          },
        ],
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            selection: 'closest',
          },
        },
      ),
    });
    simulation.state.actors[0].resources[bloodforgedStrength.name] = {
      stacks: 10,
    };
    simulation.advance(0.3);
    expect(simulation.getStatBonuses(simulation.state.actors[0].id)?.damageBoost).toBe(22);
  });
  it('stuns pause paid casts and prevent their release until preparation resumes', () => {
    const simulation = scenario(
      {
        martial: art(
          'Synthetic Stun',
          [{ kind: 'stun', duration: { value: 0.4, stat: undefined } }],
          { cooldown: 10 },
        ),
      },
      art('Synthetic Attack', [{ kind: 'damage', amount: { value: 100, stat: undefined } }], {
        castTime: 1,
      }),
    );
    simulation.advance(0.3);
    const enemy = simulation.state.actors[2];
    expect(enemy.stunUntil).toBeGreaterThan(simulation.time);
    const pending = enemy.cast;
    expect(pending?.context.art.name).toBe('Synthetic Attack');
    simulation.advance(0.2);
    expect(enemy.cast?.context.release).toBe(pending?.context.release);
    expect(enemy.statistics.artUses['Synthetic Attack']).toBeUndefined();
    simulation.advance(0.3);
    expect(enemy.stunUntil).toBeLessThan(simulation.time);
    expect(enemy.cast?.context.release).toBe(pending?.context.release);
    expect(enemy.statistics.artUses['Synthetic Attack']).toBeUndefined();
    simulation.advance(1);
    expect(enemy.statistics.artUses['Synthetic Attack']).toBe(1);
  });
});
