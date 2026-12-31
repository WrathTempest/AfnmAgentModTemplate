import { useCallback, useMemo } from 'react';
import { characterMap } from '../../data/characters/characters';
import {
  Character,
  CharacterRelationship,
  characterRelationships,
  type GeneratedSectCharacter,
} from '../../types/character';
import { GameLocation } from '../../types/location';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { isCharacterInParty } from '../../util/isCharacterInParty';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { getCharacterRelationship } from '../../util/getCharacterRelationship';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import Prando from 'prando';
import { starRaiders } from '../../data/characters/starRaiders/starRaiders';
import { realms } from '../../types';
import { fallenStarsUnlocked } from '../../data/flags/unlockFlags';
import { fallenStarMap } from '../../data/fallenStar/fallenStar';
import { buildManifestationCharacter } from '../../util/buildManifestationCharacter';
import { buildGeneratedSectCharacter } from '../../util/sectWorldCharacters';
import type { SectDisciple, SectWorldDiscipleState } from '../../types/sect';
import { getPlayerEntityCacheRevision } from '../../util/playerEntityCacheRevision';

// Like authored characterMap entries, generated map definitions are read-only
// presentation data. Share their expensive resolved styles across UI mounts,
// while roster changes, movement and registry revisions invalidate them.
const generatedCharacters = new WeakMap<
  SectDisciple,
  { location: string; revision: number; character: GeneratedSectCharacter }
>();

function getMapSectCharacter(
  disciple: SectDisciple,
  world: SectWorldDiscipleState,
  revision: number,
): GeneratedSectCharacter {
  const cached = generatedCharacters.get(disciple);
  if (cached?.revision === revision && cached.location === world.location) return cached.character;
  const character = buildGeneratedSectCharacter(disciple, world);
  generatedCharacters.set(disciple, { location: world.location, revision, character });
  return character;
}

export const useLocationCharacters = (flags: Record<string, number>, flagsJSON: string) => {
  const charactersData = useSelector((state: RootState) => state.characters);
  const location = useSelector((state: RootState) => state.location);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const player = useSelector((state: RootState) => state.player);
  const lifeFlourishing = useSelector((state: RootState) => state.breakthrough.lifeFlourishing);
  const sect = useSelector((state: RootState) => state.sect);
  const revision = getPlayerEntityCacheRevision();

  const locationCharacters: {
    [key: string]: { character: Character; relationship: CharacterRelationship }[];
  } = useMemo(() => {
    const output: {
      [key: string]: { character: Character; relationship: CharacterRelationship }[];
    } = {};

    for (const character of Object.values(characterMap)) {
      if (character.definitions.length === 0) {
        continue;
      }

      if (evalExp(character.condition, flags)) {
        const data = charactersData.characterData[character.name];
        if (!data) {
          continue;
        }

        const def = character.definitions[data.defIndex];
        if (!def || (def.kind === 'enemy' && data.beaten)) {
          continue;
        }

        const characterLocation = getCharacterLocation(
          character,
          data,
          flags,
          isCharacterInParty(character.name, charactersData),
          location.current,
          fallenStar,
        );

        let locationCharacters = output[characterLocation];
        if (!locationCharacters) {
          locationCharacters = [];
          output[characterLocation] = locationCharacters;
        }

        const relDef = getCurrentRelDef(character, data);

        locationCharacters.push({ character, relationship: getCharacterRelationship(def, relDef) });
      }
    }

    for (const worldDisciple of sect.worldDisciples ?? []) {
      const disciple = (sect.disciples ?? []).find(
        (entry) => entry.id === worldDisciple.discipleId,
      );
      if (!disciple || !worldDisciple.location) {
        continue;
      }
      const character = getMapSectCharacter(disciple, worldDisciple, revision);
      let bucket = output[worldDisciple.location];
      if (!bucket) {
        bucket = [];
        output[worldDisciple.location] = bucket;
      }
      bucket.push({ character, relationship: 'Neutral' });
    }

    if (
      realms.indexOf(player.player.realm) >= realms.indexOf('pillarCreation') ||
      flags[fallenStarsUnlocked]
    ) {
      const rng = new Prando(location.current);
      const usedRaiders = new Set<string>();
      Object.entries(fallenStar.activeSites).forEach(([locationName, site]) => {
        const starRealm = fallenStarMap[site.chosenStar]?.realm;
        const availableRaiders = starRaiders.filter(
          (raider) => !usedRaiders.has(raider.name) && raider.definitions[0]?.realm === starRealm,
        );
        const maxRaiders = Math.floor((100 - site.remainingThreatPercentage) / 10 + 2);
        for (let i = 0; i < maxRaiders && availableRaiders.length > 0; i++) {
          const pickPos = rng.nextInt(0, availableRaiders.length - 1);
          const character = availableRaiders[pickPos];
          availableRaiders.splice(pickPos, 1);
          usedRaiders.add(character.name);

          let locationCharacters = output[locationName];
          if (!locationCharacters) {
            locationCharacters = [];
            output[locationName] = locationCharacters;
          }

          locationCharacters.push({ character, relationship: characterRelationships[1] });
        }
      });
    }

    // Inject the player's manifestation as a synthetic character at its
    // current location. Renders through the standard character-on-map
    // pipeline; no special-case map code required.
    const manifestation = lifeFlourishing?.manifestation;
    if (manifestation) {
      const figment = lifeFlourishing?.storedFigments.find((f) => f.id === manifestation.figmentId);
      const synthetic = buildManifestationCharacter(manifestation, figment);
      if (synthetic) {
        let bucket = output[manifestation.locationName];
        if (!bucket) {
          bucket = [];
          output[manifestation.locationName] = bucket;
        }
        bucket.push({ character: synthetic, relationship: 'Special' });
      }
    }

    for (const entry of Object.entries(output)) {
      entry[1].sort(
        (a, b) =>
          characterRelationships.indexOf(b.relationship) -
          characterRelationships.indexOf(a.relationship),
      );
    }

    return output;
  }, [flagsJSON, charactersData, location, fallenStar, lifeFlourishing, sect, revision]);

  const getLocationCharacters = useCallback(
    (location: GameLocation): { character: Character; relationship: CharacterRelationship }[] => {
      return locationCharacters[location.name] ?? [];
    },
    [locationCharacters],
  );

  return getLocationCharacters;
};
