import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import Prando from 'prando';
import type { RootState } from '..';
import { characterMap } from '../../data/characters/characters';
import { CharacterState, FollowCharacterDefinition } from '../../types/character';
import { evalExp } from '../../util/evalExpNoFloor';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { getFlags } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { getGiftInteraction } from '../../util/getGiftInteraction';
import { setFlag } from './gameDataSlice';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { CharactersState } from '../../types/reduxState';
import { getCurrentRelDef, getRelationshipArray } from '../../util/getRelationshipArray';
import { isPermanentFollow, resolveFollowMonths } from '../../util/followDuration';
import {
  getAllPartyMembers,
  isCharacterInParty,
  promotePartyMember,
  demoteActivePartyMember,
} from '../../util/isCharacterInParty';

const initialState: CharactersState = {
  characterData: {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
  followingCharacter: undefined,
  followingRemainingMonths: undefined,
};

const stripLegacyCharacterData = (state: CharactersState, character: string) => {
  const characterState = state.characterData[character];
  if (!characterState) {
    return;
  }

  state.characterData = { ...state.characterData };
  delete state.characterData[character];
};

const prepareCharacterDataForWrite = (
  state: CharactersState,
  character: string,
): CharacterState => {
  state.characterData = { ...state.characterData };

  const characterState: CharacterState = {
    ...(state.characterData[character] ?? {
      defIndex: 0,
      locationCycleIndex: 0,
      locationCountdown: 0,
      didEncounter: false,
      beaten: false,
      doneBreakthroughEncounter: false,
      doneBreakthroughInteraction: false,
      encounterCooldowns: {},
      sparCooldown: 0,
      approval: 0,
      relationshipIndex: 0,
      giftedKeys: [],
      seenRelationshipProgressEvent: false,
      followCooldown: 0,
      challengeCooldown: 0,
      patrolCooldown: 0,
      tradeCooldown: 0,
      customCooldowns: {},
      aidBreakthroughCooldown: 0,
      dualCultivationCooldown: 0,
    }),
  };
  state.characterData[character] = characterState;

  return characterState;
};

export const markCharacterBeaten = (
  state: CharactersState,
  character: string,
  resetCooldown: number | undefined,
) => {
  const characterState = prepareCharacterDataForWrite(state, character);

  characterState.beaten = true;
  characterState.beatenResetCooldown = resetCooldown;
};

export const markDidEncounter = (state: CharactersState, character: string) => {
  const characterState = prepareCharacterDataForWrite(state, character);

  characterState.didEncounter = true;
};

export const addCharacterApproval = (state: CharactersState, character: string, amount: number) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.approval = Math.max(0, (characterState.approval ?? 0) + amount);
};

export const setGifted = (state: CharactersState, character: string, key: string) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.giftedKeys = [...(characterState.giftedKeys ?? []), key];
};

export const setAidBreakthroughCooldown = (
  state: CharactersState,
  character: string,
  cooldown: number,
) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.aidBreakthroughCooldown = cooldown;
};

export const setTradeCooldownOnState = (
  state: CharactersState,
  character: string,
  cooldown: number,
) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.tradeCooldown = cooldown;
};

export const setPatrolCooldownOnState = (
  state: CharactersState,
  character: string,
  cooldown: number,
) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.patrolCooldown = cooldown;
};

export const setCustomCooldownOnState = (
  state: CharactersState,
  character: string,
  customName: string,
  cooldown: number,
) => {
  const characterState = prepareCharacterDataForWrite(state, character);
  characterState.customCooldowns = { ...(characterState.customCooldowns ?? {}) };
  characterState.customCooldowns[customName] = cooldown;
};

