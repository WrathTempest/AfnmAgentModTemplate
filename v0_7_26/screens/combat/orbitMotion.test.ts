import { expect, it } from 'vitest';
import type { Buff } from '../../types/buff';
import { orbitExtent, orbitPosition, orbitSprites, type OrbitSprite } from './orbitMotion';
import { meteor } from '../../data/techniques/celestial/celestial';
import { doomedFate, markOfRuin, markOfUnraveling } from '../../data/life/forms/tier1/fatewoven';
import { markOfFleeting } from '../../data/life/forms/tier2/fatewoven/fateConduit';
import { markOfLingering } from '../../data/life/forms/tier3/fateConduit/cascadeProphet';
import { markOfCataclysm } from '../../data/life/forms/tier3/fateConduit/doomDetonator';
import {
  forgedMarkOfPain,
  forgedMarkOfUnraveling,
} from '../../data/life/forms/tier3/destinedHarbinger/destinyForgemaster';

it('orbits once per active prophecy instance regardless of stacks (#16155)', () => {
  const marks = [
    doomedFate,
    doomedFate,
    markOfRuin,
    markOfUnraveling,
    markOfFleeting,
    markOfLingering,
    markOfCataclysm,
    forgedMarkOfPain,
    forgedMarkOfUnraveling,
  ];
  const buffs = marks.map((mark, index) => ({ ...mark, uniqueId: String(index), stacks: 10 }));
  const sprites = orbitSprites(0, [...buffs, { ...doomedFate, stacks: 0 }]);
  expect(sprites).toMatchObject(marks.map((_, buffIndex) => ({ buffIndex, count: marks.length })));
});

it('keeps remaining meteors on their own paths when another meteor fires', () => {
  const buffs = ['meteor-a', 'meteor-b', 'meteor-c', 'meteor-d'].map((uniqueId) => ({
    ...meteor,
    uniqueId,
    stacks: 3,
  }));
  const before = orbitSprites(0, buffs);
  const after = orbitSprites(0, buffs.slice(1));
  for (const sprite of after) {
    const previous = before.find((entry) => entry.key === sprite.key);
    if (!previous) throw new Error('Missing original meteor');
    expect(orbitPosition(sprite, 1700)).toEqual(orbitPosition(previous, 1700));
  }
});

it('orbits the player in an ellipse, turns with its flight and grows with real readiness and mass', () => {
  const make = (stacks: number, mass: number) =>
    orbitSprites(0, [{ ...meteor, stacks, internalState: { mass } }])[0];
  const small = make(1, 0);
  const ready = make(3, 20);
  if (small.kind !== 'formation' || ready.kind !== 'formation' || !ready.orbit)
    throw new Error('Missing meteor orbit');
  expect(ready.sky).toBeUndefined();
  expect(ready.scale).toBeGreaterThan(small.scale * 2);
  const quarter = (Math.PI / 2 / ready.orbit.speed) * 1000;
  expect(orbitPosition(ready, 0).x).toBeCloseTo(ready.orbit.radius);
  expect(orbitPosition(ready, quarter).x).toBeCloseTo(0);
  expect(orbitPosition(ready, quarter).y).toBeCloseTo(
    ready.orbit.radius * ready.orbit.verticalScale,
  );
  expect(orbitPosition(ready, quarter).front).toBe(true);
  expect(orbitPosition(ready, quarter * 3).front).toBe(false);
  expect(orbitPosition(ready, quarter).angle).not.toBe(orbitPosition(ready, 0).angle);
  const bounds = orbitExtent([ready]);
  for (let time = 0; time < 5000; time += 50) {
    const position = orbitPosition(ready, time);
    expect(Math.abs(position.x) + ready.scale * 37.5).toBeLessThan(bounds.width / 2);
    expect(Math.abs(position.y) + ready.scale * 37.5).toBeLessThan(bounds.height / 2);
  }
});

it('keeps live single-instance formations and caps stacked icons at 25', () => {
  const buff: Buff = {
    name: 'orbit',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 40,
    combatImage: { position: 'formation', image: 'icon.png', scale: 2 },
  };
  const stacked = orbitSprites(2, [buff]);
  expect(stacked.filter((sprite) => sprite.kind === 'formation')).toHaveLength(25);
  expect(stacked.at(-1)).toMatchObject({ index: 24, count: 25, scale: 2 });
  const single = {
    ...buff,
    combatImage: { image: 'icon.png', position: 'formation', showSingleInstance: true },
  } satisfies Buff;
  expect(orbitSprites(0, [single])).toHaveLength(1);
  expect(orbitSprites(0, [{ ...single, stacks: 0 }])).toHaveLength(0);
});

it('keeps easing, independent bob periods and depth on their original clocks', () => {
  const formation: OrbitSprite = {
    key: 'formation0',
    kind: 'formation',
    image: 'icon.png',
    scale: 1,
    index: 0,
    count: 1,
  };
  expect(orbitPosition(formation, 0)).toMatchObject({ front: false });
  expect(orbitPosition(formation, 0).x).toBeCloseTo(250);
  expect(orbitPosition(formation, 2500).x).toBeCloseTo(-250);
  expect(orbitPosition(formation, 2450).front).toBe(false);
  expect(orbitPosition(formation, 2465).depth).toBe(2);
  expect(orbitPosition(formation, 2499).front).toBe(true);
  expect(orbitPosition(formation, 5000).front).toBe(false);
  // The returning half of the bob eases out independently, rather than reversing ease-out.
  const position = orbitPosition(formation, 2625);
  expect(position.y).toBeLessThan(-47);
  expect(position.y).toBeGreaterThan(-49);
});

it('includes every sprite and its glow in both layer bounds at every orbit phase', () => {
  const sprites: OrbitSprite[] = [
    { key: 'droplet0', kind: 'droplet', index: 0, count: 1 },
    { key: 'formation0', kind: 'formation', image: 'icon.png', scale: 4, index: 0, count: 1 },
  ];
  const bounds = orbitExtent(sprites);
  for (let time = 0; time <= 20000; time += 25)
    for (const sprite of sprites) {
      const position = orbitPosition(sprite, time);
      const half = sprite.kind === 'droplet' ? 45 : 37.5 * sprite.scale;
      expect(Math.abs(position.x) + half).toBeLessThan(bounds.width / 2);
      expect(Math.abs(position.y) + half).toBeLessThan(bounds.height / 2);
    }
});
