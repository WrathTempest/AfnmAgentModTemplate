import { describe, expect, it } from 'vitest';
import { projectBattlePosition } from './arenaGeometry';
import { battleDeathMotion, BATTLE_DEATH_DURATION } from './deathMotion';

const encounter = { width: 20, depth: 8 };
const event = { time: 2, from: { x: 2, y: 2 }, to: { x: 6, y: 4 } };

describe('battle death motion', () => {
  it('flies away from the killing impact in projected battlefield space', () => {
    const from = projectBattlePosition(event.from, encounter);
    const to = projectBattlePosition(event.to, encounter);
    const motion = battleDeathMotion(event, 2.35, encounter);
    expect(motion.x * (to.x - from.x) + motion.y * (to.y - from.y)).toBeGreaterThan(0);
    expect(motion.x * (to.y - from.y) - motion.y * (to.x - from.x)).toBeCloseTo(0);
    const reverse = battleDeathMotion(
      { ...event, from: event.to, to: event.from },
      2.35,
      encounter,
    );
    expect(reverse.x).toBeCloseTo(-motion.x);
    expect(reverse.y).toBeCloseTo(-motion.y);
    expect(reverse.rotation).toBeCloseTo(-motion.rotation);
  });

  it('starts at the impact, rises while fading and lands fully transparent', () => {
    expect(battleDeathMotion(event, event.time, encounter)).toEqual({
      x: 0,
      y: 0,
      lift: 0,
      rotation: 0,
      opacity: 1,
    });
    const middle = battleDeathMotion(event, event.time + BATTLE_DEATH_DURATION / 2, encounter);
    expect(middle.lift).toBeGreaterThan(0);
    expect(middle.opacity).toBeCloseTo(0.5);
    const end = battleDeathMotion(event, event.time + BATTLE_DEATH_DURATION + 1, encounter);
    expect(Math.hypot(end.x, end.y)).toBeCloseTo(110);
    expect(end.lift).toBe(0);
    expect(end.opacity).toBe(0);
  });

  it('only fades when no attack direction exists', () => {
    const motion = battleDeathMotion({ ...event, from: event.to }, 2.35, encounter);
    expect(motion.x).toBe(0);
    expect(motion.y).toBe(0);
    expect(motion.lift).toBe(0);
    expect(motion.rotation).toBe(0);
    expect(motion.opacity).toBeCloseTo(0.5);
  });
});
