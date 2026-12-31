import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition } from '../types/battle';
import { BattlePlayback } from './playback';
import { BattleSimulation } from './simulation';
function fixture(deaths: number[] = []) {
  const martial: BattleArt = {
    name: 'idle',
    icon: '',
    type: 'martial',
    school: 'fist',
    role: 'striker',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
    castTime: 1,
    cooldown: 1,
    effects: [],
  };
  const unit: BattleUnitDefinition = {
    name: 'unit',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'fist',
    arts: { martial },
  };
  const entry: BattleRosterUnit = {
    id: 'ally',
    source: 'sectMember',
    sourceId: 'ally',
    unit,
    availability: 'available',
    knownArts: [martial.name],
    unlockedSlots: ['martial'],
  };
  const simulation = BattleSimulation.create(
    { arts: { idle: martial }, enemies: { enemy: unit }, buffs: {} },
    {
      name: 'test',
      description: '',
      background: '',
      width: 20,
      depth: 8,
      deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
      capacity: 1,
      enemies: Array.from(
        { length: Math.max(1, deaths.length) },
        (_, index) => ({
          unit: 'enemy',
          position: { x: 12, y: 2 + index * 2 },
        }),
      ),
    },
    [entry],
    {
      name: '',
      treasures: [],
      units: [{ rosterUnitId: 'ally', position: { x: 4, y: 4 } }],
    },
    42,
  );
  simulation.state.actors
    .filter((actor) => actor.side === 'enemy')
    .forEach((actor, index) => {
      actor.expiresAt = deaths[index];
    });
  return new BattlePlayback(simulation);
}
describe('battle playback', () => {
  it('runs at the selected speed until a death', () => {
    const playback = fixture();
    playback.advance(0.5, 4);
    expect(playback.simulation.time).toBeCloseTo(2);
    expect(playback.time).toBeCloseTo(2);
    expect(playback.timeScale).toBe(1);
  });
  it.each([1, 2, 4, 8])(
    'keeps moving through a brief death slowdown at %ix',
    (speed) => {
      const playback = fixture([0.2, 10]);
      playback.advance(0.2 / speed + 0.005, speed);
      expect(playback.timeScale).toBeGreaterThanOrEqual(0.15);
      expect(playback.timeScale).toBeLessThan(0.2);
      const initialScale = playback.timeScale;
      const time = playback.time;
      const tick = playback.simulation.state.tick;
      playback.advance(0.04, speed);
      expect(playback.time).toBeGreaterThan(time);
      expect(playback.timeScale).toBeGreaterThan(initialScale);
      playback.advance(0.1, speed);
      expect(playback.simulation.state.tick).toBeGreaterThan(tick);
      expect(playback.timeScale).toBeGreaterThan(0.15);
      expect(playback.timeScale).toBeLessThan(1);
      playback.advance(0.03, speed);
      expect(playback.timeScale).toBe(1);
    },
  );
  it('coalesces simultaneous deaths and can slow down again on a later death', () => {
    const playback = fixture([0.2, 0.2, 0.8, 10]);
    playback.advance(0.55, 1);
    expect(playback.timeScale).toBe(1);
    expect(
      playback.simulation.state.actors.filter((actor) => actor.defeated),
    ).toHaveLength(2);
    while (playback.simulation.time < 0.8) playback.advance(0.005, 1);
    expect(playback.timeScale).toBeGreaterThanOrEqual(0.15);
    expect(playback.timeScale).toBeLessThan(0.2);
  });
  it.each([1, 2, 4, 8])(
    'keeps the final impact moving at %ix until the slowdown completes',
    (speed) => {
      const playback = fixture([0.2]);
      playback.advance(0.2 / speed + 0.005, speed);
      expect(playback.simulation.state.result?.outcome).toBe('victory');
      expect(playback.finished).toBe(false);
      expect(playback.timeScale).toBeGreaterThan(0);
      expect(playback.timeScale * speed).toBeGreaterThan(0.44);
      expect(playback.timeScale * speed).toBeLessThanOrEqual(0.45);
      const finalState = playback.simulation.snapshot();
      const start = playback.time;
      playback.advance(0.15, speed);
      const early = playback.time - start;
      const middle = playback.time;
      playback.advance(0.15, speed);
      expect(playback.time - middle).toBeLessThan(early);
      expect(playback.timeScale).toBeGreaterThan(0);
      expect(playback.finished).toBe(false);
      playback.advance(0.15, speed);
      expect(playback.timeScale * speed).toBeGreaterThan(0.25);
      expect(playback.finished).toBe(false);
      const moving = playback.time;
      playback.advance(0.55, speed === 1 ? 8 : 1);
      expect(playback.time).toBeGreaterThan(moving);
      expect(playback.timeScale).toBeGreaterThan(0);
      expect(playback.finished).toBe(false);
      playback.advance(0.15, speed);
      expect(playback.finished).toBe(true);
      expect(playback.timeScale).toBe(0);
      // Stop with the final corpse and impact still visible.
      expect(playback.time - playback.simulation.time).toBeGreaterThan(0.2);
      expect(playback.time - playback.simulation.time).toBeLessThan(0.3);
      expect(playback.simulation.snapshot()).toEqual(finalState);
      const stopped = playback.time;
      playback.advance(1, 1);
      expect(playback.time).toBe(stopped);
    },
  );
  it('preserves the deterministic result and does not replay saved death events', () => {
    const playback = fixture([0.2, 0.8]);
    playback.advance(0.21, 1);
    const saved = playback.simulation.snapshot();
    const resumed = new BattlePlayback(
      new BattleSimulation(playback.simulation.catalogue, saved),
    );
    expect(resumed.timeScale).toBe(1);
    const direct = new BattleSimulation(playback.simulation.catalogue, saved);
    direct.advance(2);
    resumed.advance(3, 8);
    expect(resumed.finished).toBe(true);
    expect(resumed.simulation.snapshot()).toEqual(direct.snapshot());
    const completed = new BattlePlayback(
      new BattleSimulation(direct.catalogue, direct.snapshot()),
    );
    expect(completed.finished).toBe(true);
  });
});
