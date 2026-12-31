import type { Character, NeutralCharacterDefinition } from '../types/character';
import type { ManifestationState, StoredFigment } from '../types/breakthrough';
import { lifeformMap } from '../data/life/forms/forms';
import { getFigmentCustomIdleUrl } from './getFigmentCustomImages';

/**
 * Canonical `Character.name` value for the player's manifestation. The
 * player only ever has one manifestation, so a fixed identifier works as
 * the character key everywhere in the codebase. The manifestation's actual
 * (player-chosen) name lives on `displayName`.
 */
export const MANIFESTATION_CHARACTER_NAME = 'manifestation';

/**
 * Build a synthetic `Character` representing the player's manifestation so
 * it can be injected into the location-characters list and rendered by the
 * existing character-on-map pipeline.
 *
 * The synthetic character carries no real-character infrastructure
 * (no relationship definitions, no encounters, no interactions); it only
 * needs the visual fields read by `getCharacterVisuals` and the minimum
 * required-by-type metadata.
 */
export const buildManifestationCharacter = (
  manifestation: ManifestationState,
  figment: StoredFigment | undefined,
): Character | null => {
  if (!figment?.primarySpecies) return null;
  const form = lifeformMap[figment.primarySpecies];
  if (!form) return null;

  const definition: NeutralCharacterDefinition = {
    kind: 'neutral',
    condition: '1',
    realm: form.realm ?? 'bodyForging',
    realmProgress: 'Late',
    stats: [],
    locations: [],
    encounters: [],
  };

  // A figment's uploaded image package replaces the species art for its
  // world-map manifestation portrait and sprite.
  const customIdle = getFigmentCustomIdleUrl(figment.customImages);

  return {
    name: MANIFESTATION_CHARACTER_NAME,
    gender: 'neutral',
    displayName: manifestation.name,
    allegiance: undefined,
    condition: '1',
    definitions: [definition],
    portrait: customIdle ?? form.portrait ?? form.image,
    image: customIdle ?? form.image,
  };
};
