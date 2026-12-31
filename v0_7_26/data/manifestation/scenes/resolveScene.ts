import type { Translatable } from '../../../types/translatable';
import type {
  ManifestationAspect,
  ManifestationScene,
  ManifestationSceneKind,
} from '../../../types/breakthrough';
import type { RecipeItem } from '../../../types/item';
import type { ManifestationActionContext } from '../actions/actionTypes';
import { pickFrom, realmIndex, rollCritical, rollSuccess } from '../actions/shared';
import { locationMap } from '../../locations/locations';
import { sceneStories } from './sceneLines';

/** Chance each build-up step continues the chain rather than stumbling out. */
const BUILDUP_SUCCESS_CHANCE = 0.78;

/**
 * Aspect used only to focus-weight the KIND choice. `encounter` is undefined
 * because its stories vary in aspect; the aspect actually awarded comes from the
 * chosen story, not this map.
 */
const KIND_FOCUS_ASPECT: Record<ManifestationSceneKind, ManifestationAspect | undefined> = {
  combat: 'agency',
  crafting: 'creativity',
  art: 'creativity',
  dialogue: 'empathy',
  encounter: undefined,
};

const locDisplay = (name: string | undefined): Translatable => {
  if (!name) return '';
  return locationMap[name]?.displayName ?? name;
};

/** Stable string key for a Translatable, used for lockout identity. */
const textKey = (t: Translatable | undefined): string => {
  if (!t) return '';
  if (typeof t === 'string') return t;
  if ('_plural' in t) return t.one;
  return t.key;
};

/**
 * The replay-lockout key for a scene: `scene:<kind>:<subject>`, where the
 * subject is the beast / product / location / character that identifies it.
 * Must match the keys built when filtering candidates in `tryStartScene`.
 */
export const sceneLockoutKey = (scene: ManifestationScene): string => {
  // Encounters lock per authored story so each rich event recurs at most yearly.
  if (scene.kind === 'encounter') return `scene:encounter:${scene.variant ?? 0}`;
  const subject =
    scene.kind === 'combat'
      ? scene.enemy
      : scene.kind === 'crafting'
        ? scene.product
        : scene.kind === 'art'
          ? scene.locationName
          : textKey(scene.character);
  return `scene:${scene.kind}:${subject ?? ''}`;
};

const sceneVars = (scene: ManifestationScene): Record<string, Translatable | number> => {
  switch (scene.kind) {
    case 'combat':
      return { enemy: scene.enemy ?? 'the beast', location: locDisplay(scene.locationName) };
    case 'crafting':
      return { product: scene.product ?? 'the piece', ingredient: scene.ingredient ?? 'the materials' };
    case 'art':
      return { location: locDisplay(scene.locationName) };
    case 'dialogue':
      return { character: scene.character ?? 'a traveller', location: locDisplay(scene.locationName) };
    case 'encounter':
      return { location: locDisplay(scene.locationName) };
  }
};

export interface SceneStepResult {
  text: Translatable;
  /** Whether to award the aspect this entry (only the landed climax does). */
  award: boolean;
  critical: boolean;
  aspect: ManifestationAspect;
  /** The scene to store next, or undefined when the scene has ended. */
  next: ManifestationScene | undefined;
}

/**
 * Resolve a single step of an active scene. Build-up steps mostly continue but
 * can early-out on a stumble; the final step rolls the real success/failure and
 * is the only step that awards an aspect.
 */
export const stepScene = (
  scene: ManifestationScene,
  ctx: ManifestationActionContext,
): SceneStepResult => {
  const stories = sceneStories(scene.kind, sceneVars(scene));
  const story = stories[scene.variant ?? 0] ?? stories[0];
  const aspect = story.aspect;
  const beats = story.beats;
  const idx = Math.min(scene.step, beats.length - 1);
  const isFinal = idx >= beats.length - 1;

  let success: boolean;
  let critical = false;
  if (isFinal) {
    const opponent =
      scene.kind === 'combat'
        ? scene.opponentRealmIndex
        : scene.kind === 'crafting'
          ? realmIndex(ctx.playerRealm)
          : undefined;
    success = rollSuccess(ctx, aspect, opponent);
    critical = success && rollCritical(ctx, aspect);
  } else {
    // Rich encounters lean toward playing all the way out to their climax.
    const buildup = scene.kind === 'encounter' ? 0.9 : BUILDUP_SUCCESS_CHANCE;
    success = ctx.rng.next() < buildup;
  }

  const beat = beats[idx];
  const text = success ? beat.success : beat.fail;

  if (!success) {
    // Stumble: narrate the early-out and end the scene.
    return { text, award: false, critical: false, aspect, next: undefined };
  }
  if (isFinal) {
    // Climax landed: award the aspect and end the scene.
    return { text, award: true, critical, aspect, next: undefined };
  }
  // Build-up continues to the next beat; no aspect yet.
  return { text, award: false, critical: false, aspect, next: { ...scene, step: idx + 1 } };
};

