import { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import Prando from 'prando';
import { characterMap } from '../data/characters/characters';
import {
  setBreakthroughEncounterDone,
  setEncounterCooldown,
  setGlobalEncounterCooldown,
} from '../store/slices/charactersSlice';
import { startEvent } from '../store/slices/event/eventSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { CharacterEncounter } from '../types/character';
import { PlayerEntity } from '../types/entity';
import { evalExp } from './evalExpNoFloor';
import { getCharacterLocation } from './getCharacterLocation';
import { isCharacterInParty } from './isCharacterInParty';
import type { RootState } from '../store';
import { CharactersState, FallenStarState } from '../types/reduxState';
import type { SectState } from '../types/sect';
import { setSectWorldEncounterCooldown } from '../store/slices/sectSlice';
import {
  buildGeneratedSectCharacter,
  isGeneratedSectEncounterRealmAppropriate,
} from './sectWorldCharacters';
import { addMetric } from './playerMetrics';
import { jiaohuaLinName } from '../data/characters/jiaohuaLin/jiaohuaLinFlags';
import { shiaoGianName } from '../data/characters/shiaoGian/shiaoGianFlags';

const GLOBAL_PITY_KEY = 'globalSpecialEventPity';
const PITY_WEIGHT_COEFF = 0.08;
const PITY_WEIGHT_MAX = 4;

export const attemptSpawnCharacterEvent = (
  player: PlayerEntity,
  characterData: CharactersState,
  location: string,
  flags: Record<string, number>,
  dispatch: ThunkDispatch<RootState, unknown, UnknownAction>,
  chance: number,
  starData: FallenStarState,
  sectData?: SectState,
): boolean => {
  const rng = new Prando();

  if ((characterData.globalEncounterCooldown ?? 0) > 0 || rng.next(0, 1) > chance) {
    return false;
  }

  const globalPityCounter = flags[GLOBAL_PITY_KEY] ?? 0;
  const pityWeightMultiplier = Math.min(1 + globalPityCounter * PITY_WEIGHT_COEFF, PITY_WEIGHT_MAX);

  const trySpawnGeneratedSectEncounter = (): boolean => {
    if (!sectData) {
      return false;
    }
    const candidates = (sectData.worldDisciples ?? [])
      .filter((worldDisciple) => worldDisciple.location === location)
      .map((worldDisciple) => ({
        worldDisciple,
        disciple: (sectData.disciples ?? []).find(
          (entry) => entry.id === worldDisciple.discipleId,
        ),
      }))
      .filter((entry) => entry.disciple !== undefined);

    while (candidates.length > 0) {
      const candidateIndex = rng.nextInt(0, candidates.length - 1);
      const { worldDisciple, disciple } = candidates.splice(candidateIndex, 1)[0];
      if (!disciple) {
        continue;
      }
      const character = buildGeneratedSectCharacter(disciple, worldDisciple);
      const definition = character.definitions[0];
      const validEncounters = (definition.encounters ?? []).filter(
        (encounter) =>
          !worldDisciple.encounterCooldowns[encounter.id] &&
          (!encounter.locations || encounter.locations.includes(location)) &&
          isGeneratedSectEncounterRealmAppropriate(encounter, disciple.realm) &&
          Boolean(evalExp(encounter.condition, flags)),
      );
      if (validEncounters.length === 0) {
        continue;
      }

      const encounter = validEncounters[rng.nextInt(0, validEncounters.length - 1)];
      const started = dispatch(
        startEvent({ player, gameEvent: { location, steps: encounter.event } }),
      );
      if (!started) {
        return false;
      }
      const cooldown = encounter.cooldown
        ? rng.nextInt(encounter.cooldown.min, encounter.cooldown.max)
        : 999999;
      dispatch(
        setSectWorldEncounterCooldown({
          discipleId: disciple.id,
          encounterId: encounter.id,
          cooldown,
        }),
      );
      dispatch(setGlobalEncounterCooldown());
      return true;
    }
    return false;
  };

  // Generated and authored characters share this encounter slot. Give the
  // small travelling roster an even chance to be considered first.
  if (rng.next() < 0.5 && trySpawnGeneratedSectEncounter()) {
    return true;
  }

  for (const character of Object.values(characterMap)) {
    if (!character.definitions || character.definitions.length === 0) {
      continue;
    }

    if (!evalExp(character.condition, flags)) {
      continue;
    }

    const data = characterData.characterData[character.name];
    if (
      !data ||
      data.didEncounter ||
      (data.beaten &&
        !character.definitions[data.defIndex]?.breakthroughEncounter?.allowWhenBeaten) ||
      getCharacterLocation(
        character,
        data,
        flags,
        isCharacterInParty(character.name, characterData),
        location,
        starData,
      ) !== location
    ) {
      continue;
    }

    const def = character.definitions[data.defIndex];

    const isEncounterValid = (e: CharacterEncounter): boolean => {
      return (
        !data.encounterCooldowns?.[e.id] &&
        (!e.locations || e.locations.includes(location)) &&
        Boolean(evalExp(e.condition, flags))
      );
    };

    const spawnEncounter = (e: CharacterEncounter): boolean => {
      // Guard against clobbering an event that is already active: if one is,
      // startEvent no-ops and we must NOT burn the encounter cooldown (which
      // would lose the encounter entirely) or advance the wrong event.
      const started = dispatch(
        startEvent({
          player,
          gameEvent: { location: location, steps: e.event },
        }),
      );
      if (!started) {
        return false;
      }

      const cooldown = e.cooldown ? rng.nextInt(e.cooldown.min, e.cooldown.max) : 999999;
      addMetric(`characterEncounters/${character.name}`);
      if (character.name === jiaohuaLinName) addMetric(`jiaohuaEncounters/${location}`);
      if (character.name === shiaoGianName && e.id === 'shiaoGianBully') {
        addMetric('shiaoGianHarassment');
      }
      dispatch(setEncounterCooldown({ character: character.name, id: e.id, cooldown }));
      dispatch(setGlobalEncounterCooldown());
      return true;
    };

    if (
      !data.doneBreakthroughEncounter &&
      def.breakthroughEncounter &&
      isEncounterValid(def.breakthroughEncounter)
    ) {
      if (!spawnEncounter(def.breakthroughEncounter)) {
        return false;
      }
      dispatch(setBreakthroughEncounterDone(character.name));
      return true;
    }

    if (!data.beaten) {
      const validEncounters = def.encounters.filter(isEncounterValid);

      if (validEncounters.length > 0) {
        // Build a weighted pool: pity encounters get a higher weight based on
        // the global pity counter so they become more likely the longer the
        // player goes without seeing one.
        const weightedPool: CharacterEncounter[] = [];
        let anyPityEligible = false;

        for (const enc of validEncounters) {
          let weight = enc.weight ? Math.max(0, Math.floor(enc.weight(flags))) : 1;
          if (enc.pity) {
            anyPityEligible = true;
            weight = Math.max(weight, Math.ceil(pityWeightMultiplier));
          }
          for (let i = 0; i < weight; i++) {
            weightedPool.push(enc);
          }
        }

        const chosen = weightedPool[rng.nextInt(0, weightedPool.length - 1)];
        if (!spawnEncounter(chosen)) {
          return false;
        }

        // Update the global pity counter: reset if a pity encounter fired,
        // increment if a pity encounter was eligible but not chosen.
        if (chosen.pity) {
          dispatch(setFlag({ flag: GLOBAL_PITY_KEY, value: 0 }));
        } else if (anyPityEligible) {
          dispatch(setFlag({ flag: GLOBAL_PITY_KEY, value: globalPityCounter + 1 }));
        }

        return true;
      }
    }
  }

  return trySpawnGeneratedSectEncounter();
};