export const progressCharacterRelationship = (
  state: CharactersState,
  characterName: string,
): { from: string; to: string } => {
  const character = characterMap[characterName];
  if (!character || (!character.relationship && !character.relationshipPaths)) {
    return { from: '', to: '' };
  }

  const characterState = prepareCharacterDataForWrite(state, characterName);

  const path = characterState.relationshipPath;
  const relationshipArray =
    path && character.relationshipPaths?.[path]
      ? character.relationshipPaths[path]
      : (character.relationship ?? []);

  if (relationshipArray.length === 0) {
    return { from: '', to: '' };
  }

  const index = characterState.relationshipIndex ?? 0;
  if (index >= relationshipArray.length - 1) {
    return { from: '', to: '' };
  }

  characterState.relationshipIndex = index + 1;
  characterState.approval = 0;
  characterState.seenRelationshipProgressEvent = false;

  return {
    from: relationshipArray[index].name,
    to: relationshipArray[index + 1].name,
  };
};

export const selectCharacterRelationshipPath = (
  state: CharactersState,
  characterName: string,
  path: string,
): void => {
  const character = characterMap[characterName];
  if (!character || !character.relationshipPaths?.[path]) {
    return;
  }

  const characterState = prepareCharacterDataForWrite(state, characterName);
  characterState.relationshipPath = path;
  // Reset progression within the new path: the player starts at level 0
  // of the chosen branch. Approval resets so they must earn the next
  // level naturally from the branch's first entry.
  characterState.relationshipIndex = 0;
  characterState.approval = 0;
  characterState.seenRelationshipProgressEvent = false;
};

export const updateCharacterDefIndex = (
  state: CharactersState,
  characterName: string,
  flags: Record<string, number>,
) => {
  const character = characterMap[characterName];
  if (!character || character.definitions.length === 0) {
    stripLegacyCharacterData(state, characterName);
    return;
  }

  const characterState = prepareCharacterDataForWrite(state, characterName);

  const defIndex = character.definitions.findLastIndex((e) => evalExp(e.condition, flags));

  // reset if index changed
  if (defIndex !== characterState.defIndex) {
    characterState.defIndex = defIndex;

    characterState.locationCycleIndex = 0;
    characterState.locationCountdown = 0;
    characterState.beaten = false;
    characterState.doneBreakthroughEncounter = false;
    characterState.doneBreakthroughInteraction = false;
  }

  return characterState;
};

