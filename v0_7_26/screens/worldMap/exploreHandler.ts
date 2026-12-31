import Prando from 'prando';
import {
  GameLocation,
  QuestProgressState,
  LocationEvent,
  KillQuestStep,
  ExplorationLink,
  exploresPerUnlock,
  rarities,
} from '../../types';
import type { AppDispatch, RootState } from '../../store';
import type { SoundEffectName } from '../../types/audio';
import { advanceDays, setResetFlag } from '../../store/slices/calendarSlice';
import { setGlobalEncounterCooldown } from '../../store/slices/charactersSlice';
import { startEvent } from '../../store/slices/event/eventSlice';
import { markExploration, resetExploration, setFlag } from '../../store/slices/gameDataSlice';
import { triggeredEvents } from '../../data/events/triggeredEvents';
import { markCurrentLocationEvent } from '../../store/slices/locationSlice';
import { getQuestCurrentStepFromIndex } from '../../store/slices/questSlice';
import { evalExp } from '../../util/evalExpNoFloor';
import { getExplorationUnlockFlag } from '../../util/locationUtils';
import { attemptSpawnCharacterEvent } from '../../util/attemptSpawnCharacterEvent';
import { createCombatEvent } from '../../util/createCombatEvent';
import {
  applyEventRepeatPenalty,
  getEventLastSeenFlag,
} from '../../util/eventRepeatPenalty';
import { getEventExclusivityMultiplier } from '../../util/exclusivityMultiplier';
import { getExplorationAmount } from '../../util/getExplorationBonus';
import { tutorialComplete } from '../../data/quests/questFlags';
import { modHooksRegistry } from '../../mod/modHooks';
import { allPityEventIds } from './LocationEventButton';
import {
  consumeCreativityGiftCooldown,
  getEligibleCreativityGiftEvent,
} from '../../store/slices/manifestation/creativityGift';

const random = new Prando();

export interface ExploreHandlerOptions {
  location: GameLocation;
  player: RootState['player']['player'];
  gameData: RootState['gameData'];
  gameEvent: RootState['gameEvent'];
  flags: Record<string, number>;
  locationData: RootState['location'];
  unlockedLocations: Set<string>;
  questsWithSteps: { quest: QuestProgressState; step: number }[];
  dispatch: AppDispatch;
  playSfx: (sfx: SoundEffectName, delay?: number) => void;
  fallenStar: RootState['fallenStar'];
  charactersData: RootState['characters'];
  sectData?: RootState['sect'];
}

