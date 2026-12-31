import { solarCrown } from '../data/battleArts/celestial/solarCrown/solarCrown';
import { lunarShroud } from '../data/battleArts/celestial/lunarShroud/lunarShroud';
import { stormCanopy } from '../data/battleArts/cloud/stormCanopy/stormCanopy';
import { hoarfrost } from '../data/battleArts/cloud/hoarfrost/hoarfrost';
import { describe, expect, it } from 'vitest';
import type { BattleVisualEvent } from '../types/battleSimulation';
import type {
  BattleArt,
  BattleArtType,
  BattleSchool,
} from '../types/battleArt';
import { BATTLE_GROUND_LIMIT, BattleGroundEffects } from './groundEffects';
import { projectBattlePosition } from './arenaGeometry';
const encounter = { width: 20, depth: 8 };
function impact(overrides: Partial<BattleVisualEvent> = {}): BattleVisualEvent {
  return {
    id: 1,
    time: 1,
    kind: 'damage',
    caster: 1,
    target: 2,
    from: { x: 2, y: 4 },
    to: { x: 12, y: 4 },
    amount: 100,
    art: {
      name: 'strike',
      icon: '',
      type: 'martial',
      school: 'fist',
      role: 'striker',
      castTime: 0.25,
      cooldown: 0,
      effects: [],
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 1,
      },
    },
    ...overrides,
  };
}
describe('battlefield residue', () => {
  it('scales scars with individual hit impact and caps extreme damage', () => {
    const radii = [0.1, 1, 4, 16, 1e9].map((value) => {
      const effects = new BattleGroundEffects();
      effects.update([impact({ impact: value })], encounter, 1);
      return effects.active[0].radius;
    });
    expect(radii[1]).toBeGreaterThan(radii[0]);
    expect(radii[2]).toBeGreaterThan(radii[1]);
    expect(radii[3]).toBeGreaterThan(radii[2]);
    expect(radii[4]).toBe(radii[3]);
    expect(radii[4] * 2.8).toBeLessThan(110);
  });
  it('uses resolved impact rather than the art slot or raw realm-sized damage', () => {
    const radii = [
      impact({ amount: 100, impact: 1 }),
      impact({
        amount: 10000,
        impact: 1,
        art: { ...impact().art, type: 'finisher' },
      }),
    ].map((event) => {
      const effects = new BattleGroundEffects();
      effects.update([event], encounter, 1);
      return effects.active[0].radius;
    });
    expect(radii[0]).toBe(radii[1]);
  });
  it('keeps non-damage effects at their established size', () => {
    const event = impact({
      kind: 'stun',
      art: { ...impact().art, school: 'blossom' },
    });
    const original = new BattleGroundEffects();
    const withImpact = new BattleGroundEffects();
    original.update([event], encounter, 1);
    withImpact.update([{ ...event, impact: 100 }], encounter, 1);
    expect(withImpact.active).toEqual(original.active);
  });
  it('retains scars after transient events expire and never duplicates paused frames', () => {
    const effects = new BattleGroundEffects();
    const events = [impact()];
    effects.update(events, encounter, 1);
    const original = structuredClone(effects.active);
    effects.update(events, encounter, 1);
    effects.update([], encounter, 60);
    expect(effects.active).toEqual(original);
    expect(events).toEqual([impact()]);
  });
  it('gives each school distinct residue and follows the equipped branch', () => {
    const schools: BattleSchool[] = [
      'fist',
      'blood',
      'blossom',
      'cloud',
      'weapon',
      'celestial',
      'enlightenment',
      'illusion',
      'fate',
    ];
    const kinds = schools.map((school) => {
      const effects = new BattleGroundEffects();
      const event = impact();
      event.art.school = school;
      effects.update([event], encounter, 1);
      return effects.active[0]?.kind;
    });
    expect(new Set(kinds).size).toBe(schools.length);
    expect(kinds).not.toContain(undefined);
    for (const [school, resource, expected] of [
      ['cloud', stormCanopy.name, 'wind'],
      ['cloud', hoarfrost.name, 'lightning'],
      ['celestial', solarCrown.name, 'scorch'],
      ['celestial', lunarShroud.name, 'lunar'],
    ]) {
      const effects = new BattleGroundEffects();
      const event = impact();
      if (school !== 'cloud' && school !== 'celestial')
        throw new Error('Invalid fixture');
      event.art = {
        ...event.art,
        school,
        costs: [
          { resource, target: 'self', amount: { value: 1, stat: undefined } },
        ],
      };
      effects.update([event], encounter, 1);
      expect(effects.active[0]?.kind).toBe(expected);
    }
  });
  it('ignores casts, dodged or zero damage and bookkeeping, including disabled art visuals', () => {
    const effects = new BattleGroundEffects();
    const events = [
      impact({ id: 1, kind: 'release' }),
      impact({ id: 2, kind: 'dodge' }),
      impact({ id: 3, amount: 0 }),
      impact({ id: 4, kind: 'consumeBuff' }),
      impact({ id: 5, kind: 'defeat' }),
      impact({ id: 6, kind: 'heal' }),
      impact({ id: 7, art: { ...impact().art, vfx: [] } }),
    ];
    effects.update(events, encounter, 1);
    expect(effects.active).toEqual([]);
    effects.update(
      [
        impact({
          id: 8,
          kind: 'stun',
          art: { ...impact().art, school: 'blossom' },
        }),
      ],
      encounter,
      1,
    );
    expect(effects.active[0]?.kind).toBe('roots');
  });
  it('handles rapid area hits as one mark, while a stronger art still leaves a larger scar', () => {
    const effects = new BattleGroundEffects();
    effects.update(
      Array.from({ length: 30 }, (_, i) =>
        impact({ id: i + 1, target: i + 2 }),
      ),
      encounter,
      1,
    );
    expect(effects.active).toHaveLength(1);
    effects.update(
      [impact({ id: 31, art: { ...impact().art, type: 'finisher' } })],
      encounter,
      1,
    );
    expect(effects.active).toHaveLength(2);
    expect(effects.active[1].radius).toBeGreaterThan(effects.active[0].radius);
  });
  it('is independent of frame batching and leaves future impacts pending', () => {
    const events = [
      impact(),
      impact({ id: 2, time: 2 }),
      impact({ id: 3, time: 3 }),
      impact({ id: 4, time: 4 }),
    ];
    const batched = new BattleGroundEffects();
    const stepped = new BattleGroundEffects();
    batched.update(events, encounter, 1);
    expect(batched.active.map((mark) => mark.id)).toEqual([1]);
    batched.update(events, encounter, 4);
    for (const time of [1, 2, 3, 4]) stepped.update(events, encounter, time);
    expect(batched.active).toEqual(stepped.active);
    expect(batched.active.map((mark) => mark.id)).toEqual([1, 3]);
  });
  it('uses directional trails for lines, sparse fans for cones and broad patches for areas', () => {
    const effects = new BattleGroundEffects();
    const line = impact({
      shape: { kind: 'line', length: 10, width: 1 },
      to: { x: 18, y: 4 },
    });
    effects.update([line], encounter, 1);
    const trail = effects.active[0];
    const end = projectBattlePosition(line.to, encounter);
    expect(trail.variant).toBe(0);
    expect(trail.angle).toBe(0);
    expect(Math.abs(trail.position.x - end.x)).toBeLessThan(5);
    expect(Math.abs(trail.position.y - end.y)).toBeLessThan(3);
    expect(trail.radius * 2.8).toBeLessThan(110);
    effects.clear();
    effects.update(
      [impact({ shape: { kind: 'cone', radius: 3, angle: 60 } })],
      encounter,
      1,
    );
    expect(effects.active[0]?.variant).toBe(1);
    effects.clear();
    effects.update(
      [impact({ shape: { kind: 'circle', radius: 3 } })],
      encounter,
      1,
    );
    expect(effects.active[0]?.variant).toBe(2);
  });
  it('varies repeated single-target hits without consuming game randomness', () => {
    const effects = new BattleGroundEffects();
    const variants = new Set<number>();
    const sizes = new Set<number>();
    for (let id = 1; id <= 40; id++) {
      effects.update(
        [
          impact({
            id,
            time: id * 2,
            to: { x: ((id - 1) % 10) * 2, y: Math.floor((id - 1) / 10) * 2 },
          }),
        ],
        encounter,
        id * 2,
      );
      const mark = effects.active.find((entry) => entry.id === id);
      if (mark) {
        variants.add(mark.variant);
        sizes.add(mark.radius);
      }
    }
    expect(variants.size).toBe(4);
    expect(sizes.size).toBeGreaterThan(20);
  });
  it('bounds even long ranged lines and finishers around a unit portrait in size', () => {
    const types: BattleArtType[] = [
      'martial',
      'special',
      'utility',
      'lifesaving',
      'finisher',
    ];
    for (const type of types) {
      const effects = new BattleGroundEffects();
      effects.update(
        [
          impact({
            art: { ...impact().art, type },
            from: { x: 0, y: 0 },
            to: { x: 20, y: 8 },
            shape: { kind: 'line', length: 20, width: 2 },
          }),
        ],
        encounter,
        1,
      );
      expect(effects.active[0].radius * 2.8).toBeLessThan(110);
    }
  });
  it('stops adding marks to saturated ground without deleting old damage', () => {
    const effects = new BattleGroundEffects();
    for (let id = 1; id <= 3; id++)
      effects.update([impact({ id, time: id * 2 })], encounter, id * 2);
    const firstMarks = structuredClone(effects.active);
    for (let id = 4; id <= 60; id++)
      effects.update([impact({ id, time: id * 2 })], encounter, id * 2);
    expect(effects.active).toEqual(firstMarks);
    // A major impact has one reserved slot and still cannot erase the existing marks.
    effects.update(
      [
        impact({
          id: 61,
          time: 122,
          art: { ...impact().art, type: 'finisher' },
        }),
      ],
      encounter,
      122,
    );
    expect(effects.active.slice(0, 3)).toEqual(firstMarks);
    expect(effects.active).toHaveLength(4);
  });
  it('does not leave roots from healing or destructive ground marks from defensive buffs', () => {
    const effects = new BattleGroundEffects();
    effects.update(
      [
        impact({
          id: 1,
          kind: 'heal',
          art: { ...impact().art, school: 'blossom' },
        }),
        impact({
          id: 2,
          kind: 'barrier',
          art: { ...impact().art, school: 'enlightenment' },
        }),
        impact({
          id: 3,
          kind: 'dodge',
          art: { ...impact().art, school: 'illusion' },
        }),
      ],
      encounter,
      1,
    );
    expect(effects.active).toEqual([]);
  });
  it('caps prolonged bombardment locally without erasing stronger impacts', () => {
    const effects = new BattleGroundEffects();
    const finisher: BattleArt = {
      ...impact().art,
      type: 'finisher',
    };
    const to = { x: 10, y: 5 };
    for (let i = 1; i <= 3; i++)
      effects.update(
        [impact({ id: i, time: i, art: finisher, to })],
        encounter,
        i,
      );
    const largeScars = structuredClone(effects.active);
    expect(largeScars).toHaveLength(3);
    for (let i = 4; i < 500; i++)
      effects.update([impact({ id: i, time: i * 2, to })], encounter, i * 2);
    expect(effects.active).toEqual(largeScars);
  });
  it('bounds the whole battlefield during a long mixed-school battle', () => {
    const effects = new BattleGroundEffects();
    const schools: BattleSchool[] = [
      'fist',
      'blood',
      'blossom',
      'weapon',
      'cloud',
      'celestial',
    ];
    let earlyMarks = structuredClone(effects.active);
    for (let i = 1; i < 2000; i++) {
      effects.update(
        [
          impact({
            id: i,
            time: i,
            caster: i,
            to: { x: (i * 7) % 20, y: (i * 3) % 8 },
            art: { ...impact().art, school: schools[i % schools.length] },
          }),
        ],
        encounter,
        i,
      );
      expect(effects.active.length).toBeLessThanOrEqual(BATTLE_GROUND_LIMIT);
      if (i === 100) earlyMarks = structuredClone(effects.active);
    }
    expect(effects.active.slice(0, earlyMarks.length)).toEqual(earlyMarks);
    expect(effects.active.length).toBeGreaterThan(20);
  });
  it('clears history and cooldowns on scene reset or rewind', () => {
    const effects = new BattleGroundEffects();
    effects.update([impact({ time: 30 })], encounter, 30);
    effects.update([impact()], encounter, 1);
    expect(effects.active[0]?.time).toBe(1);
    effects.clear();
    expect(effects.active).toEqual([]);
    effects.update([impact()], encounter, 1);
    expect(effects.active).toHaveLength(1);
  });
});