const charactersSlice = createSlice({
  name: 'characters',
  initialState,
  reducers: {
    updateCharacters: (state, payload: PayloadAction<CharactersState>) => {
      state.characterData = payload.payload.characterData;
      state.characterNotifications = payload.payload.characterNotifications;
      state.globalEncounterCooldown = payload.payload.globalEncounterCooldown;
      state.followingCharacter = payload.payload.followingCharacter;
      state.followingRemainingMonths = payload.payload.followingRemainingMonths;
      state.additionalFollowingCharacters = payload.payload.additionalFollowingCharacters;
    },
    markBoughtStock: (
      state,
      payload: PayloadAction<{ character: string; items: { name: string; stacks: number }[] }>,
    ) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);

      characterState.boughtShopStock = { ...(characterState.boughtShopStock ?? {}) };

      for (const item of payload.payload.items) {
        characterState.boughtShopStock[item.name] =
          (characterState.boughtShopStock[item.name] ?? 0) + item.stacks;
      }
    },
    setEncounterCooldown: (
      state,
      payload: PayloadAction<{ character: string; id: string; cooldown: number }>,
    ) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);

      characterState.didEncounter = true;
      characterState.encounterCooldowns = { ...characterState.encounterCooldowns };
      characterState.encounterCooldowns[payload.payload.id] = payload.payload.cooldown;
    },
    setGlobalEncounterCooldown: (state) => {
      state.globalEncounterCooldown = 2;
    },
    setCharacterBeaten: (
      state,
      payload: PayloadAction<{ character: string; resetCooldown?: number }>,
    ) => {
      markCharacterBeaten(state, payload.payload.character, payload.payload.resetCooldown);
    },
    setBreakthroughEncounterDone: (state, payload: PayloadAction<string>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload);
      characterState.doneBreakthroughEncounter = true;
    },
    setBreakthroughInteractionDone: (state, payload: PayloadAction<string>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload);
      characterState.doneBreakthroughInteraction = true;
    },
    setSparCooldown: (state, payload: PayloadAction<{ character: string; cooldown: number }>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.sparCooldown = payload.payload.cooldown;
    },
    setTradeCooldown: (state, payload: PayloadAction<{ character: string; cooldown: number }>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.tradeCooldown = payload.payload.cooldown;
    },
    setChallengeCooldown: (
      state,
      payload: PayloadAction<{ character: string; cooldown: number }>,
    ) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.challengeCooldown = payload.payload.cooldown;
    },
    setPatrolCooldown: (state, payload: PayloadAction<{ character: string; cooldown: number }>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.patrolCooldown = payload.payload.cooldown;
    },
    setCustomCooldown: (
      state,
      payload: PayloadAction<{ character: string; customName: string; cooldown: number }>,
    ) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.customCooldowns = { ...(characterState.customCooldowns ?? {}) };
      characterState.customCooldowns[payload.payload.customName] = payload.payload.cooldown;
    },
    setDualCultivationCooldown: (
      state,
      payload: PayloadAction<{ character: string; cooldown: number }>,
    ) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload.character);
      characterState.dualCultivationCooldown = payload.payload.cooldown;
    },
    setRelationshipEventSeen: (state, payload: PayloadAction<string>) => {
      const characterState = prepareCharacterDataForWrite(state, payload.payload);
      characterState.seenRelationshipProgressEvent = true;
    },
    breakParty: (state, payload: PayloadAction<number>) => {
      if (!state.followingCharacter) {
        return;
      }

      const characterState = prepareCharacterDataForWrite(state, state.followingCharacter);
      characterState.followCooldown = payload.payload;

      // Promote first additional member to primary, if any
      const additional = state.additionalFollowingCharacters ?? [];
      if (additional.length > 0) {
        const [next, ...rest] = additional;
        state.followingCharacter = next.character;
        state.followingRemainingMonths = next.remainingMonths;
        state.additionalFollowingCharacters = rest.length > 0 ? rest : undefined;
      } else {
        state.followingCharacter = undefined;
        state.followingRemainingMonths = undefined;
        state.additionalFollowingCharacters = undefined;
      }
    },
  },
});

export const {
  updateCharacters,
  markBoughtStock,
  setEncounterCooldown,
  setCharacterBeaten,
  setGlobalEncounterCooldown,
  setBreakthroughEncounterDone,
  setBreakthroughInteractionDone,
  setSparCooldown,
  setTradeCooldown,
  setChallengeCooldown,
  setPatrolCooldown,
  setCustomCooldown,
  setDualCultivationCooldown,
  setRelationshipEventSeen,
} = charactersSlice.actions;

type NotificationDecision = boolean;

/**
 * Decide whether a single character should currently be flagged in
 * `characterNotifications`. Pure helper so the full-recompute and targeted
 * single-character paths share one implementation.
 */