/**
 * Try to begin a scene at the manifestation's current location, choosing a kind
 * valid here (combat needs beasts, crafting needs a known recipe, dialogue needs
 * a friendly face, art is always possible) and weighting toward the focus
 * aspect. Returns null when nothing can be seeded.
 */
export const tryStartScene = (
  ctx: ManifestationActionContext,
  isLocked: (key: string) => boolean,
): ManifestationScene | null => {
  // Filter each candidate pool by the year-long replay lockout so a scene with
  // the same kind + subject cannot recur too soon.
  const enemies = (ctx.location.enemies ?? []).filter(
    (e) => !isLocked(`scene:combat:${e.enemy.name}`),
  );
  const friendly = ctx.characters.filter(
    (c) =>
      c.relationship !== 'Hostile' &&
      !isLocked(`scene:dialogue:${textKey(c.character.displayName ?? c.character.name)}`),
  );
  const recipes = ctx.knownRecipes.filter(
    (r): r is RecipeItem =>
      r.kind === 'recipe' && !isLocked(`scene:crafting:${r.baseItem?.name ?? r.name}`),
  );
  const artLocked = isLocked(`scene:art:${ctx.location.name}`);
  // Encounters lock per story, so gather the variants still off cooldown.
  const encounterVariants: number[] = [];
  const encounterCount = sceneStories('encounter', {}).length;
  for (let i = 0; i < encounterCount; i++) {
    if (!isLocked(`scene:encounter:${i}`)) encounterVariants.push(i);
  }

  const kinds: ManifestationSceneKind[] = [];
  if (!artLocked) kinds.push('art');
  if (enemies.length > 0) kinds.push('combat');
  if (recipes.length > 0) kinds.push('crafting');
  if (friendly.length > 0) kinds.push('dialogue');
  if (encounterVariants.length > 0) kinds.push('encounter');
  if (kinds.length === 0) return null;

  // Focus-weighted inverse-CDF pick across the valid kinds.
  const weighted = kinds.map((k) => ({
    kind: k,
    score: ctx.rng.next() / (KIND_FOCUS_ASPECT[k] === ctx.manifestation.focus ? 0.6 : 0.2),
  }));
  weighted.sort((a, b) => a.score - b.score);
  const kind = weighted[0]?.kind;
  if (!kind) return null;

  // Choose which authored story of this kind to play out. Encounters draw from
  // the unlocked variants; the other kinds pick freely across their stories.
  let variant: number;
  if (kind === 'encounter') {
    variant = pickFrom(ctx.rng, encounterVariants) ?? 0;
  } else {
    const storyCount = sceneStories(kind, {}).length;
    variant = storyCount > 0 ? ctx.rng.nextInt(0, storyCount - 1) : 0;
  }
  const base: ManifestationScene = { kind, step: 0, variant, locationName: ctx.location.name };

  switch (kind) {
    case 'combat': {
      const pick = pickFrom(ctx.rng, enemies);
      if (!pick) return null;
      return { ...base, enemy: pick.enemy.name, opponentRealmIndex: realmIndex(pick.enemy.realm) };
    }
    case 'crafting': {
      const recipe = pickFrom(ctx.rng, recipes);
      if (!recipe) return null;
      return {
        ...base,
        product: recipe.baseItem?.name ?? recipe.name,
        ingredient: recipe.ingredients?.[0]?.item.name,
      };
    }
    case 'art':
      return base;
    case 'dialogue': {
      const pick = pickFrom(ctx.rng, friendly);
      if (!pick) return null;
      return { ...base, character: pick.character.displayName ?? pick.character.name };
    }
    case 'encounter':
      return base;
  }
};
