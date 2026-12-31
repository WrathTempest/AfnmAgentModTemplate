import type { ArenaActor, ArenaScene } from './scene';
import type { ArenaPoint } from './motion';
import { fighterProfile } from './fighter';
import { arenaWeight } from './weight';
import { vfxHash } from '../vfx/techniqueVfx';
import { getTechniqueTypes } from '../../../util/techniqueTypes';

export interface SkirmishUnit {
  actor: ArenaActor;
  position: ArenaPoint;
  destination: ArenaPoint;
  radius: number;
}
interface Intent {
  target?: string;
  ranged: boolean;
  flying: boolean;
  side: number;
  spacing: number;
  nextDecision: number;
  pressureUntil: number;
  heading?: ArenaPoint;
}
export interface SkirmishStep {
  to: ArenaPoint;
  kind: 'advance' | 'dash' | 'flight' | 'dodge';
  duration: number;
  height: number;
}
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const distance = (a: ArenaPoint, b: ArenaPoint) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.85);
const bounds = (point: ArenaPoint): ArenaPoint => ({
  x: clamp(point.x, 170, 1430),
  y: clamp(point.y, 355, 685),
});

/** Find actual unoccupied ground for a reinforcement, rather than reclaiming a fighter's old slot. */
export function skirmishLanding(
  point: ArenaPoint,
  radius: number,
  units: readonly SkirmishUnit[],
): ArenaPoint {
  let best = bounds(point);
  let bestScore = Infinity;
  for (let ring = 0; ring <= 6; ring++) {
    for (let index = 0; index < (ring ? 12 : 1); index++) {
      const angle = (index * Math.PI) / 6;
      const candidate = bounds({
        x: point.x + Math.cos(angle) * ring * 42,
        y: point.y + Math.sin(angle) * ring * 42,
      });
      const overlap = units.reduce(
        (sum, unit) =>
          sum + Math.max(0, radius + unit.radius + 18 - distance(candidate, unit.destination)) ** 2,
        0,
      );
      const score = overlap * 1000 + distance(candidate, point);
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
      if (!overlap) return best;
    }
  }
  return best;
}

/** An encounter has its own cosmetic seed and tracks each fighter's footwork between releases. */
export class ArenaSkirmish {
  private intents = new Map<string, Intent>();
  private recentExchange = 0;
  private fightCenterX = 800;

  constructor(private readonly seed = crypto.getRandomValues(new Uint32Array(1))[0]) {}

  updateHealth(scene: ArenaScene, previous?: ArenaScene): void {
    const player = scene.actors.find((actor) => actor.id === scene.player);
    const enemy = scene.actors.find((actor) => actor.id === scene.enemy);
    if (!player?.maxHp || !enemy?.maxHp) {
      this.recentExchange = 0;
      this.fightCenterX = 800;
      return;
    }
    if (
      previous &&
      scene.enemyPhase === previous.enemyPhase &&
      scene.enemy === previous.enemy &&
      scene.player === previous.player
    ) {
      const healthChange = (actor: ArenaActor) => {
        const prior = previous.actors.find((entry) => entry.id === actor.id);
        return prior?.maxHp ? clamp((actor.hp - prior.hp) / prior.maxHp, -1, 1) : 0;
      };
      const playerChange = healthChange(player);
      const enemyChange = healthChange(enemy);
      const exchanged = Math.abs(playerChange) + Math.abs(enemyChange);
      if (exchanged > 0) {
        // Past exchanges lose weight as health changes, including during heals and damage over time.
        const share = (playerChange - enemyChange) / exchanged;
        this.recentExchange += (share - this.recentExchange) * (1 - Math.exp(-4 * exchanged));
      }
    } else this.recentExchange = 0;
    const lead = clamp(player.hp / player.maxHp, 0, 1) - clamp(enemy.hp / enemy.maxHp, 0, 1);
    // A comeback starts moving the fight before the two health bars cross.
    this.fightCenterX = 800 + 280 * lead + 150 * this.recentExchange;
  }

