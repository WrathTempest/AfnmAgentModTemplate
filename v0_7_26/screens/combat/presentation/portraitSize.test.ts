import { describe, expect, it } from 'vitest';
import { combatActorSize, combatActorPortraitSize, combatPortraitSize } from './portraitSize';
import type { ArenaActor } from './scene';
import { combatCanvasTransform, combatScreenPoint, initialCombatCamera } from './camera';

describe('combat creature sizing', () => {
  it('enlarges creature portraits by twenty percent while keeping character sizing', () => {
    const character: Pick<ArenaActor, 'scale' | 'kind' | 'waiting' | 'side'> = {
      scale: 1.5,
      kind: 'root',
      waiting: false,
      side: 'enemy',
    };
    expect(combatActorPortraitSize({ ...character, isCreature: true }, 1)).toBeCloseTo(
      combatActorPortraitSize(character, 1) * 1.2,
    );
    expect(combatActorPortraitSize({ ...character, isCreature: false }, 1)).toBe(
      combatActorPortraitSize(character, 1),
    );
  });
  const art = { image: { width: 1000, height: 1000 }, bounds: { width: 400, height: 800 } };
  const actor = (scale: number): Pick<ArenaActor, 'scale' | 'kind' | 'waiting' | 'side'> => ({
    scale,
    kind: 'root',
    waiting: false,
    side: 'enemy',
  });

  it('keeps a boss towering but readable across wide and tall windows', () => {
    const boss = { ...actor(2), side: 'enemy' } satisfies Pick<
      ArenaActor,
      'scale' | 'kind' | 'waiting' | 'side'
    >;
    const art = { image: { width: 1000, height: 1000 }, bounds: { width: 850, height: 950 } };
    const dimensions = combatPortraitSize(art, art, combatActorPortraitSize(boss, 1), 2, 2);
    const camera = initialCombatCamera();
    const player = { ...boss, side: 'player', scale: 1 } satisfies Pick<
      ArenaActor,
      'scale' | 'kind' | 'waiting' | 'side'
    >;
    expect(dimensions.height / combatActorPortraitSize(player, 1)).toBeGreaterThan(2.5);
    for (const windowHeight of [711, 998]) {
      const rect = { left: 0, top: 0, width: 1535, height: windowHeight };
      const feet = combatScreenPoint({ x: 1050, y: 490 }, rect, camera);
      const height =
        dimensions.height * combatCanvasTransform(rect.width, rect.height, camera).scale;
      // Keep at least 90% of the silhouette visible in a short, wide viewport.
      expect(feet.y - height).toBeGreaterThan(-height * 0.1);
    }
    expect(combatActorSize(boss, 1)).toBe(310);
  });

  it('keeps normal enemies, the player and summons compact and preserves a giant through horde promotion', () => {
    for (const scale of [0.6, 1]) {
      const enemy = { ...actor(scale), side: 'enemy' } satisfies Pick<
        ArenaActor,
        'scale' | 'kind' | 'waiting' | 'side'
      >;
      expect(combatActorPortraitSize(enemy, 1)).toBe(combatActorSize(enemy, 1));
    }
    const player = { ...actor(2), side: 'player' } satisfies Pick<
      ArenaActor,
      'scale' | 'kind' | 'waiting' | 'side'
    >;
    expect(combatActorPortraitSize(player, 1)).toBe(combatActorSize(player, 1));
    const summon = { ...player, side: 'enemy', kind: 'guardian' } satisfies Pick<
      ArenaActor,
      'scale' | 'kind' | 'waiting' | 'side'
    >;
    expect(combatActorPortraitSize(summon, 1)).toBe(combatActorSize(summon, 1));
    const boss = { ...actor(2), side: 'enemy' } satisfies Pick<
      ArenaActor,
      'scale' | 'kind' | 'waiting' | 'side'
    >;
    expect(combatActorPortraitSize({ ...boss, kind: 'reserve' }, 1)).toBe(
      combatActorPortraitSize(boss, 1),
    );
  });

  it('preserves authored tiny and giant sizes outside the former clamp', () => {
    for (const scale of [0.1, 0.5, 1, 2.5, 3]) {
      const dimensions = combatPortraitSize(
        art,
        art,
        combatActorSize(actor(scale), 1),
        scale,
        scale,
      );
      expect(dimensions.width).toBeCloseTo(155 * 0.4 * scale);
      expect(dimensions.height).toBeCloseTo(155 * 0.8 * scale);
    }
  });

  it('retains the difference between a small silhouette and art that fills its canvas', () => {
    const tiny = { image: { width: 1000, height: 1000 }, bounds: { width: 200, height: 100 } };
    const giant = { image: { width: 1000, height: 1000 }, bounds: { width: 800, height: 950 } };
    const small = combatPortraitSize(tiny, tiny, combatActorSize(actor(0.6), 1), 0.6, 0.6);
    const big = combatPortraitSize(giant, giant, combatActorSize(actor(2.5), 1), 2.5, 2.5);
    expect(small.height).toBeCloseTo(9.3);
    expect(big.height).toBeCloseTo(368.125);
  });

  it('applies compensating attack pose scales once and contains landscape art', () => {
    const pose = { image: { width: 1000, height: 1000 }, bounds: { width: 200, height: 400 } };
    expect(combatPortraitSize(pose, art, 155, 2, 1)).toEqual(
      combatPortraitSize(art, art, 155, 1, 1),
    );
    const landscape = { image: { width: 2000, height: 1000 } };
    expect(combatPortraitSize(landscape, landscape, 155, 1, 1)).toEqual({
      width: 155,
      height: 77.5,
    });
  });
});
