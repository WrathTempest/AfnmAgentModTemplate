import type { VfxSprite } from './vfx';
import type { AnimationType } from './entityImage';
import type { Translatable } from './translatable';
import type { WorldSceneInputs } from './worldScene';

export interface WorldSceneFoot {
  x: number;
  y: number;
  lift: number;
  dir: number;
}

export interface WorldSceneChange {
  /** Role whose landing must be on traversable ground at this instant. */
  landing?: string;
  at: number;
  apply(inputs: WorldSceneInputs): void;
}

/**
 * All tracks run together for duration seconds. Use a list for fixed choreography.
 * A factory runs once at the start of the step to bind artwork and choose variations
 * from the current inputs. Return a group when several tracks share moving anchors or appear conditionally.
 */
export interface WorldSceneAnimation {
  kind: 'animation';
  duration: number;
  /** Displayed while following a resident. A role can have its own description. */
  activity?: Translatable | ((role: string) => Translatable);
  /** Ordered, one-shot changes at offsets in seconds. Only advancing the scene runs these. */
  updates?:
    readonly WorldSceneChange[] | ((inputs: WorldSceneInputs) => readonly WorldSceneChange[]);
  /** Space to keep clear around the scene, in map units. */
  reach?: number;
  /** Foot positions before visual lean and bounce, used for navigation and landing checks. */
  path?: (inputs: WorldSceneInputs) => (time: number) => Record<string, WorldSceneFoot>;
  tracks:
    | readonly WorldSceneTrack[]
    | ((inputs: WorldSceneInputs, updates?: readonly WorldSceneChange[]) => WorldSceneTracks);
}

/** A group samples coordinated tracks together at an exact time, including on seeks.
 * Keep random choices and state changes outside this function. */
export type WorldSceneTracks =
  readonly WorldSceneTrack[] | ((seconds: number) => readonly WorldSceneTrack[]);

/** A fixed value or a pure curve of seconds since this animation began. */
export type WorldValue<T> = T | ((seconds: number) => T);

export type WorldInterpolation = 'linear' | 'smoothstep' | 'easeIn' | 'easeOut' | 'easeInOut';

export interface WorldKeyframe {
  /** Seconds from the beginning of the animation. Times must strictly increase. */
  time: number;
  value: number;
  /** How to travel from the preceding keyframe to this one. Defaults to linear. */
  interpolation?: WorldInterpolation;
}

/** Numeric properties also accept keyframes. Values hold outside the keyed interval. */
export type WorldMotion = WorldValue<number> | readonly [WorldKeyframe, ...WorldKeyframe[]];

/**
 * Positions are local to the scene origin, in map units. Positive x is forward
 * and positive y points down the map. Opacity ranges from 0 to 1 and defaults to 1.
 */
interface Placement {
  /** Visibility interval within the step. The end is exclusive. */
  start?: number;
  end?: number;
  x: WorldMotion;
  y: WorldMotion;
  opacity?: WorldMotion;
  /** Extra clockwise angle of the vertical axis after rotation, in radians.
   * A horizontal blade seen at an incline projects onto two nonperpendicular axes. */
  skew?: WorldMotion;
}

/** Relative to the direction the scene faces on the map. */
export type WorldFacing = 'forward' | 'backward';

interface Grounded extends Placement {
  /** Rotate about the body centre instead of the feet. Its height above the
   * origin is measured in multiples of the upright image's height and width.
   * Zero for both keeps the image centred on the supplied point. */
  center?: { height: WorldMotion; width: WorldMotion };
  /** Constrain a wide silhouette without stretching it. */
  maxWidth?: WorldMotion;
  /** Width relative to the natural aspect ratio at this height. Crouching can
   * compress a body vertically without shrinking it horizontally. */
  widthScale?: WorldMotion;
  /** Explicit sort plane for occlusion by gates and raised platforms. */
  depth?: WorldMotion;
  /** Set false for a separate shadow track, or size the footprint by the
   * drawn width, standing height and lift of this figure. */
  shadow?:
    | boolean
    | ((
        width: number,
        height: number,
        lift: number,
      ) => {
        width: number;
        height: number;
        opacity: number;
      });
  /** Height above the feet. Jumping preserves ground depth. */
  lift?: WorldMotion;
  facing?: WorldValue<WorldFacing>;
}

/** A named participant supplies the body art. An echo leaves the actual actor in place. */
export interface WorldActorTrack extends Grounded {
  kind: 'actor' | 'echo';
  participant: string;
  pose: WorldValue<AnimationType>;
  /** Overrides standing height when a performance stretches or scales the figure. */
  height?: WorldMotion;
  /** Rotation in radians about the feet. */
  lean?: WorldMotion;
  /** Reduction in standing height, in map units. */
  crouch?: WorldMotion;
}

/** An independent figure is anchored at its feet and sized by height. */
export interface WorldFigureTrack extends Grounded {
  kind: 'figure';
  /** A worn item stays in the figure's local frame when it turns or leans.
   * Offsets are fractions of the drawn body, measured from the feet. */
  accessory?: {
    image: WorldSpriteImage;
    x: number;
    y: number;
    width: WorldMotion;
    opacity?: WorldMotion;
  };
  image: WorldValue<string>;
  height: WorldMotion;
  /** Rotation in radians around the chosen pivot. */
  lean?: WorldMotion;
}

/**
 * An icon can be reoriented before trimming transparent edges and sizing the sprite.
 * Mirror first, then rotate clockwise. This stays fixed while the sprite animates.
 */
export type WorldSpriteImage =
  | string
  | {
      source: string;
      mirror?: boolean;
      rotateDegrees?: number;
    };

/** A centred image. Width preserves the artwork's aspect ratio. */
export interface WorldSpriteTrack extends Placement {
  kind: 'sprite';
  image: WorldValue<WorldSpriteImage>;
  /** Fraction of the source visible above a waterline, measured from the top. */
  visible?: WorldMotion;
  width: WorldMotion;
  /** Omit to preserve the source aspect ratio. */
  height?: WorldMotion;
  facing?: WorldValue<WorldFacing>;
  /** Rotation in radians around the image centre. */
  rotation?: WorldMotion;
  /** Ground y for sorting, independent of the projected image y. */
  depth?: WorldMotion;
}

export interface WorldEffectTrack extends Placement {
  kind: 'effect';
  sheet: VfxSprite;
  /** Horizontal portion of the current frame used by a segment of a curved beam. */
  segment?: { offset: number; length: number };
  /** Normalized progress. The effect is visible from 0 up to, but excluding, 1. */
  phase: WorldMotion;
  height?: WorldMotion;
  rotation?: WorldMotion;
  width: WorldMotion;
  facing?: WorldValue<WorldFacing>;
  depth?: WorldMotion;
}

/** Ground shadow for a free-standing object. Actors already cast their own. */
export interface WorldShadowTrack extends Placement {
  kind: 'shadow';
  height?: WorldMotion;
  rotation?: WorldMotion;
  width: WorldMotion;
}

export type WorldSceneTrack =
  WorldActorTrack | WorldFigureTrack | WorldSpriteTrack | WorldEffectTrack | WorldShadowTrack;
