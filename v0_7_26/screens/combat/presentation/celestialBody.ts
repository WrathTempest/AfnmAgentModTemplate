import { isCelestialBodyBuff } from '../../../util/celestialCombatImage';
import type { ArenaActor, ArenaScene } from './scene';

export const CELESTIAL_TRANSITION_SECONDS = 0.5;

export interface CelestialBodyTarget {
  readonly image: string;
  readonly size: number;
}

export interface CelestialBodySample extends CelestialBodyTarget {
  readonly angle: number;
  readonly opacity: number;
}

export interface CelestialBodyPlacement extends CelestialBodySample {
  readonly x: number;
  readonly y: number;
}

/** Sky visuals follow captured combat state, independently of queued attack impacts. */
export function celestialBodyTargets(
  scene: ArenaScene,
): ReadonlyMap<string, CelestialBodyTarget | undefined> {
  return new Map(
    scene.actors
      .filter((actor) => actor.kind === 'root' || actor.kind === 'party')
      .map((actor) => {
        const buff = actor.buffs.find(
          (entry) =>
            entry.stacks > 0 &&
            isCelestialBodyBuff(entry.name) &&
            entry.combatImage?.position === 'floating',
        );
        const image = buff?.combatImage;
        return [
          actor.id,
          actor.alive && buff && image?.position === 'floating'
            ? {
                image: image.image,
                size: 260 * Math.max(1, Math.min(4, 1 + buff.stacks * (image.stacksScale ?? 0))),
              }
            : undefined,
        ];
      }),
  );
}

class LinearTransition {
  private from: number;
  private elapsed = CELESTIAL_TRANSITION_SECONDS;
  target: number;
  value: number;

  constructor(value: number) {
    this.from = this.target = this.value = value;
  }

  get active(): boolean {
    return this.value !== this.target;
  }

  advance(delta: number): void {
    this.elapsed = Math.min(CELESTIAL_TRANSITION_SECONDS, this.elapsed + Math.max(0, delta));
    const progress = this.elapsed / CELESTIAL_TRANSITION_SECONDS;
    this.value = progress === 1 ? this.target : this.from + (this.target - this.from) * progress;
  }

  retarget(target: number): void {
    if (target === this.target) return;
    this.from = this.value;
    this.target = target;
    this.elapsed = 0;
  }
}

interface SkyLayer {
  angle: LinearTransition;
  opacity: LinearTransition;
}

/** One owner, one size, one frame update. Sampling never changes animation state. */
export class CelestialBody {
  private size?: LinearTransition;
  private layers = new Map<string, SkyLayer>();
  private frame: readonly CelestialBodySample[] = [];

  get transitioning(): boolean {
    return (
      Boolean(this.size?.active) ||
      [...this.layers.values()].some((layer) => layer.angle.active || layer.opacity.active)
    );
  }

  update(
    target: CelestialBodyTarget | undefined,
    delta: number,
    ready: (image: string) => boolean,
  ): void {
    this.size?.advance(delta);
    for (const [image, layer] of this.layers) {
      layer.angle.advance(delta);
      layer.opacity.advance(delta);
      if (!layer.opacity.active && layer.opacity.value === 0) this.layers.delete(image);
    }
    if (target) {
      this.size ??= new LinearTransition(target.size);
      this.size.retarget(target.size);
    }
    // Hold the visible artwork while a replacement loads, without freezing growth.
    if (!target || ready(target.image)) {
      if (target && !this.layers.has(target.image)) {
        this.layers.set(target.image, {
          angle: new LinearTransition(-Math.PI / 2),
          opacity: new LinearTransition(0),
        });
      }
      for (const [image, layer] of this.layers) {
        const selected = image === target?.image;
        layer.angle.retarget(selected ? 0 : Math.PI / 2);
        layer.opacity.retarget(selected ? 1 : 0);
      }
    }
    this.frame = [...this.layers].map(([image, layer]) => ({
      image,
      size: this.size?.value ?? 260,
      angle: layer.angle.value,
      opacity: layer.opacity.value,
    }));
    if (!target && !this.layers.size) this.size = undefined;
  }

  samples(): readonly CelestialBodySample[] {
    return this.frame;
  }
}

export function placeCelestialBody(
  actor: Pick<ArenaActor, 'side' | 'kind' | 'slot'>,
  sample: CelestialBodySample,
  index: number,
  vfxScale: number,
  accessible: boolean,
  skyBottom = 175,
): CelestialBodyPlacement {
  const angle = accessible ? 0 : sample.angle;
  const radius = sample.size * vfxScale * 0.5 + 100;
  const x =
    (actor.side === 'player' ? 470 : 1130) +
    (actor.kind === 'party'
      ? Math.min(3, actor.slot) * 45 * (actor.side === 'player' ? 1 : -1)
      : 0);
  return {
    ...sample,
    angle,
    x: x + Math.sin(angle) * radius,
    y: skyBottom - index * 8 - sample.size * vfxScale * 0.5 + (1 - Math.cos(angle)) * radius,
  };
}
