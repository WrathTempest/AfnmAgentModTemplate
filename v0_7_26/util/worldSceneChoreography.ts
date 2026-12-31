import type { WorldInterpolation } from '../types/worldSceneAnimation';
import type {
  WorldAttachmentPath,
  WorldBeat,
  WorldChoreography,
  WorldMark,
  WorldMovement,
  WorldPerformer,
} from '../types/worldSceneChoreography';
import type { WorldScenePoint, WorldScenePlane } from '../types/worldSceneSite';
import { interpolate } from './worldSceneAnimation';

interface Move<Action extends WorldMovement> {
  action: Action;
  from: WorldMark;
  to: WorldMark;
  distance: number;
}

function plan<Action extends WorldMovement>(
  prior: WorldMark,
  action: Action,
  first: boolean,
): Move<Action> {
  const [forward, lateral] = action.to ?? [prior.forward, prior.lateral];
  const to = { ...prior, forward, lateral, altitude: action.altitude ?? prior.altitude };
  let from = prior;
  if (first && action.to && action.entry) {
    const angle = Math.atan2(lateral, forward || 0.001);
    const distance = action.entry?.distance ?? 0;
    from = {
      ...to,
      forward: forward + Math.cos(angle) * distance,
      lateral: lateral + Math.sin(angle) * distance,
      altitude: action.entry?.altitude ?? to.altitude,
    };
  }
  return { action, from, to, distance: Math.hypot(forward - from.forward, lateral - from.lateral) };
}

/** Constant walking speed between short acceleration and braking ramps.
 * Return both position and its derivative so gait and facing follow the same path. */
function curve(u: number, seconds: number, mode: WorldMovement['interpolation']): [number, number] {
  if (mode === 'stride') {
    const ramp = Math.min(0.24, 0.34 / Math.max(0.01, seconds)),
      den = 1 - ramp;
    if (u < ramp) return [(u * u) / (2 * ramp * den), u / (ramp * den)];
    if (u > 1 - ramp) return [1 - (1 - u) ** 2 / (2 * ramp * den), (1 - u) / (ramp * den)];
    return [(u - ramp * 0.5) / den, 1 / den];
  }
  const speed = {
    linear: 1,
    smoothstep: 6 * u * (1 - u),
    easeIn: 2 * u,
    easeOut: 2 * (1 - u),
    easeInOut: 4 * Math.min(u, 1 - u),
  };
  return [interpolate(u, mode), u === 0 || u === 1 ? 0 : speed[mode ?? 'linear']];
}

function perform<Action extends WorldMovement>(
  { action, from, to, distance }: Move<Action>,
  progress: number,
  duration: number,
  plane: WorldScenePlane,
): WorldPerformer<Action> {
  const begin = action.start ?? 0;
  const finish = Math.min(
    action.finish ?? 1,
    action.approachSpeed ? distance / (action.approachSpeed * duration) : 1,
  );
  const interval = Math.max(0.001, finish - begin);
  const u = interpolate((progress - begin) / interval);
  const seconds = Math.max(0.001, (finish - begin) * duration);
  const [f, velocity] = curve(u, seconds, action.interpolation);
  const rate = velocity / seconds;
  let dx = to.forward - from.forward,
    dz = to.lateral - from.lateral;
  let forward = from.forward + dx * f,
    lateral = from.lateral + dz * f;
  if (action.orbit) {
    const [rx, rz] = action.orbit,
      turn = 2 * Math.PI * f;
    forward += rx * Math.sin(turn);
    lateral += rz * (1 - Math.cos(turn));
    dx += rx * 2 * Math.PI * Math.cos(turn);
    dz += rz * 2 * Math.PI * Math.sin(turn);
  }
  dx *= rate;
  dz *= rate;
  const swimming = !!(to.swims && plane.bank);
  const [x, z] = plane.project(forward, lateral, swimming);
  // Project a short tangent too. A path can turn or end at a bank.
  const ahead = 0.025;
  const [nextX, nextZ] =
    Math.hypot(dx, dz) > 0.001
      ? plane.project(forward + dx * ahead, lateral + dz * ahead, swimming)
      : [x, z];
  const vx = nextX - x,
    vz = nextZ - z;
  const height =
    (plane.altitude ?? 0) +
    from.altitude +
    (to.altitude - from.altitude) * f +
    (action.arc ?? 0) * 4 * u * (1 - u);
  return {
    action,
    x,
    z,
    height,
    vx,
    vz,
    speed: Math.hypot(vx, vz) / ahead,
    sinceArrival: (progress - finish) * duration,
    swimming,
    airborne: height > 0.012 && (!!plane.altitude || Math.max(from.altitude, to.altitude) > 0.04),
  };
}

/** Plan once. Sampling is independent of frame rate and can also query an earlier
 * pose, for example the hand position at the instant a projectile was released. */
export function choreograph<Role extends string, Action extends WorldMovement, Cue = never>(
  marks: ReadonlyMap<Role, WorldMark>,
  beats: readonly WorldBeat<NoInfer<Role>, Action, Cue>[],
): WorldChoreography<Role, Action, Cue> {
  if (!beats.length) throw Error('A performance requires at least one beat.');
  const positions = new Map(marks);
  let elapsed = 0,
    position = 0;
  const timeline = beats.map(({ actions, cue, duration, span = 1 }, index) => {
    const moves = new Map<Role, Move<Action>>();
    for (const [name, mark] of positions) {
      const action = actions[name];
      if (!action) throw Error('Missing action for ' + name);
      const move = plan(mark, action, index === 0);
      moves.set(name, move);
      positions.set(name, move.to);
      if (action.speedLimit) duration = Math.max(duration, move.distance / action.speedLimit);
    }
    if (!Number.isFinite(duration) || duration <= 0) throw Error('Invalid beat duration.');
    const beat = { index, moves, cue, duration, start: elapsed, position, span };
    elapsed += duration;
    position += span;
    return beat;
  });
  return {
    duration: elapsed,
    ends: timeline.map((beat) => beat.start + beat.duration),
    sample(time, plane) {
      const beat =
        timeline.find((b) => time < b.start + b.duration) ?? timeline[timeline.length - 1];
      const progress = interpolate((time - beat.start) / beat.duration);
      const cast = new Map<Role, WorldPerformer<Action>>();
      for (const [name, move] of beat.moves)
        cast.set(name, perform(move, progress, beat.duration, plane));
      return {
        cast,
        beat: beat.index,
        progress,
        position: beat.position + progress * beat.span,
        start: beat.start,
        duration: beat.duration,
        cue: beat.cue,
      };
    },
  };
}

/** Sample every end of a handoff against this frame's pose. */
export function sampleAttachment<Anchor>(
  path: WorldAttachmentPath<Anchor>,
  time: number,
  locate: (anchor: Anchor) => WorldScenePoint,
  curve?: WorldInterpolation,
): WorldScenePoint {
  let point = locate(path.from);
  for (const move of path.moves ?? []) {
    if (time < move.start) break;
    const target = locate(move.to);
    if (time >= move.end) {
      point = target;
      continue;
    }
    const u = interpolate(
      (time - move.start) / (move.end - move.start),
      move.interpolation ?? curve,
    );
    point = [
      point[0] + (target[0] - point[0]) * u,
      point[1] + (target[1] - point[1]) * u - (move.arc ?? 0) * Math.sin(Math.PI * u),
    ];
  }
  return point;
}