const computeCharacterNotification = (
  characterName: string,
  state: CharactersState,
  fullState: RootState,
  flags: Record<string, number>,
): NotificationDecision => {
  const character = characterMap[characterName];
  if (!character) {
    return false;
  }

  const data = state.characterData[characterName];
  if (!data || !evalExp(character.condition, flags) || character.definitions.length === 0) {
    return false;
  }

  const def = character.definitions[data.defIndex];
  if (!def) {
    return false;
  }

  if (def.kind !== 'enemy') {
    const characterLocation = getCharacterLocation(
      character,
      data,
      flags,
      isCharacterInParty(characterName, state),
      fullState.location.current,
      fullState.fallenStar,
    );
    if (
      !data.doneBreakthroughInteraction &&
      def.breakthroughInteraction &&
      def.breakthroughInteraction.notifyCondition &&
      evalExp(def.breakthroughInteraction.notifyCondition, flags)
    ) {
      return true;
    }

    const talk = def.talkInteraction?.findLast(
      (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(characterLocation)),
    );
    if (talk && talk.notifyCondition && evalExp(talk.notifyCondition, flags)) {
      return true;
    }

    const shop = def.shopInteraction?.findLast((e) => evalExp(e.condition, flags));
    if (shop && shop.notifyCondition && evalExp(shop.notifyCondition, flags)) {
      return true;
    }

    const spar = def.sparInteraction?.findLast((e) => evalExp(e.condition, flags));
    if (spar && spar.notifyCondition && evalExp(spar.notifyCondition, flags)) {
      return true;
    }

    if (def.kind === 'companion') {
      const gift = getGiftInteraction(def, data, characterLocation, flags);
      if (gift && gift.notifyCondition && evalExp(gift.notifyCondition, flags)) {
        return true;
      }

      const relationshipArray = getRelationshipArray(character, state);
      const relDef = relationshipArray[data.relationshipIndex ?? 0];
      if (
        relDef &&
        relationshipArray.length > 0 &&
        data.approval >= relDef.requiredApproval &&
        relDef !== relationshipArray[relationshipArray.length - 1]
      ) {
        if (
          !relDef.progressionEvent?.requirement ||
          evalExp(relDef.progressionEvent.requirement.condition, flags)
        ) {
          if (!data.seenRelationshipProgressEvent) {
            return true;
          }
        }
      }

      const challenge = def.challengeInteraction?.findLast((e) => evalExp(e.condition, flags));
      if (challenge && challenge.notifyCondition && evalExp(challenge.notifyCondition, flags)) {
        return true;
      }

      const aidBreakthrough = def.aidBreakthroughInteraction?.findLast((e) =>
        evalExp(e.condition, flags),
      );
      if (
        aidBreakthrough &&
        aidBreakthrough.notifyCondition &&
        evalExp(aidBreakthrough.notifyCondition, flags) &&
        (data.aidBreakthroughCooldown ?? 0) <= 0
      ) {
        return true;
      }
    }
  }

  if (def.customInteractions) {
    for (const block of def.customInteractions) {
      if (evalExp(block.condition, flags)) {
        const interaction = block.interaction;
        if (
          interaction &&
          interaction.notifyCondition &&
          evalExp(interaction.notifyCondition, flags)
        ) {
          return true;
        }
      }
    }
  }

  return false;
};

/**
 * Recompute `characterNotifications`. By default rebuilds the whole list,
 * which is the path taken at month advance and event end. When
 * `onlyCharacter` is supplied, recomputes only those characters' entries and
 * leaves the rest of the list intact. Used at the moment a character
 * changes effective location (joining or leaving the party, the player
 * moving while the character follows).
 */
export const updateCharacterNotifications = (
  onlyCharacter?: string | readonly string[],
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const selectedCharacters =
      typeof onlyCharacter === 'string'
        ? onlyCharacter
          ? [onlyCharacter]
          : undefined
        : onlyCharacter;
    if (selectedCharacters?.length === 0) return;
    const fullState = getState();
    const state = { ...fullState.characters };
    const flags = getFlags(fullState, getGlobalModFlags());

    if (selectedCharacters) {
      // Moving the whole party shares one flags snapshot and one dispatch.
      // Notification changes themselves do not affect game flags.
      for (const character of selectedCharacters) {
        const shouldNotify = computeCharacterNotification(character, state, fullState, flags);
        const others = state.characterNotifications.filter((name) => name !== character);
        state.characterNotifications = shouldNotify ? [...others, character] : others;
      }
      dispatch(updateCharacters(state));
      return;
    }

    state.characterNotifications = [];

    for (const character of Object.values(characterMap)) {
      if (computeCharacterNotification(character.name, state, fullState, flags)) {
        state.characterNotifications.push(character.name);
      }
    }

    dispatch(updateCharacters(state));
  };
};

