import type { ArenaActor } from './scene';
import type { ArenaPoint } from './motion';
import { combatFloorRightAt } from './floor';

export interface AllyFootprint {
  width: number;
  height: number;
}
interface Occupied extends AllyFootprint {
  point: ArenaPoint;
  side: ArenaActor['side'];
}

/** A continuous preference around the owner's flank, without cycling through slots. */
export function allyHome(slot: number, side: ArenaActor['side']): ArenaPoint {
  const index = Math.max(0, slot - 1);
  const angle = Math.PI + index * Math.PI * (3 - Math.sqrt(5));
  const radius = 70 * Math.sqrt(index + 1);
  const x = 465 + Math.cos(angle) * radius;
  return { x: side === 'player' ? x : 1600 - x, y: 550 + Math.sin(angle) * radius * 0.65 };
}

function overlap(point: ArenaPoint, size: AllyFootprint, occupied: Occupied): number {
  const horizontal =
    Math.min(point.x + size.width / 2, occupied.point.x + occupied.width / 2) -
    Math.max(point.x - size.width / 2, occupied.point.x - occupied.width / 2) +
    22;
  const vertical =
    Math.min(point.y, occupied.point.y) -
    Math.max(point.y - size.height, occupied.point.y - occupied.height) +
    22;
  return Math.max(0, horizontal) * Math.max(0, vertical);
}

/** Allocate resting space from the actual silhouettes. Existing allies keep
 * their positions when another ally joins or leaves, provided they still fit.
 */
export function allyFormation(
  actors: readonly ArenaActor[],
  footprint: (actor: ArenaActor) => AllyFootprint,
  home: (actor: ArenaActor) => ArenaPoint,
  previous: ReadonlyMap<string, ArenaPoint>,
): Map<string, ArenaPoint> {
  const occupied: Occupied[] = actors
    .filter(
      (actor) =>
        actor.alive && (actor.kind === 'root' || (actor.kind === 'reserve' && !actor.waiting)),
    )
    .map((actor) => ({ ...footprint(actor), point: home(actor), side: actor.side }));
  const result = new Map<string, ArenaPoint>();
  const allies = actors
    .filter((actor) => actor.alive && ['party', 'companion', 'guardian'].includes(actor.kind))
    .sort((a, b) => Number(previous.has(b.id)) - Number(previous.has(a.id)) || a.slot - b.slot);
  for (const actor of allies) {
    const size = footprint(actor);
    const onField = (point: ArenaPoint): ArenaPoint => {
      const y = Math.max(360, Math.min(670, point.y));
      const inset = size.width / 2 + 11;
      const left = 1600 - combatFloorRightAt(y) + inset;
      const right = combatFloorRightAt(y) - inset;
      return {
        x: Math.max(left, Math.min(right, point.x)),
        y,
      };
    };
    const owner = actors.find((candidate) => candidate.id === actor.owner);
    const ownerPoint = owner ? home(owner) : { x: actor.side === 'player' ? 465 : 1135, y: 550 };
    const flank = allyHome(actor.slot, actor.side);
    const preferred = onField(
      previous.get(actor.id) ?? {
        x: ownerPoint.x + flank.x - (actor.side === 'player' ? 465 : 1135),
        y: ownerPoint.y + flank.y - 550,
      },
    );
    // Candidate edges come from every occupied silhouette. More allies add more
    // usable boundaries, rather than wrapping back to an earlier starting slot.
    const xs = new Set([preferred.x]);
    const ys = new Set([preferred.y, 360, 670]);
    for (const other of occupied) {
      const gap = (size.width + other.width) / 2 + 22;
      xs.add(other.point.x - gap);
      xs.add(other.point.x + gap);
      ys.add(other.point.y - other.height - 22);
      ys.add(other.point.y + size.height + 22);
    }
    const candidates = [preferred];
    for (const y of ys) {
      if (y < 360 || y > 670) continue;
      for (const x of xs) candidates.push(onField({ x, y }));
      candidates.push(onField({ x: 0, y }), onField({ x: 1600, y }));
    }
    let chosen = preferred;
    let best = Infinity;
    for (const point of candidates) {
      if (
        occupied.some((other) => Math.hypot(point.x - other.point.x, point.y - other.point.y) < 1)
      )
        continue;
      const collision = occupied.reduce((total, other) => total + overlap(point, size, other), 0);
      const opposingHalf =
        actor.side === 'player' ? Math.max(0, point.x - 800) : Math.max(0, 800 - point.x);
      const score =
        collision * 1e6 +
        opposingHalf * 10000 +
        (point.x - preferred.x) ** 2 +
        (point.y - preferred.y) ** 2;
      if (score < best) {
        best = score;
        chosen = point;
      }
      if (best === 0) break;
    }
    result.set(actor.id, chosen);
    occupied.push({ ...size, point: chosen, side: actor.side });
  }
  return result;
}
