import { clamp } from './rules';
import type { BattlePosition } from '../types/battle';

export type BattleDeploymentDirection = 'arrive' | 'leave';
export const BATTLE_ARRIVAL_DURATION = 0.64;
export const BATTLE_DEPARTURE_DURATION = 0.58;

interface DeploymentFlight<T> {
  unit: T;
  direction: BattleDeploymentDirection;
  starts?: number;
  delay: number;
  sound: { played: boolean };
}

/** Roster identity survives formation reordering and the renderer's temporary drag preview. */
export class BattleDeploymentFlights<
  T extends { rosterUnitId?: string; position: BattlePosition },
> {
  private entries = new Map<string, DeploymentFlight<T>>();

  setReturnPosition(rosterUnitId: string, position: BattlePosition): void {
    const entry = this.entries.get(rosterUnitId);
    if (entry) entry.unit = { ...entry.unit, position };
  }

  /** Returns one sound cue when a group starts flying, after its artwork is ready. */
  update(units: readonly T[], time: number, ready: (unit: T) => boolean): boolean {
    const present = new Set<string>();
    const arrivalSound = { played: false };
    const departureSound = { played: false };
    let playSound = false;
    let added = 0;
    for (const unit of units) {
      const id = unit.rosterUnitId;
      if (!id) continue;
      present.add(id);
      const previous = this.entries.get(id);
      if (!previous || previous.direction === 'leave') {
        this.entries.set(id, {
          unit,
          direction: 'arrive',
          delay: Math.min(added++ * 0.035, 0.175),
          sound: arrivalSound,
        });
      } else previous.unit = unit;
    }
    for (const [id, entry] of this.entries) {
      if (!present.has(id) && entry.direction !== 'leave') {
        entry.direction = 'leave';
        entry.starts = time;
        entry.sound = departureSound;
      }
      if (entry.starts === undefined && ready(entry.unit)) entry.starts = time + entry.delay;
      if (entry.starts !== undefined && time >= entry.starts && !entry.sound.played) {
        entry.sound.played = true;
        playSound = true;
      }
      if (
        entry.direction === 'leave' &&
        entry.starts !== undefined &&
        time >= entry.starts + BATTLE_DEPARTURE_DURATION
      )
        this.entries.delete(id);
    }
    return playSound;
  }

  flight(
    unit: T,
    time: number,
  ): { direction: BattleDeploymentDirection; elapsed: number } | undefined {
    const entry = unit.rosterUnitId ? this.entries.get(unit.rosterUnitId) : undefined;
    if (!entry) return;
    const elapsed = entry.starts === undefined ? 0 : Math.max(0, time - entry.starts);
    if (entry.direction === 'arrive' && elapsed >= BATTLE_ARRIVAL_DURATION) return;
    return { direction: entry.direction, elapsed };
  }

  departing(): T[] {
    return [...this.entries.values()]
      .filter((entry) => entry.direction === 'leave')
      .map((entry) => entry.unit);
  }
}

export interface BattleDeploymentPose {
  x: number;
  lift: number;
  swordLift: number;
  swordScale: number;
  swordOpacity: number;
  direction: BattleDeploymentDirection;
}

function easeInOut(progress: number): number {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

/** Arrival: brake, step down, absorb the sword at the waist. Departure reverses the boarding. */
export function battleDeploymentMotion(
  direction: BattleDeploymentDirection,
  elapsed: number,
  distance: number,
): BattleDeploymentPose {
  if (direction === 'arrive') {
    const flight = easeInOut(clamp(elapsed / 0.38, 0, 1));
    const landing = easeInOut(clamp((elapsed - 0.38) / 0.1, 0, 1));
    const melt = easeInOut(clamp((elapsed - 0.48) / (BATTLE_ARRIVAL_DURATION - 0.48), 0, 1));
    return {
      direction,
      x: -distance * (1 - flight),
      lift: (28 + 32 * (1 - flight)) * (1 - landing) + Math.sin(landing * Math.PI) * 12,
      swordLift: 28 + 32 * (1 - flight) + melt * 24,
      swordScale: 1 - melt * 0.94,
      swordOpacity: 1 - melt,
    };
  }
  const emerge = easeInOut(clamp(elapsed / 0.12, 0, 1));
  const jump = easeInOut(clamp((elapsed - 0.08) / 0.14, 0, 1));
  const flight = clamp((elapsed - 0.22) / (BATTLE_DEPARTURE_DURATION - 0.22), 0, 1) ** 3;
  return {
    direction,
    x: -distance * flight,
    lift: jump * 28 + Math.sin(jump * Math.PI) * 24 + flight * 40,
    swordLift: 52 - emerge * 24 + flight * 40,
    swordScale: 0.06 + emerge * 0.94,
    swordOpacity: emerge,
  };
}
