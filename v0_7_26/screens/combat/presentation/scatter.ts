import { scatterSprites, type ScatterSprite } from '../scatterMotion';
import type { ArenaPoint } from './motion';
import { ArenaFollowers } from './follow';

export const SCATTER_RELEASE_SPREAD = 0.28;
export const scatterReleaseDelay = (sprite: ScatterSprite): number =>
  (sprite.delay / 250) * SCATTER_RELEASE_SPREAD;

/** Each sprite chases a fixed offset above its owner at its own movement speed. */
export class ArenaScatter {
  private sprites = new Map<string, ScatterSprite[]>();
  private followers = new ArenaFollowers();
  private spawns = new Map<string, { time: number; duration: number }[]>();
  clock = 0;

  advance(delta: number): void {
    this.clock += Math.max(0, Math.min(0.05, delta));
  }

  retain(owner: string, names: string[]): void {
    const active = new Set(names.map((name) => `${owner}:${name}`));
    for (const [key, spawns] of this.spawns) {
      if (!key.startsWith(`${owner}:`) || active.has(key)) continue;
      for (let index = 0; index < spawns.length; index++) {
        this.followers.remove(`${key}:${index}`);
      }
      this.spawns.delete(key);
    }
  }

  sample(
    name: string,
    stacks: number,
    clock: number,
    size: number,
    anchor: ArenaPoint,
    age?: number,
    emission = 0,
    facing = 1,
    owner = '',
  ) {
    let sprites = this.sprites.get(name);
    if (!sprites) {
      sprites = scatterSprites(name, 25);
      this.sprites.set(name, sprites);
    }
    const key = `${owner}:${name}`;
    const count = Math.min(25, Math.max(0, Math.floor(stacks)));
    const spawns = this.spawns.get(key) ?? [];
    for (let index = count; index < spawns.length; index++) {
      this.followers.remove(`${key}:${index}`);
    }
    spawns.length = count;
    this.spawns.set(key, spawns);
    const origin = { x: anchor.x, y: anchor.y - size * 0.55 };
    const meanDepth = sprites.reduce((sum, sprite) => sum + sprite.bottom, 0) / sprites.length;
    return sprites.slice(0, count).map((sprite) => {
      const delay = scatterReleaseDelay(sprite);
      const unit = (size * 8) / 100;
      const spriteSize = sprite.size * unit;
      const target = {
        x: anchor.x - size * 1.2 + sprite.left * unit + spriteSize / 2,
        y: anchor.y - size * 1.3 - sprite.bottom * unit - spriteSize / 2,
      };
      const speed = size * (0.65 + (sprite.size - 2) * 0.55 + (sprite.bottom / 10) * 0.45);
      const spawn = (spawns[sprite.index] ??= {
        time: clock,
        duration: Math.hypot(target.x - origin.x, target.y - origin.y) / speed,
      });
      const progress = Math.min(1, Math.max(0, (clock - spawn.time) / spawn.duration));
      const growth = 0.1 + 0.9 * progress;
      const follower = this.followers.sample(
        `${key}:${sprite.index}`,
        target,
        speed,
        clock,
        origin,
      );
      const shotAge = age === undefined ? undefined : age - emission - delay;
      const firing = shotAge !== undefined && shotAge >= 0;
      const recoilDuration = 0.18 + (sprite.size - 2) * 0.08 + (sprite.bottom / 10) * 0.04;
      const pulse =
        firing && shotAge < recoilDuration ? Math.sin((shotAge / recoilDuration) * Math.PI) : 0;
      return {
        x: follower.x - facing * pulse * 12,
        y: follower.y,
        // Centre the floor footprint at the owner, with shallow depth across
        // the cloud. Its overhead height must not push the footprint backwards.
        groundY:
          follower.y +
          size * 0.55 +
          (size * 0.75 + spriteSize / 2 + (sprite.bottom * 0.7 + meanDepth * 0.3) * unit) *
            progress,
        size: spriteSize * growth * (1 + pulse * 0.18),
        rotation: -facing * pulse * 0.24,
        flash: pulse * 0.45,
        delay,
      };
    });
  }
}
