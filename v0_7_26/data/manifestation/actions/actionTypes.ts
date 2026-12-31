import type { Translatable } from '../../../types/translatable';
import type {
  ManifestationAspect,
  ManifestationState,
} from '../../../types/breakthrough';
import type { GameLocation } from '../../../types/location';
import type { Realm, RealmProgress } from '../../../types/realm';
import type { Character, CharacterRelationship } from '../../../types/character';
import type { FallenStarState } from '../../../types/reduxState';
import type { Item } from '../../../types/item';

export type ManifestationActionKind =
  | 'barter'
  | 'craft'
  | 'forage'
  | 'fight'
  | 'help'
  | 'spar'
  | 'learn'
  | 'art'
  | 'request'
  | 'mine'
  | 'plant'
  | 'star'
  | 'idle'
  | 'arrival'
  | 'read'
  | 'trade'
  | 'observe'
  | 'gossip'
  | 'escort'
  | 'mediate'
  | 'debate'
  | 'patrol'
  | 'explore';

export interface ManifestationActionContext {
  manifestation: ManifestationState;
  location: GameLocation;
  playerRealm: Realm;
  playerRealmProgress: RealmProgress;
  /** All characters at the manifestation's current location. */
  characters: { character: Character; relationship: CharacterRelationship }[];
  /** Recipes the player has unlocked (filtered to the manifestation's realm). */
  knownRecipes: Item[];
  fallenStar: FallenStarState;
  rng: ManifestationRng;
  /** Text keys recently emitted to the log, used by `pickLine` to avoid repeats. */
  recentTextKeys: Set<string>;
}

/** Minimal RNG surface used by manifestation action resolvers. */
export interface ManifestationRng {
  /** Returns a float in [0, 1). */
  next(): number;
  /** Returns an integer in [min, max] inclusive. */
  nextInt(min: number, max: number): number;
  /** Returns a coin flip. */
  nextBoolean(): boolean;
}

export interface ManifestationActionResult {
  text: Translatable;
  /** Did the action succeed (and award +1 to its aspect)? */
  success: boolean;
  /**
   * Set when the success was a critical / standout outcome. Only rolled
   * after `success`, and only fires when the relevant aspect is above 50;
   * see `rollCritical` in shared.ts for the curve.
   */
  critical?: boolean;
  /** Aspect this entry advances. */
  aspect: ManifestationAspect;
}

export interface ManifestationAction {
  kind: ManifestationActionKind;
  /** Which aspect this action belongs to. */
  aspect: ManifestationAspect;
  /** Base weight used during action selection (scaled by focus bias). */
  weight: number;
  /**
   * Cheap, deterministic gate for whether this action could possibly resolve
   * at the current location. Called once per `selectAndResolveAction` call,
   * before the random-weighted shuffle, so the resolver loop only iterates
   * actions that are actually viable here. Returning `true` (or omitting
   * the field) means `resolve` will be tried; returning `false` means it
   * will be skipped entirely. Implementations must be free of side effects
   * and must not consume `ctx.rng`; they should only read context data.
   */
  precheck?: (ctx: ManifestationActionContext) => boolean;
  /**
   * Resolve this action against the live game state. Returns null when no
   * real-game-data noun is available at the current location (the action is
   * invalid here); the generator will try another action.
   */
  resolve(ctx: ManifestationActionContext): ManifestationActionResult | null;
}