  private intent(actor: ArenaActor): Intent {
    let intent = this.intents.get(actor.id);
    if (!intent) {
      const variation = vfxHash(`${this.seed}:${actor.name}:${actor.instance}:${actor.side}`);
      const schools = actor.techniques.flatMap(getTechniqueTypes);
      intent = {
        ranged: schools.some((school) => ['cloud', 'celestial', 'blossom'].includes(school)),
        flying: schools.some((school) => school === 'cloud' || school === 'celestial'),
        side: variation & 1 ? 1 : -1,
        spacing: ((variation >>> 1) % 1000) / 1000,
        nextDecision: 0.25 + ((variation >>> 12) % 700) / 1000,
        pressureUntil: 0,
      };
      this.intents.set(actor.id, intent);
    }
    return intent;
  }

  engage(actor: ArenaActor, target: string, ranged: boolean, flying: boolean): void {
    const intent = this.intent(actor);
    intent.target = target;
    intent.ranged = ranged;
    intent.flying = flying;
  }

  targetOf(actor: ArenaActor): string | undefined {
    return this.intents.get(actor.id)?.target;
  }

  threatened(actor: ArenaActor, source: string | undefined, time: number): void {
    const intent = this.intent(actor);
    intent.pressureUntil = time + 1.1;
    if (source) intent.target ??= source;
    intent.nextDecision = Math.min(intent.nextDecision, time + 0.12);
  }

  moved(actor: ArenaActor, from: ArenaPoint, to: ArenaPoint, time: number): void {
    const intent = this.intent(actor);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    if (length > 1) intent.heading = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    intent.nextDecision =
      time + (0.45 + intent.spacing * 0.5) / fighterProfile(actor).movementSpeed;
  }

  retain(ids: ReadonlySet<string>): void {
    for (const id of this.intents.keys()) if (!ids.has(id)) this.intents.delete(id);
  }

