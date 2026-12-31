import type { WorldMovement } from '../../../../../types/worldSceneChoreography';
import type { WorldScenePoint } from '../../../../../types/worldSceneSite';

/** Poses use the same movement primitives as free-standing props. A gesture
 * approaches its mark before acting, while travel occupies the entire beat. */
export interface Action extends WorldMovement {
  pose: string;
  gait?: 'walk' | 'run' | 'jump' | 'fly' | 'land';
  lean?: number;
  dip?: number;
  hold?: boolean;
  block?: boolean;
}

const gesture =
  (pose: string, lean = 0, dip = 0, hold = false, options: Partial<Action> = {}) =>
  (...mark: [] | WorldScenePoint): Action => ({
    pose,
    entry: { distance: 0 },
    lean,
    dip,
    hold,
    interpolation: 'stride',
    speedLimit: 0.14,
    approachSpeed: 0.105,
    finish: 0.78,
    ...options,
    to: mark.length ? mark : undefined,
  });

const travel =
  (gait: Action['gait'], speedLimit: number) =>
  (...mark: [] | WorldScenePoint): Action => ({
    pose: 'idle',
    gait,
    speedLimit,
    interpolation: 'stride',
    to: mark.length ? mark : undefined,
    entry: mark.length
      ? {
          distance: Math.max(0, Math.min(0.19, 0.7 - Math.hypot(...mark))),
          altitude: gait === 'land' ? 0.24 : undefined,
        }
      : undefined,
  });

export const act = {
  walk: travel('walk', 0.14),
  run: travel('run', 0.27),
  fly: travel('fly', 0.27),
  land: travel('land', 0.14),
  circle: gesture('idle', 0, 0, false, {
    gait: 'walk',
    orbit: [0.079, 0.044],
    finish: 1,
    approachSpeed: undefined,
  }),
  leap: gesture('idle', 0, 0, false, {
    gait: 'jump',
    arc: 0.115,
    start: 0.14,
    finish: 0.79,
    approachSpeed: undefined,
    speedLimit: 0.27,
    interpolation: 'smoothstep',
  }),
  kneel: gesture('gather', 0.06, 0.27, true),
  meditate: gesture('idle', 0, 0.23, true),
  search: gesture('gather', 0.18, 0.07, true),
  pull: gesture('guard', -0.18, 0.08, true),
  brace: gesture('guard', -0.13, 0.09, true),
  point: gesture('cast', 0.08),
  beckon: gesture('idle', -0.1),
  lift: gesture('gather', -0.13, 0.08),
  handoff: gesture('gather', 0.16, 0.08),
  strike: gesture('strike', 0.22, 0.04, false, { speedLimit: 0.27 }),
  hit: gesture('hit', -0.31, 0.14, false, {
    start: 0.53,
    finish: 0.78,
    approachSpeed: undefined,
    speedLimit: 0.27,
    interpolation: 'smoothstep',
  }),
  guard: gesture('guard', -0.08, 0.03, true, { block: true }),
  bow: gesture('bow', 0.25, 0.08),
  drink: gesture('drink', -0.08, 0.03),
  gather: gesture('gather', 0.12, 0.12),
  idle: gesture('idle'),
  cast: gesture('cast'),
  yield: gesture('yield', 0, 0, true),
  rise: gesture('rise'),
  down: gesture('down', 0, 0, true),
};
