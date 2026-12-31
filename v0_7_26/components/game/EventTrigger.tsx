import Prando from 'prando';
import { PropsWithChildren } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { characterMap } from '../../data/characters/characters';
import { triggeredEvents } from '../../data/events/triggeredEvents';
import type { AppDispatch, RootState } from '../../store';
import { setResetFlag } from '../../store/slices/calendarSlice';
import {
  breakParty,
  breakPartyMember,
  setGlobalEncounterCooldown,
} from '../../store/slices/charactersSlice';
import { startEvent } from '../../store/slices/event/eventSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { attemptSpawnCharacterEvent } from '../../util/attemptSpawnCharacterEvent';
import { evalExp } from '../../util/evalExpNoFloor';
import { applyEventRepeatPenalty, getEventLastSeenFlag } from '../../util/eventRepeatPenalty';
import { getCurrentRelDef } from '../../util/getRelationshipArray';
import { useErrorHandlingEffect } from '../hooks/useErrorHandlingEffect';
import { flag } from '../../util/flag';
import { locationMap } from '../../data/locations/locations';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { isCharacterInParty } from '../../util/isCharacterInParty';
import { attemptSpawnLocationEvent } from '../../util/attemptSpawnLocationEvent';
import { useGameFlags } from '../hooks/useGameFlags';

