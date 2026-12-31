import { describe, expect, it } from 'vitest';
import type { ArenaActor } from './scene';
import { ArenaSkirmish, type SkirmishUnit } from './skirmish';
import { ArenaMotion } from './motion';
import type { ArenaFrame } from './playback';

function actor(id: string, side: ArenaActor['side']): ArenaActor {
  const portrait = { image: 'fighter.png', scale: 1 };
  return {
    id,
    side,
    name: id,
    instance: 0,
    kind: 'root',
    waiting: false,
    slot: 0,
    hp: 100,
    alive: true,
    scale: 1,
    buffs: [],
    techniques: [],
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

describe('blocked fighter footwork', () => {
  it.each(['player', 'enemy'] as const)(
    'finds a clear route around allies instead of leaving the %s motionless',
    (side) => {
      const opponent = side === 'player' ? 'enemy' : 'player';
      const unit = (
        id: string,
        team: ArenaActor['side'],
        x: number,
        y: number,
        radius: number,
      ): SkirmishUnit => {
        const position = { x: side === 'player' ? x : 1600 - x, y };
        return { actor: actor(id, team), position, destination: position, radius };
      };
      const fighter = unit('fighter', side, 500, 520, 40);
      const target = unit('target', opponent, 1100, 520, 40);
      const allies = [unit('ally-a', side, 600, 440, 65), unit('ally-b', side, 600, 600, 65)];
      const skirmish = new ArenaSkirmish(41);
      skirmish.engage(fighter.actor, target.actor.id, false, false);
      const step = skirmish.plan(fighter, [fighter, target, ...allies], 50, true);
      expect(step).toBeDefined();
      if (!step) throw new Error('No route around allied fighters');
      expect(
        Math.hypot(step.to.x - fighter.position.x, step.to.y - fighter.position.y),
      ).toBeGreaterThan(12);
      for (const other of [target, ...allies]) {
        const dx = step.to.x - fighter.position.x;
        const dy = step.to.y - fighter.position.y;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((other.destination.x - fighter.position.x) * dx +
              (other.destination.y - fighter.position.y) * dy) /
              (dx * dx + dy * dy),
          ),
        );
        const distance = Math.hypot(
          fighter.position.x + dx * t - other.position.x,
          (fighter.position.y + dy * t - other.position.y) * 0.85,
        );
        expect(distance).toBeGreaterThanOrEqual(fighter.radius + other.radius);
      }
    },
  );

  it('resumes player movement when allies block its approach, and generates no steps while paused', () => {
    const player = actor('player', 'player');
    const guards = [
      actor('ally-a', 'player'),
      actor('ally-b', 'player'),
      actor('target', 'enemy'),
    ].map((guard) => ({ ...guard, kind: 'guardian' as const }));
    const frame: ArenaFrame = {
      scene: { actors: [player, ...guards], player: 'player', enemy: 'target', round: 41 },
      layers: [],
      started: [],
      impacts: [],
      completed: [],
      clock: 50,
      rate: 1,
      pending: 1,
      compressed: 0,
    };
    const motion = new ArenaMotion(41);
    const layout = {
      edge: () => 1440,
      footprint: (entry: ArenaActor) => ({
        width: (entry.id.startsWith('ally') ? 65 : 40) / 0.35,
        height: 100,
      }),
    };
    motion.update(frame, 0, true, () => true, layout);
    const positions = new Map([
      ['player', { x: 500, y: 520 }],
      ['target', { x: 1100, y: 520 }],
      ['ally-a', { x: 600, y: 440 }],
      ['ally-b', { x: 600, y: 600 }],
    ]);
    for (const [id, position] of positions) {
      const body = motion.bodies.get(id);
      if (!body) throw new Error('Missing fighter');
      body.position = position;
    }
    let travel = 0;
    for (let index = 0; index < 3600; index++) {
      const previous = motion.bodies.get('player')?.position;
      motion.update(frame, 1 / 60, false, () => true, layout);
      const current = motion.bodies.get('player')?.position;
      if (previous && current) travel += Math.hypot(current.x - previous.x, current.y - previous.y);
    }
    expect(travel).toBeGreaterThan(100);
    const body = motion.bodies.get('player');
    if (!body) throw new Error('Missing player');
    const paused = { ...frame, pending: 0 };
    // Let an already-started movement finish before checking for new decisions.
    for (let index = 0; index < 180; index++)
      motion.update(paused, 1 / 60, false, () => true, layout);
    const stopped = { ...body.position };
    for (let index = 0; index < 180; index++)
      motion.update(paused, 1 / 60, false, () => true, layout);
    expect(body.position).toEqual(stopped);
    expect(body.clip).toBeUndefined();
  });
});