export const formParty = (
  character: string,
  duration: number | 'permanent',
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const state = { ...fullState.characters };

    if (isCharacterInParty(character, state)) {
      return;
    }

    const months = resolveFollowMonths(duration);

    // Party order determines which companions are active when capacity is limited.
    if (state.followingCharacter) {
      const existing = state.additionalFollowingCharacters ?? [];
      state.additionalFollowingCharacters = [...existing, { character, remainingMonths: months }];
    } else {
      state.followingCharacter = character;
      state.followingRemainingMonths = months;
    }

    dispatch(updateCharacters(state));
    dispatch(setFlag({ flag: getPartyUpFlag(character), value: 1 }));
    // Effective location changed (def static location -> player's current
    // location), so a talk notification gated to the def location is no
    // longer reachable on the Talk button.
    dispatch(updateCharacterNotifications(character));
  };
};

/** Promotes an inactive companion into the final active slot without dismissing anyone. */
export const activatePartyMember = (
  character: string,
  capacity: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = { ...getState().characters };
    const currentMembers = getAllPartyMembers(state);
    const members = promotePartyMember(currentMembers, character, capacity);
    if (members === currentMembers) {
      return;
    }

    const [primary, ...additional] = members;
    state.followingCharacter = primary?.character;
    state.followingRemainingMonths = primary?.remainingMonths;
    state.additionalFollowingCharacters = additional.length > 0 ? additional : undefined;
    dispatch(updateCharacters(state));
  };
};

/**
 * Moves an active companion to the tail of the inactive list, promoting the
 * displaced primary to the head of the active section. Unlike `breakParty`
 * this does not set a follow cooldown or clear the party-up flag; the
 * companion simply stops being active for the current capacity.
 */
export const demotePartyMember = (
  character: string,
  capacity: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = { ...getState().characters };
    const currentMembers = getAllPartyMembers(state);
    const members = demoteActivePartyMember(currentMembers, character, capacity);
    if (members === currentMembers) {
      return;
    }

    const [primary, ...additional] = members;
    state.followingCharacter = primary?.character;
    state.followingRemainingMonths = primary?.remainingMonths;
    state.additionalFollowingCharacters = additional.length > 0 ? additional : undefined;
    dispatch(updateCharacters(state));
  };
};

export const breakParty = (
  cooldown: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const state = { ...fullState.characters };

    if (!state.followingCharacter) {
      return;
    }

    const following = state.followingCharacter;
    const characterState = prepareCharacterDataForWrite(state, state.followingCharacter);
    characterState.followCooldown = cooldown;

    // Promote first additional member to primary, if any
    const additional = state.additionalFollowingCharacters ?? [];
    if (additional.length > 0) {
      const [next, ...rest] = additional;
      state.followingCharacter = next.character;
      state.followingRemainingMonths = next.remainingMonths;
      state.additionalFollowingCharacters = rest.length > 0 ? rest : undefined;
    } else {
      state.followingCharacter = undefined;
      state.followingRemainingMonths = undefined;
      state.additionalFollowingCharacters = undefined;
    }

    dispatch(updateCharacters(state));
    dispatch(setFlag({ flag: getPartyUpFlag(following), value: 0 }));
    // The leaving follower's effective location reverts from the player's
    // current location to their def's static location, so any talk
    // notification gated to the def location becomes reachable again.
    dispatch(updateCharacterNotifications(following));
  };
};

