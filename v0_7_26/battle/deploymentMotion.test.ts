import { describe, expect, it } from 'vitest';
import {
  BATTLE_ARRIVAL_DURATION,
  BATTLE_DEPARTURE_DURATION,
  BattleDeploymentFlights,
  battleDeploymentMotion,
} from './deploymentMotion';

interface Unit {
  rosterUnitId?: string;
  id: number;
  position: { x: number; y: number };
}
const first: Unit = { rosterUnitId: 'first', id: 1, position: { x: 2, y: 3 } };
const second: Unit = { rosterUnitId: 'second', id: 2, position: { x: 3, y: 3 } };
const ready = () => true;

describe('deployment flights', () => {
  it('flies in every initially loaded unit with staggered arrivals, including delayed artwork', () => {
    const flights = new BattleDeploymentFlights<Unit>();
    expect(flights.update([first, second], 10, () => false)).toBe(false);
    expect(flights.flight(first, 20)?.elapsed).toBe(0);
    expect(flights.update([first, second], 20, ready)).toBe(true);
    expect(flights.flight(first, 20.1)?.elapsed).toBeCloseTo(0.1);
    expect(flights.flight(second, 20.1)?.elapsed).toBeCloseTo(0.065);
    expect(flights.update([first, second], 20.1, ready)).toBe(false);
    expect(flights.update([first, second], 22, ready)).toBe(false);
    expect(flights.flight(second, 22)).toBeUndefined();
  });

  it('keeps a grouped arrival to one sound even when some artwork loads later', () => {
    const flights = new BattleDeploymentFlights<Unit>();
    expect(flights.update([first, second], 10, (unit) => unit === first)).toBe(true);
    expect(flights.update([first, second], 11, ready)).toBe(false);
    expect(flights.flight(second, 11.1)?.elapsed).toBeCloseTo(0.065);
    expect(flights.update([first, second], 11.1, ready)).toBe(false);
  });

  it('keeps departing units until they have boarded and flown away, despite numeric ID reuse', () => {
    const flights = new BattleDeploymentFlights<Unit>();
    flights.update([first, second], 0, ready);
    const reordered = { ...second, id: 1 };
    flights.update([reordered], 2, ready);
    expect(flights.departing()).toEqual([first]);
    expect(flights.flight(first, 2.2)?.direction).toBe('leave');
    expect(flights.flight(reordered, 2.2)).toBeUndefined();
    flights.update([reordered], 2 + BATTLE_DEPARTURE_DURATION, ready);
    expect(flights.departing()).toEqual([]);
  });

  it('does not replay arrivals when a deployed unit is repositioned or its build changes', () => {
    const flights = new BattleDeploymentFlights<Unit>();
    flights.update([first, second], 0, ready);
    const moved = { ...first, id: 2, position: { x: 5, y: 4 } };
    expect(flights.update([second, moved], 2, ready)).toBe(false);
    expect(flights.flight(moved, 2)).toBeUndefined();
    expect(flights.update([], 3, ready)).toBe(true);
    expect(flights.update([], 3.1, ready)).toBe(false);
    expect(flights.departing()).toContainEqual(moved);
    expect(flights.departing()).toHaveLength(2);
  });

  it('replaces an in-progress departure when the same reserve is deployed again', () => {
    const flights = new BattleDeploymentFlights<Unit>();
    expect(flights.update([first], 0, ready)).toBe(true);
    expect(flights.update([], 2, ready)).toBe(true);
    expect(flights.update([first], 2.1, ready)).toBe(true);
    expect(flights.departing()).toEqual([]);
    expect(flights.flight(first, 2.1)).toEqual({ direction: 'arrive', elapsed: 0 });
  });
});

describe('sword boarding motion', () => {
  it('arrives from offscreen on the sword, lands, then melts the sword into the waist', () => {
    const start = battleDeploymentMotion('arrive', 0, 1200);
    expect(start.x).toBe(-1200);
    expect(start.lift).toBe(start.swordLift);
    expect(start.swordOpacity).toBe(1);
    const landing = battleDeploymentMotion('arrive', 0.48, 1200);
    expect(landing.x).toBeCloseTo(0);
    expect(landing.lift).toBeCloseTo(0);
    const melt = battleDeploymentMotion('arrive', 0.56, 1200);
    expect(melt.swordLift).toBeGreaterThan(landing.swordLift);
    expect(melt.swordScale).toBeLessThan(landing.swordScale);
    const end = battleDeploymentMotion('arrive', BATTLE_ARRIVAL_DURATION, 1200);
    expect(end.swordOpacity).toBeCloseTo(0);
    expect(end.lift).toBeCloseTo(0);
  });

  it('reveals the sword, jumps onto it, then accelerates off the left edge', () => {
    const start = battleDeploymentMotion('leave', 0, 1200);
    expect(start.lift).toBe(0);
    expect(start.swordOpacity).toBe(0);
    const jump = battleDeploymentMotion('leave', 0.15, 1200);
    expect(jump.x).toBeCloseTo(0);
    expect(jump.lift).toBeGreaterThan(jump.swordLift);
    const flight = battleDeploymentMotion('leave', 0.4, 1200);
    expect(flight.lift).toBeCloseTo(flight.swordLift);
    expect(flight.x).toBeLessThan(0);
    const end = battleDeploymentMotion('leave', BATTLE_DEPARTURE_DURATION, 1200);
    expect(end.x).toBe(-1200);
  });

  it('accelerates into the arrival and brakes before landing', () => {
    const positions = [0, 0.095, 0.19, 0.285, 0.38].map(
      (time) => battleDeploymentMotion('arrive', time, 1200).x,
    );
    const first = positions[1] - positions[0];
    const second = positions[2] - positions[1];
    const third = positions[3] - positions[2];
    const last = positions[4] - positions[3];
    expect(second).toBeGreaterThan(first * 3);
    expect(third).toBeGreaterThan(last * 3);
    expect(first).toBeCloseTo(last);
  });

  it('continues accelerating after boarding until it leaves the screen', () => {
    const positions = [0.22, 0.31, 0.4, 0.49, 0.58].map(
      (time) => battleDeploymentMotion('leave', time, 1200).x,
    );
    const distances = positions.slice(1).map((position, index) => positions[index] - position);
    expect(distances[1]).toBeGreaterThan(distances[0]);
    expect(distances[2]).toBeGreaterThan(distances[1]);
    expect(distances[3]).toBeGreaterThan(distances[2]);
  });
});
