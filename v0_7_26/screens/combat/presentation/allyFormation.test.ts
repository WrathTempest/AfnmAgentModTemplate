import { describe, expect, it } from 'vitest';
import { allyFormation, allyHome, type AllyFootprint } from './allyFormation';
import { combatFloorRightAt } from './floor';
import type { ArenaActor } from './scene';

const portrait = { image: 'actor.png', scale: 1 };
function actor(
  id: string,
  kind: ArenaActor['kind'],
  side: ArenaActor['side'],
  slot = 0,
): ArenaActor {
  return {
    id,
    name: id,
    kind,
    side,
    slot,
    owner: kind === 'root' ? undefined : `${side}:root`,
    instance: slot,
    waiting: false,
    hp: 1,
    alive: true,
    scale: 1,
    techniques: [],
    buffs: [],
    portraits: {
      idle: portrait,
      support: portrait,
      defensive: portrait,
      utility: portrait,
      aggressive: portrait,
      offensive: portrait,
      hit: portrait,
    },
  };
}
const home = (entry: ArenaActor) =>
  entry.kind === 'root'
    ? { x: entry.side === 'player' ? 465 : 1135, y: 550 }
    : allyHome(entry.slot, entry.side);

describe('allocation for the complete allied group', () => {
  it.each([
    { count: 8, width: 110, height: 140 },
    { count: 12, width: 95, height: 120 },
    { count: 24, width: 65, height: 85 },
    { count: 40, width: 45, height: 60 },
  ])(
    'fits $count allies of $width × $height without repeating slots or intersecting silhouettes',
    ({ count, width, height }) => {
      for (const side of ['player', 'enemy'] as const) {
        const owner = actor(`${side}:root`, 'root', side);
        const allies = Array.from({ length: count }, (_, index) =>
          actor(`${side}:${index}`, index % 3 === 0 ? 'guardian' : 'party', side, index + 1),
        );
        const footprint = (entry: ArenaActor): AllyFootprint =>
          entry.kind === 'root' ? { width: 110, height: 140 } : { width, height };
        const places = allyFormation([owner, ...allies], footprint, home, new Map());
        expect(places.size).toBe(count);
        const occupied = [{ point: home(owner), ...footprint(owner) }];
        for (const ally of allies) {
          const point = places.get(ally.id);
          if (!point) throw new Error('Missing allocated ally');
          const size = footprint(ally);
          expect(point.y).toBeGreaterThanOrEqual(360);
          expect(point.y).toBeLessThanOrEqual(670);
          expect(point.x - size.width / 2).toBeGreaterThanOrEqual(
            1600 - combatFloorRightAt(point.y),
          );
          expect(point.x + size.width / 2).toBeLessThanOrEqual(combatFloorRightAt(point.y));
          for (const other of occupied)
            expect(
              Math.abs(point.x - other.point.x) >= (size.width + other.width) / 2 + 22 - 1e-7 ||
                point.y <= other.point.y - other.height - 22 + 1e-7 ||
                point.y - size.height >= other.point.y + 22 - 1e-7,
            ).toBe(true);
          occupied.push({ point, ...size });
        }
      }
    },
  );

  it('keeps existing placements when more allies arrive and when another ally leaves', () => {
    const owner = actor('player:root', 'root', 'player');
    const allies = Array.from({ length: 16 }, (_, index) =>
      actor(`ally:${index}`, 'companion', 'player', index + 1),
    );
    const footprint = () => ({ width: 50, height: 75 });
    const initial = allyFormation([owner, ...allies.slice(0, 10)], footprint, home, new Map());
    const expanded = allyFormation([owner, ...allies], footprint, home, initial);
    for (const [id, point] of initial) expect(expanded.get(id)).toEqual(point);
    const remaining = allyFormation([owner, ...allies.slice(1)], footprint, home, expanded);
    for (const ally of allies.slice(1))
      expect(remaining.get(ally.id)).toEqual(expanded.get(ally.id));
  });
});