/** Removes a specific character from the party (primary or additional). */
export const breakPartyMember = (
  character: string,
  cooldown: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const state = { ...fullState.characters };

    if (state.followingCharacter === character) {
      // Use the primary breakParty logic (promotes additional to primary)
      const characterState = prepareCharacterDataForWrite(state, character);
      characterState.followCooldown = cooldown;

      const additional = state.additionalFollowingCharacters ?? [];
      if (additional.length > 0) {
        const [next, ...rest] = additional;
        state.followingCharacter = next.character;
        state.followingRemainingMonths = next.remainingMonths;
        state.additionalFollowingCharacters = rest.length > 0 ? rest : undefined;
      } else {
        state.followingCharacter = undefined;
        state.followingRemainingMonths = undefined;
        state.additionalFollowingCharacters = undefined;
      }

      dispatch(updateCharacters(state));
      dispatch(setFlag({ flag: getPartyUpFlag(character), value: 0 }));
      dispatch(updateCharacterNotifications(character));
      return;
    }

    // Remove from additional
    const additional = state.additionalFollowingCharacters ?? [];
    const idx = additional.findIndex((e) => e.character === character);
    if (idx !== -1) {
      const characterState = prepareCharacterDataForWrite(state, character);
      characterState.followCooldown = cooldown;

      const newAdditional = additional.filter((_, i) => i !== idx);
      state.additionalFollowingCharacters = newAdditional.length > 0 ? newAdditional : undefined;

      dispatch(updateCharacters(state));
      dispatch(setFlag({ flag: getPartyUpFlag(character), value: 0 }));
      dispatch(updateCharacterNotifications(character));
    }
  };
};

/**
 * Returns true when the given character's active team-up is permanent (e.g. a
 * partner tier). Permanent team-ups ignore the duration countdown and persist
 * until manually dismissed.
 */
const isFollowPermanent = (state: CharactersState, characterName: string): boolean => {
  const character = characterMap[characterName];
  if (!character) return false;
  const followDef =
    character.followInteraction ?? getCurrentRelDef(character, state)?.followCharacter;
  return followDef !== undefined && isPermanentFollow(followDef.duration);
};

// Resolves the active follow definition, falling back from the relationship-gated variant to the character-level follow interaction.
const getActiveFollowDefForApproval = (
  state: CharactersState,
  characterName: string,
): FollowCharacterDefinition | undefined => {
  const character = characterMap[characterName];
  if (!character) return undefined;
  return (
    getCurrentRelDef(character, state)?.followCharacter ?? character.followInteraction
  );
};

export const grantsApproval = (state: CharactersState, characterName: string): boolean => {
  const def = getActiveFollowDefForApproval(state, characterName);
  return def?.grantsApproval !== false;
};