export function createExploreHandler(options: ExploreHandlerOptions): () => void {
  const {
    location,
    player,
    gameData,
    gameEvent,
    flags,
    locationData,
    unlockedLocations,
    questsWithSteps,
    dispatch,
    playSfx,
    fallenStar,
    charactersData,
    sectData,
  } = options;

  return () => {
    if (gameEvent.gameEvent) {
      return;
    }

    dispatch(advanceDays(1));

    // Some locations have no real location screen. Clicking the location
    // goes straight into exploration. To let TriggeredEvents fire in those
    // places without touching individual GameLocation files, also evaluate
    // location-screen triggers here, but only the ones that name this
    // specific location in their locations list. Generic location-screen
    // triggers (no locations filter) are left to EventTrigger.tsx.
    for (const event of triggeredEvents) {
      if (!event.screens.includes('location')) continue;
      if (!event.locations || !event.locations.includes(location.name)) continue;
      if (!evalExp(event.trigger, flags)) continue;

      const startedFlag = event.name + 'Started';
      if (gameData.flags[startedFlag]) continue;
      if (event.usesCooldown && (charactersData.globalEncounterCooldown ?? 0) > 0) continue;
      if (
        event.triggerChance &&
        random.next(0, 1) >=
          applyEventRepeatPenalty(
            event.triggerChance,
            flags,
            event.name,
            event.repeatPenaltyMonths,
          )
      )
        continue;

      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            ...event.event,
            location: event.event.location !== '' ? event.event.location : location.name,
          },
        }),
      );
      if (!started) {
        return;
      }

      dispatch(setFlag({ flag: startedFlag, value: 1 }));
      dispatch(setFlag({ flag: getEventLastSeenFlag(event.name), value: flags.month ?? 0 }));

      if (event.resetMonths) {
        const resetDuration = random.nextInt(event.resetMonths.min, event.resetMonths.max);
        dispatch(setResetFlag({ flag: startedFlag, remaining: resetDuration }));
      }

      dispatch(setGlobalEncounterCooldown());
      playSfx('Confirm');
      return;
    }

    for (const { quest, step } of questsWithSteps) {
      const currentStep = getQuestCurrentStepFromIndex(quest, step);
      if (currentStep.kind !== 'explorationEvent') continue;
      if (!currentStep.locations.includes(location.name)) continue;
      if (currentStep.triggerChance && random.next(0, 1) >= currentStep.triggerChance) continue;

      const completionCondition = currentStep.completionCondition;
      const started = dispatch(
        startEvent({
          player,
          gameEvent: currentStep.event,
          quest: !completionCondition ? { name: quest.name, index: step } : undefined,
        }),
      );
      if (!started) {
        return;
      }
      playSfx('Confirm');
      return;
    }

    if (location.explorationEvent) {
      const chosen = location.explorationEvent.find((e) => evalExp(e.condition, flags));
      if (chosen) {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location.name,
              steps: chosen.event,
            },
            whereExploring: location.name,
          }),
        );
        if (!started) {
          return;
        }
        playSfx('Confirm');
        return;
      }
    }

    const exploration = gameData.mapExploration ? (gameData.mapExploration[location.name] ?? 0) : 0;

    const lockedLinks: ExplorationLink[] = location.unlocks
      .filter((e) => !unlockedLocations.has(e.location.name))
      .filter((e) => !e.condition || evalExp(e.condition, flags))
      .filter((e) => e.exploration)
      .map((e) => e as ExplorationLink)
      .toSorted((a, b) => a.exploration - b.exploration);

    if (
      lockedLinks.length > 0 &&
      exploration >= (location.explorationCountOverride ?? exploresPerUnlock)
    ) {
      const link = lockedLinks[0];
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location.name,
            steps: link.event,
          },
        }),
      );
      if (!started) {
        return;
      }
      dispatch(resetExploration(location.name));
      dispatch(setFlag({ flag: getExplorationUnlockFlag(location, link), value: 1 }));
      playSfx('Confirm');
      return;
    }

    const spawnedCharacterEvent = attemptSpawnCharacterEvent(
      player,
      charactersData,
      location.name,
      flags,
      dispatch,
      0.75,
      fallenStar,
      sectData,
    );
    if (spawnedCharacterEvent) {
      playSfx('Confirm');
      dispatch(
        markExploration({
          location: location.name,
          amount: getExplorationAmount(player),
        }),
      );
      return;
    }

    // Global pity system: events marked pity: true share one global counter.
    // Their weight is multiplied by min(1 + counter * 0.1, 5). When any pity
    // event fires the counter resets; if eligible events existed but none fired,
    // the counter increments by the player's exploration amount.
    const GLOBAL_PITY_KEY = 'globalSpecialEventPity';
    const PITY_WEIGHT_COEFF = 0.1;
    const PITY_WEIGHT_MAX = 5;

    const globalPityCounter = flags[GLOBAL_PITY_KEY] ?? 0;
    const pityWeightMultiplier = Math.min(
      1 + globalPityCounter * PITY_WEIGHT_COEFF,
      PITY_WEIGHT_MAX,
    );

    const totalExplorationTiers = lockedLinks.length + 1;
    const completedTiers = Math.floor(
      exploration / (location.explorationCountOverride ?? exploresPerUnlock),
    );
    const specialEventChance =
      exploration === 0 ? 0.3 : 0.3 + (completedTiers / totalExplorationTiers) * 0.7;

    const playerName = `${player.forename} ${player.surname}`;

    const modHooks = modHooksRegistry.getHooks();
    let locationEvents = location.events ?? [];
    if (modHooks.onGenerateExploreEvents.length > 0) {
      for (const interceptor of modHooks.onGenerateExploreEvents) {
        try {
          const result = interceptor(location.name, locationEvents, flags);
          if (Array.isArray(result)) {
            locationEvents = result;
          }
        } catch (e) {
          console.error('[Mod API] onGenerateExploreEvents hook error:', e);
        }
      }
    }

    // Manifestation gifts participate in the same eligibility, weighting and
    // single-event selection as every other exploration encounter.  They used
    // to start synchronously from changeCurrentLocation, between travel's time
    // advance and its destination event, which allowed two event producers to
    // compete for the active event slot (#8753).
    const creativityGift = dispatch(getEligibleCreativityGiftEvent());
    if (creativityGift) {
      locationEvents = [...locationEvents, creativityGift];
    }

    const rollForSpecial = random.next() < specialEventChance;

    const events: { index: number; event: LocationEvent }[] = [];
    let anyPityEventEligible = false;
    // Track whether any candidate event passed the condition/cooldown gates
    // before the anti-repeat penalty. If the penalty zeroes the only eligible
    // event on a single-event location (e.g. the Sunken Hall, issue #8693),
    // we fall back to the un-penalised ballot below so the player can keep
    // seeing the event rather than hitting the explore-fallback text.
    let hasEligibleEvent = false;
    if (locationEvents.length > 0) {
      for (let i = 0; i < locationEvents.length; i++) {
        const event = locationEvents[i];
        const eventIndex = i;

        if (event.condition && !evalExp(event.condition, flags)) {
          continue;
        }

        if (event.cooldown) {
          const resetMonth = flags[event.cooldown.key] ?? 0;
          if ((flags.month ?? 0) < resetMonth) {
            continue;
          }
        }

        let weight = rarities.length - rarities.indexOf(event.rarity);

        if (event.pity) {
          if (!flags[tutorialComplete]) {
            continue;
          }
          if (!rollForSpecial) {
            continue;
          }
          anyPityEventEligible = true;
          const exclusivityMultiplier = getEventExclusivityMultiplier(
            allPityEventIds,
            event.condition,
            playerName,
          );
          weight = Math.max(1, Math.ceil(weight * exclusivityMultiplier));
          weight = Math.ceil(weight * pityWeightMultiplier);
        }

        hasEligibleEvent = true;
        if (eventIndex === locationData.currentLocationLastEvent) {
          weight -= locationData.currentLocationLastEventCount;
        }

        for (let j = 0; j < weight; j++) {
          events.push({ index: eventIndex, event });
        }
      }
    }

    if (location.enemies) {
      const killQuests: KillQuestStep[] = questsWithSteps
        .map((e) => getQuestCurrentStepFromIndex(e.quest, e.step))
        .filter((e) => e.kind === 'kill') as KillQuestStep[];

      for (let i = 0; i < location.enemies.length; i++) {
        const eventIndex = i + 100;
        const enemyEvent = location.enemies[i];

        if (enemyEvent.condition && !evalExp(enemyEvent.condition, flags)) {
          continue;
        }

        const event = createCombatEvent(enemyEvent);

        let weight = rarities.length - rarities.indexOf(event.rarity);
        if (killQuests.find((e) => e.enemy === enemyEvent.enemy.name)) {
          weight = Math.ceil(weight * 1.5);
        }

        if (eventIndex === locationData.currentLocationLastEvent) {
          weight -= locationData.currentLocationLastEventCount;
        }

        if (location.enemies.length === 1) {
          weight = 1;
        }

        for (let j = 0; j < weight; j++) {
          events.push({ index: eventIndex, event });
        }
      }
    }

    if (events.length === 0 && hasEligibleEvent) {
      // The anti-repeat penalty zeroed the only eligible event on this
      // location. Re-build the ballot without the penalty so a single-event
      // location can never be silenced by the mechanism that exists to keep
      // multi-event locations from repeating themselves. See issue #8693.
      for (let i = 0; i < locationEvents.length; i++) {
        const event = locationEvents[i];
        const eventIndex = i;

        if (event.condition && !evalExp(event.condition, flags)) {
          continue;
        }

        if (event.cooldown) {
          const resetMonth = flags[event.cooldown.key] ?? 0;
          if ((flags.month ?? 0) < resetMonth) {
            continue;
          }
        }

        let weight = rarities.length - rarities.indexOf(event.rarity);

        for (let j = 0; j < weight; j++) {
          events.push({ index: eventIndex, event });
        }
      }
    }

    if (events.length === 0) {
      // Fallback: location has no eligible events right now (e.g. all gated by
      // conditions or cooldowns). Show a small "you explore but find nothing"
      // event so the Explore button still produces a satisfying click.
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location.name,
            steps: [
              {
                kind: 'text',
                text: 'You explore the area but find nothing of interest.',
              },
            ],
          },
        }),
      );
      if (started) {
        playSfx('Confirm');
      }
      return;
    }

    const event = events[random.nextInt(0, events.length - 1)];

    const started = dispatch(
      startEvent({
        player,
        gameEvent: {
          location: location.name,
          steps: event.event.event,
        },
        whereExploring: location.name,
      }),
    );
    if (!started) {
      return;
    }

    if (event.event.source === 'manifestationCreativityGift') {
      dispatch(consumeCreativityGiftCooldown());
    }

    if (event.event.pity) {
      dispatch(setFlag({ flag: GLOBAL_PITY_KEY, value: 0 }));
    } else if (anyPityEventEligible) {
      dispatch(
        setFlag({
          flag: GLOBAL_PITY_KEY,
          value: globalPityCounter + getExplorationAmount(player),
        }),
      );
    }

    if (event.event.cooldown) {
      const cooldownMonths = random.nextInt(event.event.cooldown.min, event.event.cooldown.max);
      dispatch(
        setFlag({
          flag: event.event.cooldown.key,
          value: (flags.month ?? 0) + cooldownMonths,
        }),
      );
    }

    dispatch(markCurrentLocationEvent(event.index));
    playSfx('Confirm');
  };
}
