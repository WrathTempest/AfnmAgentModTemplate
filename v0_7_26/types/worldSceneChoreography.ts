import type { WorldInterpolation } from './worldSceneAnimation';
import type { WorldScenePoint, WorldScenePlane } from './worldSceneSite';

/** One performer's movement during a beat. Distances are in hex radii.
 * Omitting a destination holds the last mark. Optional timing limits movement
 * to part of the beat, leaving time to perform an action on arrival. */
export interface WorldMovement {
  to?: WorldScenePoint;
  altitude?: number;
  /** Override the initial mark by entering from beyond the first destination. */
  entry?: { distance?: number; altitude?: number };
  speedLimit?: number;
  start?: number;
  finish?: number;
  approachSpeed?: number;
  interpolation?: WorldInterpolation | 'stride';
  arc?: number;
  orbit?: WorldScenePoint;
}

/** Every named performer has an action. The longest move can extend the whole beat. */
export interface WorldBeat<Role extends string, Action extends WorldMovement, Cue = never> {
  duration: number;
  actions: Record<Role, Action>;
  cue?: Cue;
  /** Continuous progress for props that span several beats. Defaults to one unit per beat. */
  span?: number;
}

export interface WorldPerformer<Action extends WorldMovement> {
  action: Action;
  x: number;
  z: number;
  height: number;
  vx: number;
  vz: number;
  speed: number;
  /** Seconds relative to arrival, negative during the approach. */
  sinceArrival: number;
  swimming: boolean;
  airborne: boolean;
}

export interface WorldFormation<Role extends string, Action extends WorldMovement, Cue> {
  cast: Map<Role, WorldPerformer<Action>>;
  beat: number;
  progress: number;
  position: number;
  start: number;
  duration: number;
  cue?: Cue;
}

export interface WorldMark {
  forward: number;
  lateral: number;
  altitude: number;
  swims?: boolean;
}

export interface WorldChoreography<Role extends string, Action extends WorldMovement, Cue> {
  duration: number;
  ends: readonly number[];
  sample(time: number, plane: WorldScenePlane): WorldFormation<Role, Action, Cue>;
}

/** Anchors are resolved at sample time, so an object can pass between moving hands.
 * Use the same clock for every leg. Either seconds or continuous beat progress works. */
export interface WorldAttachmentPath<Anchor> {
  from: Anchor;
  moves?: readonly {
    start: number;
    end: number;
    to: Anchor;
    arc?: number;
    interpolation?: WorldInterpolation;
  }[];
}
