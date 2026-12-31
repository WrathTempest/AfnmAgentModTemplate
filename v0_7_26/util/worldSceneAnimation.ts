import type {
  WorldInterpolation,
  WorldMotion,
  WorldSceneTrack,
  WorldSceneTracks,
  WorldSpriteImage,
  WorldValue,
} from '../types/worldSceneAnimation';

/** Stable scene variations, independent of frame rate and evaluation order. */
export function sceneRandom(seed: number) {
  let hash = Math.imul(seed ^ 0x809efa11, 0x9e3779b9);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

const interpolation: Record<WorldInterpolation, (progress: number) => number> = {
  linear: (u) => u,
  smoothstep: (u) => u * u * (3 - 2 * u),
  easeIn: (u) => u * u,
  easeOut: (u) => u * (2 - u),
  easeInOut: (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)),
};

export function interpolate(progress: number, curve: WorldInterpolation = 'linear') {
  return interpolation[curve](Math.max(0, Math.min(1, progress)));
}

export function sampleMotion(motion: WorldMotion, time: number): number {
  if (typeof motion === 'number') return motion;
  if (typeof motion === 'function') return motion(time);
  if (time <= motion[0].time) return motion[0].value;
  let low = 0;
  let high = motion.length - 1;
  if (time >= motion[high].time) return motion[high].value;
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (motion[middle].time <= time) low = middle;
    else high = middle;
  }
  const from = motion[low];
  const to = motion[high];
  const progress = (time - from.time) / (to.time - from.time);
  return from.value + (to.value - from.value) * interpolate(progress, to.interpolation);
}

function valueAt<T extends WorldSpriteImage | number>(value: WorldValue<T>, time: number): T {
  return typeof value === 'function' ? value(time) : value;
}

/** Sample a visible track without drawing, resolving assets or changing scene state. */
export function sampleWorldTrack(track: WorldSceneTrack, time: number) {
  const at = (value: WorldMotion) => sampleMotion(value, time);
  const x = at(track.x);
  const y = at(track.y);
  const opacity = at(track.opacity ?? (track.kind === 'shadow' ? 0.45 : 1));
  const kind = track.kind;
  switch (kind) {
    case 'actor':
    case 'echo':
      return {
        kind,
        center: track.center && { height: at(track.center.height), width: at(track.center.width) },
        maxWidth: track.maxWidth === undefined ? undefined : at(track.maxWidth),
        participant: track.participant,
        pose: valueAt(track.pose, time),
        height: track.height === undefined ? undefined : at(track.height),
        x,
        y,
        opacity,
        skew: at(track.skew ?? 0),
        lift: at(track.lift ?? 0),
        widthScale: at(track.widthScale ?? 1),
        shadow: track.shadow ?? kind !== 'echo',
        depth: at(track.depth ?? (kind === 'echo' ? y - 0.06 : y)),
        lean: at(track.lean ?? 0),
        crouch: at(track.crouch ?? 0),
        facing: valueAt(track.facing ?? (kind === 'actor' ? 'forward' : 'backward'), time),
      };
    case 'figure':
      return {
        center: track.center && { height: at(track.center.height), width: at(track.center.width) },
        maxWidth: track.maxWidth === undefined ? undefined : at(track.maxWidth),
        accessory: track.accessory && {
          ...track.accessory,
          width: at(track.accessory.width),
          opacity: at(track.accessory.opacity ?? 1),
        },
        kind,
        image: valueAt(track.image, time),
        x,
        y,
        opacity,
        skew: at(track.skew ?? 0),
        height: at(track.height),
        lean: at(track.lean ?? 0),
        lift: at(track.lift ?? 0),
        widthScale: at(track.widthScale ?? 1),
        shadow: track.shadow ?? true,
        depth: at(track.depth ?? y),
        facing: valueAt(track.facing ?? 'backward', time),
      };
    case 'sprite':
      return {
        kind,
        image: valueAt(track.image, time),
        height: track.height === undefined ? undefined : at(track.height),
        visible: at(track.visible ?? 1),
        facing: valueAt(track.facing ?? 'forward', time),
        x,
        y,
        opacity,
        skew: at(track.skew ?? 0),
        width: at(track.width),
        rotation: at(track.rotation ?? 0),
        depth: at(track.depth ?? 0.1),
      };
    case 'effect':
      return {
        kind,
        sheet: track.sheet,
        segment: track.segment,
        height: track.height === undefined ? undefined : at(track.height),
        rotation: at(track.rotation ?? 0),
        phase: at(track.phase),
        x,
        y,
        opacity,
        skew: at(track.skew ?? 0),
        width: at(track.width),
        facing: valueAt(track.facing ?? 'forward', time),
        depth: at(track.depth ?? 0.15),
      };
    case 'shadow':
      return {
        kind,
        x,
        y,
        opacity,
        skew: at(track.skew ?? 0),
        width: at(track.width),
        height: track.height === undefined ? undefined : at(track.height),
        rotation: at(track.rotation ?? 0),
      };
  }
}

/** Fixed tracks and coordinated groups share one clock and visibility convention. */
export function sampleWorldTracks(tracks: WorldSceneTracks, time: number) {
  const active = typeof tracks === 'function' ? tracks(time) : tracks;
  return active
    .filter(
      (track) =>
        (track.start === undefined || time >= track.start) &&
        (track.end === undefined || time < track.end),
    )
    .map((track) => sampleWorldTrack(track, time));
}