  plan(
    unit: SkirmishUnit,
    units: readonly SkirmishUnit[],
    time: number,
    attacking = false,
  ): SkirmishStep | undefined {
    if (unit.actor.stationary) return;
    const intent = this.intent(unit.actor);
    if (!attacking && time < intent.nextDecision) return;
    intent.nextDecision = time + 0.45 + intent.spacing * 0.5;
    const opponents = units.filter((other) => other.actor.side !== unit.actor.side);
    const target =
      opponents.find((other) => other.actor.id === intent.target) ??
      opponents.reduce<SkirmishUnit | undefined>(
        (nearest, other) =>
          !nearest ||
          distance(unit.position, other.position) < distance(unit.position, nearest.position)
            ? other
            : nearest,
        undefined,
      );
    if (!target) return;
    intent.target = target.actor.id;
    const weight = arenaWeight(unit.actor);
    const profile = fighterProfile(unit.actor);
    const minimum = unit.radius + target.radius + 28;
    const range = intent.ranged
      ? Math.max(minimum + 110, 300 + intent.spacing * 120)
      : minimum + 15 + intent.spacing * 35;
    const separation = distance(unit.position, target.position);
    const underPressure = time < intent.pressureUntil;
    const retreat = separation < (intent.ranged ? range * 0.72 : minimum * 0.8);
    const closeGap = separation > range + (intent.ranged ? 65 : 35);
    const radial = Math.atan2(
      unit.position.y - target.position.y,
      unit.position.x - target.position.x,
    );
    // Footwork changes the firing angle. It never chooses an unrelated point on the board.
    const turn = (0.2 + intent.spacing * 0.18) * intent.side;
    const desiredAngle = radial + (closeGap || retreat ? 0 : turn);
    let desired = {
      x: target.position.x + Math.cos(desiredAngle) * range,
      y: target.position.y + Math.sin(desiredAngle) * range,
    };
    if (distance(desired, bounds(desired)) > 1) {
      // A retreat against a boundary must become a route around the opponent,
      // rather than repeating a clipped step into the same corner forever.
      let bestEscape = Infinity;
      for (const offset of [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.8, -1.8, Math.PI]) {
        const angle = radial + offset;
        const candidate = {
          x: target.position.x + Math.cos(angle) * range,
          y: target.position.y + Math.sin(angle) * range,
        };
        if (distance(candidate, bounds(candidate)) > 1) continue;
        const score =
          distance(candidate, unit.position) +
          Math.abs(offset) * 12 +
          (Math.sign(offset) === intent.side ? 0 : 18);
        if (score < bestEscape) {
          desired = candidate;
          bestEscape = score;
        }
      }
    }
    if (unit.actor.kind === 'root' && target.actor.kind === 'root' && !target.actor.stationary) {
      // Keep the chosen angle and reach, but contest ground on the losing fighter's side.
      desired.x = this.fightCenterX + (desired.x - target.position.x) / 2;
    }
    const heading = Math.atan2(desired.y - unit.position.y, desired.x - unit.position.x);
    const stride =
      (attacking && closeGap ? 245 : closeGap ? 150 : retreat ? 95 : 58) *
      profile.stride *
      Math.sqrt(weight.displacement);
    const length = Math.min(
      stride,
      Math.hypot(desired.x - unit.position.x, desired.y - unit.position.y),
    );
    if (length < 12) return;
    const others = units.filter((other) => other.actor.id !== unit.actor.id);
    const overlap = (point: ArenaPoint, other: SkirmishUnit) =>
      Math.max(0, unit.radius + other.radius + 14 - distance(point, other.destination));
    const before = others.reduce((sum, other) => sum + overlap(unit.position, other) ** 2, 0);
    let best: ArenaPoint | undefined;
    let bestScore = Infinity;
    const routes = [
      {
        length,
        angles: [
          0,
          intent.side * 0.4,
          -intent.side * 0.4,
          intent.side * 0.85,
          -intent.side * 0.85,
          intent.side * 1.3,
          -intent.side * 1.3,
        ],
      },
      {
        // A blocked approach needs room to turn. A short step beside or behind
        // the fighter can clear an ally without crossing any occupied ground.
        length: Math.min(length, unit.radius),
        angles: [
          (intent.side * Math.PI) / 2,
          (-intent.side * Math.PI) / 2,
          intent.side * 2,
          -intent.side * 2,
          intent.side * 2.6,
          -intent.side * 2.6,
          Math.PI,
        ],
      },
    ];
    for (const route of routes) {
      for (const offset of route.angles) {
        const angle = heading + offset;
        const point = bounds({
          x: unit.position.x + Math.cos(angle) * route.length,
          y: unit.position.y + Math.sin(angle) * route.length,
        });
        const dx = point.x - unit.position.x,
          dy = point.y - unit.position.y;
        const travel = Math.hypot(dx, dy);
        if (travel < 12) continue;
        const after = others.reduce((sum, other) => sum + overlap(point, other) ** 2, 0);
        // As in battles, an overlap can be escaped, but a new move cannot make it worse.
        if (after > before + 1) continue;
        let blocked = false;
        for (const other of others) {
          const t = clamp(
            ((other.destination.x - unit.position.x) * dx +
              (other.destination.y - unit.position.y) * dy) /
              (travel * travel),
            0,
            1,
          );
          const crossing = { x: unit.position.x + dx * t, y: unit.position.y + dy * t };
          if (
            distance(crossing, other.destination) < unit.radius + other.radius &&
            overlap(unit.position, other) === 0
          ) {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        const remaining = Math.abs(distance(point, target.position) - range);
        const reversal = intent.heading
          ? Math.max(0, -(dx * intent.heading.x + dy * intent.heading.y) / travel) *
            (weight.heavy ? 100 : 32)
          : 0;
        const edge =
          Math.max(0, 205 - point.x) +
          Math.max(0, point.x - 1395) +
          Math.max(0, 385 - point.y) +
          Math.max(0, point.y - 655);
        const score =
          distance(point, desired) +
          remaining * (closeGap || retreat ? 1.2 : 0.35) +
          after * 4 +
          edge * 0.8 +
          reversal;
        if (score < bestScore) {
          best = point;
          bestScore = score;
        }
      }
      // Preserve the normal approach whenever it has a valid step.
      if (best) break;
    }
    if (!best) {
      // Reverse a blocked orbit once, rather than rolling a fresh direction every frame.
      intent.side *= -1;
      return;
    }
    const travel = Math.hypot(best.x - unit.position.x, best.y - unit.position.y);
    const kind =
      underPressure && retreat
        ? 'dodge'
        : attacking && closeGap && intent.flying
          ? 'flight'
          : attacking && closeGap && !intent.ranged
            ? 'dash'
            : 'advance';
    return {
      to: best,
      kind,
      duration:
        kind === 'advance' ? clamp(travel / 240, 0.24, 0.65) : clamp(travel / 900, 0.18, 0.32),
      height: kind === 'flight' ? 55 : kind === 'dodge' ? 8 : kind === 'dash' ? 9 : 0,
    };
  }
}
