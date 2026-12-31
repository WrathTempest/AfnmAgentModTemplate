import { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { startEvent } from '../store/slices/event/eventSlice';
import {
  CharactersState,
  LocationEvent,
  LocationState,
  PlayerEntity,
  rarities,
  RootState,
} from '../types';
import { evalExp } from './evalExpNoFloor';
import { flag } from './flag';
import Prando from 'prando';
import { setFlag } from '../store/slices/gameDataSlice';
import { setGlobalEncounterCooldown } from '../store/slices/charactersSlice';

const trySpawnEvent = (
  player: PlayerEntity,
  event: LocationEvent,
  flags: Record<string, number>,
  dispatch: ThunkDispatch<RootState, unknown, UnknownAction>,
  location: LocationState,
  rng: Prando,
  eventCooldownFlag: string,
): boolean => {
  if (event.condition && !evalExp(event.condition, flags)) {
    return false;
  }

  if (event.cooldown && (flags.month ?? 0) < (flags[event.cooldown.key] ?? 0)) {
    return false;
  }

  const triggerChance =
    event.triggerChance ??
    (rarities.length - rarities.indexOf(event.rarity)) /
      rarities.map((_, i) => i).reduce((acc, i) => acc + i, 0);
  if (rng.next(0, 1) < triggerChance) {
    // Guard against clobbering an already-active event: startEvent no-ops if
    // one is active, in which case we must not consume the cooldown or advance
    // the wrong event.
    const started = dispatch(
      startEvent({
        player,
        gameEvent: { location: location.current, steps: event.event },
      }),
    );
    if (!started) {
      return false;
    }

    dispatch(setFlag({ flag: eventCooldownFlag, value: evalExp('month', flags) }));
    if (event.cooldown) {
      const cooldownMonths = rng.nextInt(event.cooldown.min, event.cooldown.max);
      dispatch(
        setFlag({
          flag: event.cooldown.key,
          value: (flags.month ?? 0) + cooldownMonths,
        }),
      );
    }
    dispatch(setGlobalEncounterCooldown());

    return true;
  }

  return false;
};

export const attemptSpawnLocationEvent = (
  player: PlayerEntity,
  characterData: CharactersState,
  events: LocationEvent[],
  flags: Record<string, number>,
  dispatch: ThunkDispatch<RootState, unknown, UnknownAction>,
  location: LocationState,
  rng: Prando,
): boolean => {
  const eventCooldownFlag = `${flag(location.current)}_eventCooldown`;
  const cooldownEvents: LocationEvent[] = [];
  const noCooldownEvents: LocationEvent[] = [];

  events.forEach((event) => {
    if (event.noCooldown) {
      noCooldownEvents.push(event);
    } else {
      cooldownEvents.push(event);
    }
  });

  for (const event of noCooldownEvents) {
    const didSpawn = trySpawnEvent(
      player,
      event,
      flags,
      dispatch,
      location,
      rng,
      eventCooldownFlag,
    );

    if (didSpawn) {
      return true;
    }
  }

  if (
    events &&
    evalExp(`month - ${eventCooldownFlag} > 1`, flags) &&
    (characterData.globalEncounterCooldown ?? 0) <= 0
  ) {
    for (const event of cooldownEvents) {
      const didSpawn = trySpawnEvent(
        player,
        event,
        flags,
        dispatch,
        location,
        rng,
        eventCooldownFlag,
      );

      if (didSpawn) {
        return true;
      }
    }
  }

  return false;
};
