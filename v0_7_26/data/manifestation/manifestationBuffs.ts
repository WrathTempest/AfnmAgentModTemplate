import type { LifeFlourishingState } from '../../types/breakthrough';
import type { Buff } from '../../types/buff';
import type { CraftingBuff } from '../../types/craftingBuff';
import { lifeformMap } from '../life/forms/forms';
import {
  getFigmentCombatImagesFromCustom,
  getFigmentCustomIdleUrl,
} from '../../util/getFigmentCustomImages';

/** Portrait + full-body images of the linked manifestation's figment. */
export interface ManifestationVisuals {
  species?: string;
  /** Buff icon (portrait if available, otherwise the base image). */
  icon: string;
  /** Full-body image used to render the figment beside the player. */
  image: string;
  /** Action-frame image used when the figment animates, if the species has one. */
  aggressiveImage?: string;
}

/**
 * Look up the visuals of the linked manifestation's figment. Used to render the
 * lifeform as a companion beside the player (and as the buff icon) so the player
 * can see which lifeform stepped in to support them.
 *
 * Returns `null` when there is no linked manifestation, no matching stored
 * figment, or no form data for the species; callers should skip applying the
 * empathy presence buff in that case rather than render with empty icons.
 */
export const getManifestationVisuals = (
  lf: LifeFlourishingState | undefined,
  variables: Record<string, number> = {},
): ManifestationVisuals | null => {
  const m = lf?.manifestation;
  if (!m) return null;
  const figment = lf?.storedFigments?.find((f) => f.id === m.figmentId);
  if (!figment?.primarySpecies) return null;
  const form = lifeformMap[figment.primarySpecies];
  if (!form) return null;
  // A figment's uploaded image package replaces the species art for the
  // empathy-presence companion, buff icon, and execute pose, so the
  // manifestation appears with the player's chosen art in world encounters
  // (combat, crafting). Mirrors the `customIdle ?? form.*` fallback used by
  // buildManifestationCharacter; the aggressive pose additionally resolves
  // any conditional variants the player uploaded.
  const customIdle = getFigmentCustomIdleUrl(figment.customImages);
  const customCombat = getFigmentCombatImagesFromCustom(figment.customImages, variables);
  return {
    species: form.species,
    icon: customIdle ?? form.portrait ?? form.image,
    image: customIdle ?? form.image,
    aggressiveImage: customCombat?.aggressiveImage.image ?? form.aggressiveImage?.image,
  };
};

/**
 * Combat buff applied while the manifestation's empathy is maxed and it joins a
 * fight. Renders the figment beside the player as a companion, mirroring the
 * following-character combat buff.
 */
export const buildEmpathyPresence = (visuals: ManifestationVisuals): Buff => ({
  companionId: visuals.species,
  name: 'Empathy Presence',
  icon: visuals.icon,
  canStack: false,
  stats: {
    power: { value: 0.1, stat: 'power', scaling: undefined },
  },
  combatImage: {
    position: 'companion',
    image: visuals.image,
    ...(visuals.aggressiveImage
      ? { executeImage: { image: visuals.aggressiveImage, scale: 1 } }
      : {}),
  },
  stacks: 1,
});

/**
 * Crafting buff applied while the manifestation's empathy is maxed and it joins
 * a craft. Renders the figment beside the player at the forge as a companion.
 */
export const buildEmpathyPresenceCrafting = (visuals: ManifestationVisuals): CraftingBuff => ({
  name: 'Empathy Presence',
  icon: visuals.icon,
  canStack: false,
  stats: {
    successChanceBonus: { value: 0.1, stat: undefined },
  },
  effects: [],
  stacks: 1,
  displayLocation: 'companion',
  companionImage: visuals.image,
});