export const EventTrigger: React.FC<PropsWithChildren> = (props) => {
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const gameData = useSelector((state: RootState) => state.gameData);
  const isEvent = useSelector((state: RootState) => state.gameEvent.gameEvent !== undefined);
  const isGuild = useSelector((state: RootState) => state.guild?.selectedGuild !== undefined);
  const isTournament = useSelector(
    (state: RootState) => state.tournament?.tournamentId !== undefined,
  );
  const isCombat = useSelector(
    (state: RootState) =>
      state.combat.playerState !== undefined || state.combat.player !== undefined,
  );

  const player = useSelector((state: RootState) => state.player.player);
  const screen = useSelector((state: RootState) => state.screen);
  const location = useSelector((state: RootState) => state.location);
  const characterData = useSelector((state: RootState) => state.characters);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);
  const month = useSelector((state: RootState) => state.month);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const inMysticalRegion = useSelector(
    (state: RootState) => state.mysticalRegion.key !== undefined,
  );
  const inExpedition = useSelector((state: RootState) => state.expedition.name !== undefined);
  // The delve uses initDelve to set delveKey but does not call
  // navigate('soulShardDelve'), so state.screen.screen stays on the previous
  // screen (typically 'location' / 'map'). Guard on the resolved state slice so
  // random events don't fire while the SoulShardDelveScreen is mounted.
  const inSoulShardDelve = useSelector(
    (state: RootState) => state.soulShardDelve.delveKey !== undefined,
  );
  const { flags } = useGameFlags();
  const ownsCommendationPiece = flags.highestOwnedQuality >= 15;

  useErrorHandlingEffect(() => {
    if (
      isEvent ||
      isTournament ||
      inMysticalRegion ||
      inExpedition ||
      inSoulShardDelve ||
      !gameData.flags ||
      isCombat ||
      isGuild ||
      screen.screen === 'lifeScreen' ||
      screen.screen === 'worldShaping' ||
      screen.screen === 'soulShardDelve'
    ) {
      return;
    }

    if (
      characterData.followingCharacter &&
      !characterData.followingRemainingMonths &&
      screen.screen !== 'cultivation' &&
      !month.monthEnd
    ) {
      const character = characterMap[characterData.followingCharacter];
      const data = characterData.characterData[characterData.followingCharacter];
      if (character && data) {
        const relDef = getCurrentRelDef(character, characterData);
        if (relDef && relDef.followCharacter) {
          dispatch(breakParty(relDef.followCharacter.cooldown));
          dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location.current,
                steps: relDef.followCharacter.dissolveParty,
              },
            }),
          );

          return;
        }
      } else if (character?.followInteraction && data) {
        const followDef = character.followInteraction;
        if (followDef) {
          dispatch(breakParty(followDef.cooldown));
          dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location.current,
                steps: followDef.dissolveParty,
              },
            }),
          );

          return;
        }
      }

      // fallback
      dispatch(breakParty(3));
      return;
    }

    const expiredAdditionalFollower = characterData.additionalFollowingCharacters?.find(
      (member) => member.remainingMonths === 0,
    );
    if (
      expiredAdditionalFollower &&
      screen.screen !== 'cultivation' &&
      !month.monthEnd
    ) {
      const { character: characterName } = expiredAdditionalFollower;
      const character = characterMap[characterName];
      const data = characterData.characterData[characterName];
      const relationshipDef = character
        ? data
          ? getCurrentRelDef(character, characterData)
          : character.relationship?.[0]
        : undefined;
      const followDef = relationshipDef?.followCharacter ?? character?.followInteraction;

      if (followDef) {
        dispatch(breakPartyMember(characterName, followDef.cooldown));
        dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location.current,
              steps: followDef.dissolveParty,
            },
          }),
        );
      } else {
        dispatch(breakPartyMember(characterName, 3));
      }

      return;
    }

    if (inHouse) {
      return;
    }

    const rng = new Prando();
    for (const event of triggeredEvents) {
      const flag = event.name + 'Started';

      let locationCharacterCount = 0;
      if (event.minLocationCharacters) {
        locationCharacterCount = Object.values(characterMap).filter((character) => {
          if (character.definitions.length === 0) return false;
          if (!evalExp(character.condition, flags)) return false;
          const data = characterData.characterData[character.name];
          if (!data) return false;
          const def = character.definitions[data.defIndex];
          if (!def || (def.kind === 'enemy' && data.beaten)) return false;
          const charLocation = getCharacterLocation(
            character,
            data,
            flags,
            isCharacterInParty(character.name, characterData),
            location.current,
            fallenStar,
          );
          return charLocation === location.current;
        }).length;
      }

      const allRequiredAtLocation =
        !event.requiredLocationCharacters ||
        event.requiredLocationCharacters.every((charName) => {
          const character = characterMap[charName];
          if (!character) return false;
          const data = characterData.characterData[charName];
          if (!data) return false;
          if (!evalExp(character.condition, flags)) return false;
          const charLocation = getCharacterLocation(
            character,
            data,
            flags,
            isCharacterInParty(charName, characterData),
            location.current,
            fallenStar,
          );
          return charLocation === location.current;
        });

      if (
        event.screens.includes(screen.screen) &&
        evalExp(event.trigger, flags) &&
        !gameData.flags[flag] &&
        (!event.locations || event.locations.includes(location.current)) &&
        (!event.triggerChance ||
          rng.next(0, 1) <
            applyEventRepeatPenalty(
              event.triggerChance,
              flags,
              event.name,
              event.repeatPenaltyMonths,
            )) &&
        (!event.usesCooldown || (characterData.globalEncounterCooldown ?? 0) <= 0) &&
        (!event.minLocationCharacters || locationCharacterCount >= event.minLocationCharacters) &&
        allRequiredAtLocation
      ) {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              ...(event.prepareEvent?.(store.getState()) ?? event.event),
              location: event.event.location !== '' ? event.event.location : location.current,
            },
          }),
        );
        if (!started) {
          return;
        }

        dispatch(setFlag({ flag: flag, value: 1 }));
        dispatch(setFlag({ flag: getEventLastSeenFlag(event.name), value: flags.month ?? 0 }));

        if (event.resetMonths) {
          const resetDuration = rng.nextInt(event.resetMonths.min, event.resetMonths.max);
          dispatch(setResetFlag({ flag: flag, remaining: resetDuration }));
        }

        dispatch(setGlobalEncounterCooldown());

        return;
      }
    }

    if (screen.screen === 'location') {
      const currentLocation = locationMap[location.current];

      if (currentLocation.events) {
        const locationEvent = attemptSpawnLocationEvent(
          player,
          characterData,
          currentLocation.events,
          flags,
          dispatch,
          location,
          rng,
        );
        if (locationEvent) {
          return;
        }
      }

      const spawned = attemptSpawnCharacterEvent(
        player,
        characterData,
        location.current,
        flags,
        dispatch,
        1,
        fallenStar,
      );
      if (spawned) {
        return;
      }

      if (currentLocation.gatheringEvent && (characterData.globalEncounterCooldown ?? 0) <= 0) {
        const ge = currentLocation.gatheringEvent;
        const minChars = ge.minCharacters ?? 3;
        const gatheringCooldownFlag = `${flag(location.current)}_gatheringCooldown`;
        if (!gameData.flags[gatheringCooldownFlag]) {
          const locationCharacterCount = Object.values(characterMap).filter((character) => {
            if (character.definitions.length === 0) return false;
            if (!evalExp(character.condition, flags)) return false;
            const data = characterData.characterData[character.name];
            if (!data) return false;
            const def = character.definitions[data.defIndex];
            if (!def || (def.kind === 'enemy' && data.beaten)) return false;
            const charLocation = getCharacterLocation(
              character,
              data,
              flags,
              isCharacterInParty(character.name, characterData),
              location.current,
              fallenStar,
            );
            return charLocation === location.current;
          }).length;

          const triggerChance = ge.triggerChance ?? 0.15;
          if (locationCharacterCount >= minChars && rng.next(0, 1) < triggerChance) {
            const started = dispatch(
              startEvent({
                player,
                gameEvent: { location: location.current, steps: ge.steps },
              }),
            );
            if (!started) {
              return;
            }

            dispatch(setFlag({ flag: gatheringCooldownFlag, value: 1 }));

            const resetRange = ge.resetMonths ?? { min: 12, max: 48 };
            const resetDuration = rng.nextInt(resetRange.min, resetRange.max);
            dispatch(setResetFlag({ flag: gatheringCooldownFlag, remaining: resetDuration }));

            dispatch(setGlobalEncounterCooldown());

            return;
          }
        }
      }
    }
  }, [
    gameData.flags,
    ownsCommendationPiece,
    isEvent,
    screen.screen,
    location.current,
    characterData,
    month.monthEnd,
    inHouse,
    inMysticalRegion,
    inExpedition,
    inSoulShardDelve,
    isTournament,
    isCombat,
  ]);

  return props.children;
};
