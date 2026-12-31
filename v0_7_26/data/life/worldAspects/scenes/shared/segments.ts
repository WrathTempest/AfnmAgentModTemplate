import { windSprite } from '../../../../vfx/sprites/wind';
import type {
  WorldActorTrack,
  WorldFacing,
  WorldMotion,
  WorldSceneTrack,
  WorldSpriteTrack,
  WorldEffectTrack,
} from '../../../../../types/worldSceneAnimation';
import { sampleMotion } from '../../../../../util/worldSceneAnimation';
import { props } from './props';

/** Move the traveller, or show a second impression of the same participant. */
type Performance = Omit<WorldActorTrack, 'kind' | 'participant'>;
export function actor(motion: Performance): WorldActorTrack {
  return { kind: 'actor', participant: 'traveller', ...motion };
}
export function echo(motion: Performance): WorldActorTrack {
  return { kind: 'echo', participant: 'traveller', ...motion };
}

export function supportPose(time: number, start: number, end: number) {
  return time > start && time < end ? 'support' : 'idle';
}

/** A single pass through the sprite sheet. Outside its time window the effect is hidden. */
export function effect(
  sheet: WorldEffectTrack['sheet'],
  {
    start,
    duration,
    ...placement
  }: Omit<WorldEffectTrack, 'kind' | 'phase' | 'sheet'> & { start: number; duration: number },
): WorldEffectTrack {
  return { kind: 'effect', sheet, phase: (time) => (time - start) / duration, ...placement };
}

/** A single flash eases in and out within its first and last frames. */
export function flashOpacity(phase: number) {
  return Math.max(0, Math.min(1, phase * 8, (1 - phase) * 6));
}

export function flash(sheet: WorldEffectTrack['sheet'], options: Parameters<typeof effect>[1]) {
  const { start, duration } = options;
  return effect(sheet, {
    ...options,
    opacity: (t) => flashOpacity((t - start) / duration) * sampleMotion(options.opacity ?? 1, t),
  });
}

export function include(visible: boolean, ...tracks: WorldSceneTrack[]) {
  return visible ? tracks : [];
}

/** Stretch the cord between moving endpoints. */
export function cord({
  fromX,
  fromY,
  toX,
  toY,
  opacity,
}: {
  fromX: WorldMotion;
  fromY: WorldMotion;
  toX: WorldMotion;
  toY: WorldMotion;
  opacity?: WorldMotion;
}): WorldSpriteTrack {
  const dx = (t: number) => sampleMotion(toX, t) - sampleMotion(fromX, t);
  const dy = (t: number) => sampleMotion(toY, t) - sampleMotion(fromY, t);
  return {
    kind: 'sprite',
    image: props.fateCord,
    opacity,
    depth: 0.04,
    x: (t) => (sampleMotion(fromX, t) + sampleMotion(toX, t)) / 2,
    y: (t) => (sampleMotion(fromY, t) + sampleMotion(toY, t)) / 2,
    width: (t) => Math.hypot(dx(t), dy(t)),
    rotation: (t) => Math.atan2(dy(t), dx(t)),
  };
}

/** The path describes the tip of the brush. Offset the centre to keep the tip on the paper. */
export function brush({
  x,
  y,
  rotation,
  opacity,
}: Pick<WorldSpriteTrack, 'x' | 'y' | 'opacity'> & { rotation: WorldMotion }): WorldSpriteTrack {
  return {
    kind: 'sprite',
    image: props.brush,
    rotation,
    opacity,
    width: 1.53,
    depth: 0.28,
    x: (t) => sampleMotion(x, t) + 0.92 * Math.cos(sampleMotion(rotation, t) - 0.84),
    y: (t) => sampleMotion(y, t) + 0.92 * Math.sin(sampleMotion(rotation, t) - 0.84),
  };
}

export function gust({
  phase,
  x,
  y,
  facing = 'forward',
  width = 4.21,
}: Pick<WorldEffectTrack, 'x' | 'y' | 'phase'> & {
  facing?: WorldFacing;
  width?: number;
}): WorldEffectTrack {
  return {
    kind: 'effect',
    sheet: windSprite,
    phase,
    y,
    width,
    facing,
    opacity: 0.89,
    depth: -0.24,
    x: (t) =>
      sampleMotion(x, t) + (facing === 'forward' ? 1 : -1) * (sampleMotion(phase, t) - 0.5) * 2.19,
  };
}