export const advanceCharactersMonth = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const state = { ...fullState.characters };

    state.characterNotifications = [];

    const flags = getFlags(fullState, getGlobalModFlags());
    const rng = new Prando(fullState.calendar.year + ' ' + fullState.calendar.month);

    if (state.followingCharacter && isFollowPermanent(state, state.followingCharacter)) {
      // Permanent team-ups (partner tier) never expire; keep granting approval.
      if (grantsApproval(state, state.followingCharacter)) {
        addCharacterApproval(state, state.followingCharacter, 1);
      }
    } else if (state.followingRemainingMonths && state.followingRemainingMonths > 0) {
      state.followingRemainingMonths--;

      if (state.followingRemainingMonths > 0 && state.followingCharacter && grantsApproval(state, state.followingCharacter)) {
        addCharacterApproval(state, state.followingCharacter, 1);
      }
    }

    // Decrement months for additional party members (permanent ones never expire)
    if (state.additionalFollowingCharacters) {
      state.additionalFollowingCharacters = state.additionalFollowingCharacters
        .map((member) => {
          if (isFollowPermanent(state, member.character)) {
            if (grantsApproval(state, member.character)) {
              addCharacterApproval(state, member.character, 1);
            }
            return member;
          }

          const updated =
            member.remainingMonths > 0
              ? { ...member, remainingMonths: member.remainingMonths - 1 }
              : member;
          if (updated.remainingMonths > 0 && grantsApproval(state, member.character)) {
            addCharacterApproval(state, member.character, 1);
          }
          return updated;
        });
    }

    for (const character of Object.values(characterMap)) {
      const characterState = updateCharacterDefIndex(state, character.name, flags);
      if (!characterState) {
        continue;
      }

      const def = character.definitions[characterState.defIndex];
      if (!def) {
        continue;
      }

      characterState.boughtShopStock = undefined;

      // Move
      characterState.locationCountdown -= 1;
      if (characterState.locationCountdown === -1) {
        characterState.locationCycleIndex++;

        const locationDef = def.locations.findLast((e) => evalExp(e.condition, flags));

        if (locationDef) {
          if (locationDef?.kind === 'wander') {
            if (characterState.locationCycleIndex >= locationDef.route.length - 1) {
              characterState.locationCycleIndex = 0;
            }

            const duration = locationDef.route[characterState.locationCycleIndex]?.duration ?? 0;
            characterState.locationCountdown = rng.nextInt(duration.min, duration.max);
          } else if (locationDef?.kind === 'random') {
            const newIndex = rng.nextInt(0, locationDef.locations.length - 1);

            const duration = locationDef.locations[newIndex]?.duration ?? 0;

            characterState.locationCycleIndex = newIndex;
            characterState.locationCountdown = rng.nextInt(duration.min, duration.max);
          } else {
            characterState.locationCycleIndex = 0;
            characterState.locationCountdown = 0;
          }

          if (
            getCharacterLocation(
              character,
              characterState,
              flags,
              isCharacterInParty(character.name, state),
              fullState.location.current,
              fullState.fallenStar,
            ) === ''
          ) {
            characterState.boughtShopStock = {};
          }
        } else {
          characterState.locationCycleIndex = 0;
          characterState.locationCountdown = 0;
        }
      }

      // encounters
      characterState.didEncounter = false;
      if (characterState.encounterCooldowns) {
        const prev = characterState.encounterCooldowns;
        characterState.encounterCooldowns = {};
        for (const entry of Object.entries(prev)) {
          if (entry[1] > 1) {
            characterState.encounterCooldowns[entry[0]] = entry[1] - 1;
          }
        }
      }

      // beaten
      if (characterState.beatenResetCooldown) {
        characterState.beatenResetCooldown--;
        if (characterState.beatenResetCooldown === 0) {
          characterState.beaten = false;
          characterState.beatenResetCooldown = undefined;
        }
      }

      // cooldowns
      if (characterState.sparCooldown > 0) {
        characterState.sparCooldown--;
      }

      if (characterState.tradeCooldown > 0) {
        characterState.tradeCooldown--;
      }

      if (characterState.followCooldown > 0) {
        characterState.followCooldown--;
      }

      if ((characterState.challengeCooldown ?? 0) > 0) {
        characterState.challengeCooldown--;
      }

      if ((characterState.patrolCooldown ?? 0) > 0) {
        characterState.patrolCooldown--;
      }

      if (characterState.customCooldowns) {
        ((characterState.customCooldowns = { ...(characterState.customCooldowns ?? {}) }),
          Object.entries(characterState.customCooldowns).forEach(
            ([name, cooldown]) =>
              (characterState.customCooldowns[name] = Math.max(cooldown - 1, 0)),
          ));
      }

      if ((characterState.aidBreakthroughCooldown ?? 0) > 0) {
        characterState.aidBreakthroughCooldown--;
      }

      if ((characterState.dualCultivationCooldown ?? 0) > 0) {
        characterState.dualCultivationCooldown--;
      }
    }

    dispatch(updateCharacters(state));
    dispatch(updateCharacterNotifications());
  };
};

export const advanceCharactersDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const fullState = getState();
    const state = { ...fullState.characters };

    if ((state.globalEncounterCooldown ?? 0) > 0) {
      state.globalEncounterCooldown -= days;
      if (state.globalEncounterCooldown < 0) {
        state.globalEncounterCooldown = 0;
      }
    } else {
      state.globalEncounterCooldown = 0;
    }

    dispatch(updateCharacters(state));
  };
};

export default charactersSlice.reducer;
