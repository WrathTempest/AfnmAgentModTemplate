import { Action, ThunkAction } from '@reduxjs/toolkit';
import type {
  ManifestationActionContext,
  ManifestationRng,
} from '../../../data/manifestation/actions/actionTypes';

const createMathRng = (): ManifestationRng => ({
  next: () => Math.random(),
  nextInt: (min, max) => Math.floor(Math.random() * (max - min + 1)) + min,
  nextBoolean: () => Math.random() < 0.5,
});

/** Number of trailing log entries whose text keys block repeat picks. */
const RECENT_TEXT_KEY_WINDOW = 8;
import type { RootState } from '../..';
import {
  gainManifestationAspect,
  pushManifestationLog,
  recordManifestationEvent,
  setManifestationActiveQuest,
  setManifestationActiveScene,
  setManifestationCreativityGiftCooldown,
  setManifestationDaysSinceLastLog,
  setManifestationDestination,
  setManifestationEmpathyCompanionCooldown,
  setManifestationLocation,
  setManifestationPendingEvent,
  setManifestationRandomEventCooldown,
} from '../breakthroughSlice';
import {
  ASPECT_MAX,
  MANIFESTATION_EVENT_LOCKOUT_MONTHS,
  MANIFESTATION_LOG_DAY_PERIOD,
} from '../../../data/life/manifestationAspects';
import {
  nextHopTowards,
  pickManifestationDestination,
  type CharacterAtLocation,
} from './manifestationMovement';
import { selectAndResolveAction } from '../../../data/manifestation/actions/selectAction';
import { arrivalAction } from '../../../data/manifestation/actions/arrival';
import { drainManifestationChoiceFlags } from './manifestationEvents';
import { discoverUnlockedLocations } from '../../../util/locationUtils';
import { locationMap } from '../../../data/locations/locations';
import { itemMap } from '../../../data/items/items';
import { characterMap } from '../../../data/characters/characters';
import { Character } from '../../../types/character';
import type { Item, RecipeItem } from '../../../types/item';
import type {
  ManifestationAspect,
  ManifestationEventId,
  ManifestationEventRecord,
  ManifestationState,
} from '../../../types/breakthrough';
import {
  MANIFESTATION_EVENT_ASPECT_FILLED_AGENCY,
  MANIFESTATION_EVENT_ASPECT_FILLED_CREATIVITY,
  MANIFESTATION_EVENT_ASPECT_FILLED_EMPATHY,
} from './manifestationFlags';

const ASPECT_FILLED_EVENT: Record<ManifestationAspect, ManifestationEventId> = {
  creativity: MANIFESTATION_EVENT_ASPECT_FILLED_CREATIVITY,
  empathy: MANIFESTATION_EVENT_ASPECT_FILLED_EMPATHY,
  agency: MANIFESTATION_EVENT_ASPECT_FILLED_AGENCY,
};
import { getCharacterLocation } from '../../../util/getCharacterLocation';
import { isCharacterInParty } from '../../../util/isCharacterInParty';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getCharacterRelationship } from '../../../util/getCharacterRelationship';
import { getCurrentRelDef } from '../../../util/getRelationshipArray';
import { getFlags } from '../../../util/getFlags';
import { getGlobalModFlags } from '../../../util/globalModFlags';
import type { GameLocation } from '../../../types/location';
import type { Translatable } from '../../../types/translatable';
import {
  advanceWorkPhase,
  isTravelPhase,
  phaseTargetLocation,
  reconcileQuestPhase,
} from '../../../data/manifestation/quests/questPhase';
import { pickQuestAtLocation } from '../../../data/manifestation/quests/pickManifestationQuest';
import { resolveQuestPhaseAction } from '../../../data/manifestation/quests/resolveQuestPhaseAction';
import { questAbandonLines } from '../../../data/manifestation/quests/questLines';
import {
  sceneLockoutKey,
  stepScene,
  tryStartScene,
} from '../../../data/manifestation/scenes/resolveScene';
import { locationIsQuestSource, pickNearestQuestSource } from './manifestationQuestSources';

/** Monthly chance the manifestation sets off to find a quest instead of wandering. */
const QUEST_START_CHANCE = 0.12;
/** Per-entry chance to pick up a posting while idling at a quest source. */
const QUEST_IDLE_PICKUP_CHANCE = 0.2;
/**
 * Multiplier applied to both quest-acquisition chances when the player's
 * focus is NOT agency. Quests are primarily hunting jobs that award
 * agency; pulling the companion off direct creativity or empathy work
 * to chase one fights the focus. Agency focus keeps the full chance;
 * non-agency focus drops the chance to a third so the companion still
 * picks up quests occasionally but doesn't spend every month on them.
 */
const QUEST_FOCUS_OFF_MULTIPLIER = 1 / 3;

/**
 * Apply the focus-based multiplier to a base quest-acquisition chance.
 * Returns the base value unchanged when focus is agency, and the
 * reduced value otherwise.
 */
const adjustQuestChance = (
  base: number,
  focus: ManifestationAspect,
): number =>
  focus === 'agency' ? base : base * QUEST_FOCUS_OFF_MULTIPLIER;

/**
 * While travelling for a quest (one map hop per month, so the same phase can
 * persist for several months), the chance each diary entry narrates ordinary
 * life at the current stop instead of another travel line.
 */
const QUEST_TRAVEL_GENERAL_CHANCE = 0.4;
/** While wandering freely, the chance a diary entry begins a multi-step scene. */
const SCENE_START_CHANCE = 0.3;
/**
 * Cap on the number of diary entries generated in a single `advanceManifestationDays`
 * call. Long day-jumps (e.g. 210 days of expedition travel) would otherwise fan
 * out into dozens of entry iterations, each running the action selection pipeline
 * and dispatching a log push, which blocks the UI behind a noticeable hang. Any
 * leftover days are kept in `daysSinceLastLog` and feed into the next advance.
 */
const MANIFESTATION_MAX_ENTRIES_PER_ADVANCE = 3;

const collectKnownRecipes = (state: RootState): Item[] => {
  const out: Item[] = [];
  for (const inv of state.inventory.items) {
    const full = itemMap[inv.name];
    if (!full) continue;
    if (full.kind !== 'recipe') continue;
    const recipe = full as RecipeItem;
    if (recipe.baseItem?.realm !== state.player.player.realm) continue;
    out.push(full);
  }
  return out;
};

/**
 * Shared month-end cooldown decay and random-encounter milestone seeding.
 * Called whether or not the manifestation actually moved this month.
 */
const tickCooldownsAndMilestones = (
  dispatch: (action: Action<string>) => void,
  m: ManifestationState,
  rng: ManifestationRng,
): void => {
  if (m.creativityGiftCooldown > 0) {
    dispatch(setManifestationCreativityGiftCooldown(m.creativityGiftCooldown - 1));
  }
  if (m.empathyCompanionCooldown > 0) {
    dispatch(setManifestationEmpathyCompanionCooldown(m.empathyCompanionCooldown - 1));
  }
  if (m.randomEventCooldown > 0) {
    dispatch(setManifestationRandomEventCooldown(m.randomEventCooldown - 1));
  }

  // Random-encounter milestones are not yet authored, so the random pool is
  // intentionally disabled here. The cooldown decay above still runs so the
  // existing pacing logic stays sound for when the scenes are written.
  void rng;
};

/**
 * Monthly tick for the manifestation: pick a new destination based on focus
 * bias, log an arrival, and decrement cooldowns. Dispatched from calendar
 * month advance.
 */
export const advanceManifestationMonth = (): ThunkAction<
  void,
  RootState,
  unknown,
  Action<string>
> => {
  return (dispatch, getState) => {
    const state = getState();
    const m = state.breakthrough.lifeFlourishing?.manifestation;
    if (!m) return;

    const rng = createMathRng();

    // While a multi-step scene is playing, the lifeform stays pinned to its
    // starting location so the scene's "at {location}" beats stay coherent.
    // Skip every movement decision (quest destination, destination re-pick,
    // and one-hop advance) and only let the time-based cooldowns tick. When
    // the scene ends, the next monthly advance resumes wandering normally.
    if (m.activeScene) {
      tickCooldownsAndMilestones(dispatch, m, rng);
      return;
    }

    const flags = getFlags(state, getGlobalModFlags());

    // Discover all locations the player has unlocked
    const discovered: GameLocation[] = [];
    discoverUnlockedLocations(flags, discovered);
    if (discovered.length === 0) return;

    // Build characters-at-locations for empathy candidate pool
    const characterAtLocations: CharacterAtLocation[] = [];
    for (const character of Object.values(characterMap)) {
      if (!evalExp(character.condition, flags)) continue;
      const data = state.characters.characterData[character.name];
      if (!data) continue;
      const def = character.definitions[data.defIndex];
      if (!def) continue;
      if (def.kind === 'enemy' && data.beaten) continue;
      const locName = getCharacterLocation(
        character,
        data,
        flags,
        isCharacterInParty(character.name, state.characters),
        state.location.current,
        state.fallenStar,
      );
      const relDef = getCurrentRelDef(character, data);
      characterAtLocations.push({
        character,
        relationship: getCharacterRelationship(def, relDef),
        locationName: locName,
      });
    }

    // Quest-directed travel overrides normal destination picking. When a quest
    // is active, the destination is dictated by its current phase; otherwise the
    // manifestation may decide to set off and find one.
    const aq = m.activeQuest;
    let startedQuest = false;
    if (aq) {
      if (isTravelPhase(aq.phase)) {
        const target = phaseTargetLocation(aq);
        const reachable = !!target && discovered.some((l) => l.name === target);
        if (reachable && target) {
          dispatch(setManifestationDestination(target));
        } else {
          // Target undiscovered or gone: abandon the quest and resume wandering.
          const abandon = questAbandonLines();
          dispatch(setManifestationActiveQuest(undefined));
          dispatch(setManifestationDestination(undefined));
          dispatch(
            pushManifestationLog({
              year: state.calendar.year,
              month: state.calendar.month,
              day: state.calendar.day,
              text: abandon[rng.nextInt(0, abandon.length - 1)],
            }),
          );
        }
      } else {
        // Work phase: park at the objective until the daily ticks finish it.
        dispatch(setManifestationDestination(undefined));
      }
    } else if (rng.next() < adjustQuestChance(QUEST_START_CHANCE, m.focus)) {
      const currentLoc = discovered.find((l) => l.name === m.locationName);
      const source = currentLoc
        ? pickNearestQuestSource(currentLoc, discovered, flags, state.player.player.realm, rng)
        : undefined;
      if (source) {
        dispatch(
          setManifestationActiveQuest({ phase: 'travelToGiver', giverLocationName: source.name }),
        );
        dispatch(setManifestationDestination(source.name));
        startedQuest = true;
      }
    }

    // Determine if a re-pick of destination should happen this month.
    // Always pick when there is no destination, when the manifestation has
    // already arrived, or when the destination has fallen out of the
    // discovered set. Otherwise, roll a 20% chance to redirect.
    // Skipped entirely while a quest is steering travel.
    const currentDest = m.destinationLocationName;
    const destStillValid =
      !!currentDest &&
      currentDest !== m.locationName &&
      discovered.some((l) => l.name === currentDest);
    const shouldRepick = !destStillValid || rng.next() < 0.2;

    if (!aq && !startedQuest && shouldRepick) {
      const decision = pickManifestationDestination({
        manifestation: m,
        discovered,
        characters: characterAtLocations,
        fallenStar: state.fallenStar,
        rng,
      });
      if (!decision) return;
      if (decision.teleport || decision.destination.name === m.locationName) {
        // Teleport (heal-reset) or destination is current location: apply
        // immediately and clear the journey.
        dispatch(setManifestationLocation(decision.destination.name));
        dispatch(setManifestationDestination(undefined));
      } else {
        dispatch(setManifestationDestination(decision.destination.name));
      }
    }

    // After possible re-pick, advance one node toward the destination if
    // still travelling. Skip if we just teleported (destination cleared).
    const refreshed = getState().breakthrough.lifeFlourishing?.manifestation;
    if (!refreshed) return;
    let arrivedAt: GameLocation | null = null;
    if (
      refreshed.destinationLocationName &&
      refreshed.destinationLocationName !== refreshed.locationName
    ) {
      const fromLoc = locationMap[refreshed.locationName];
      const toLoc = locationMap[refreshed.destinationLocationName];
      if (fromLoc && toLoc) {
        const next = nextHopTowards(fromLoc, toLoc, discovered);
        if (next) {
          dispatch(setManifestationLocation(next.name));
          arrivedAt = next;
          if (next.name === refreshed.destinationLocationName) {
            dispatch(setManifestationDestination(undefined));
          }
        } else {
          // No path. Abandon the journey; will re-pick next month.
          dispatch(setManifestationDestination(undefined));
        }
      } else {
        dispatch(setManifestationDestination(undefined));
      }
    }

    if (!arrivedAt) {
      // No movement this month (still travelling but no path, or freshly
      // teleported to a location we already logged). Skip the arrival log.
      tickCooldownsAndMilestones(dispatch, m, rng);
      return;
    }

    // While a quest is active, the daily ticks narrate the journey; suppress the
    // generic arrival line so the diary reads as one coherent quest arc.
    if (refreshed.activeQuest) {
      tickCooldownsAndMilestones(dispatch, m, rng);
      return;
    }

    // Generate an arrival log entry at the new location.
    const location = arrivedAt;
    const charactersHere = characterAtLocations
      .filter((c) => c.locationName === location.name)
      .map((c) => ({ character: c.character, relationship: c.relationship }));

    const recipes = collectKnownRecipes(state);

    const recentTextKeys = new Set<string>();
    for (const entry of refreshed.log.slice(-RECENT_TEXT_KEY_WINDOW)) {
      const key =
        typeof entry.text === 'string'
          ? entry.text
          : '_plural' in entry.text
            ? entry.text.one
            : entry.text.key;
      if (key) recentTextKeys.add(key);
    }

    const arrival = arrivalAction({
      manifestation: { ...m, locationName: location.name, monthsAtLocation: 0 },
      location,
      playerRealm: state.player.player.realm,
      playerRealmProgress: state.player.player.realmProgress,
      characters: charactersHere,
      knownRecipes: recipes,
      fallenStar: state.fallenStar,
      rng,
      recentTextKeys,
    });
    dispatch(
      pushManifestationLog({
        year: state.calendar.year,
        month: state.calendar.month,
        day: state.calendar.day,
        text: arrival.text,
      }),
    );

    tickCooldownsAndMilestones(dispatch, m, rng);
  };
};

/**
 * Daily tick for the manifestation: every MANIFESTATION_LOG_DAY_PERIOD
 * days, resolve and push an action-based log entry. Handles batched
 * day advances (the `days` argument can be greater than 1).
 */
export const advanceManifestationDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    let m = getState().breakthrough.lifeFlourishing?.manifestation;
    if (!m) return;

    // Apply any pending aspect/focus changes from milestone choices first.
    dispatch(drainManifestationChoiceFlags());
    const stateAfterDrain = getState();
    m = stateAfterDrain.breakthrough.lifeFlourishing?.manifestation;
    if (!m) return;
    const state = stateAfterDrain;

    const accum = m.daysSinceLastLog + days;
    // Cap entries generated per single advance to keep long day-jumps (e.g. a
    // 200+ day expedition travel) from blocking the UI. The remainder still
    // carries the unspent days into the next advance so the diary stays in
    // sync with the calendar.
    const desiredEntries = Math.floor(accum / MANIFESTATION_LOG_DAY_PERIOD);
    const entriesToGenerate = Math.min(desiredEntries, MANIFESTATION_MAX_ENTRIES_PER_ADVANCE);
    dispatch(
      setManifestationDaysSinceLastLog(accum - entriesToGenerate * MANIFESTATION_LOG_DAY_PERIOD),
    );
    if (entriesToGenerate <= 0) return;

    const location = locationMap[m.locationName];
    if (!location) return;

    const flags = getFlags(state, getGlobalModFlags());

    const charactersHere: {
      character: Character;
      relationship: ReturnType<typeof getCharacterRelationship>;
    }[] = [];
    for (const character of Object.values(characterMap)) {
      if (!evalExp(character.condition, flags)) continue;
      const data = state.characters.characterData[character.name];
      if (!data) continue;
      const def = character.definitions[data.defIndex];
      if (!def) continue;
      if (def.kind === 'enemy' && data.beaten) continue;
      const locName = getCharacterLocation(
        character,
        data,
        flags,
        isCharacterInParty(character.name, state.characters),
        state.location.current,
        state.fallenStar,
      );
      if (locName !== location.name) continue;
      const relDef = getCurrentRelDef(character, data);
      charactersHere.push({
        character,
        relationship: getCharacterRelationship(def, relDef),
      });
    }

    const recipes = collectKnownRecipes(state);

    const discovered: GameLocation[] = [];
    discoverUnlockedLocations(flags, discovered);
    const playerRealm = state.player.player.realm;
    const guildRanks = state.guild.guildRanks ?? {};
    const calYear = state.calendar.year;
    const calMonth = state.calendar.month;

    /** True when an event key played within the lockout window (a game-year). */
    const isEventLocked = (
      recentEvents: ManifestationEventRecord[] | undefined,
      key: string,
    ): boolean =>
      (recentEvents ?? []).some(
        (r) =>
          r.key === key &&
          (calYear - r.year) * 12 + (calMonth - r.month) < MANIFESTATION_EVENT_LOCKOUT_MONTHS,
      );

    /** Award the aspect (if any) and push the diary line for a resolved entry. */
    const awardAndLog = (
      aspect: ManifestationAspect | undefined,
      success: boolean,
      critical: boolean,
      text: Translatable,
    ): void => {
      const requestedDelta = success ? (critical ? 3 : 1) : 0;
      let delta = 0;
      if (success && aspect) {
        const current = getState().breakthrough.lifeFlourishing?.manifestation;
        const remaining = current ? Math.max(0, ASPECT_MAX - current[aspect]) : 0;
        delta = Math.min(requestedDelta, remaining);
        if (delta > 0) {
          dispatch(gainManifestationAspect({ aspect, delta }));
        }
        const newCurrent = getState().breakthrough.lifeFlourishing?.manifestation;
        if (newCurrent && newCurrent[aspect] === ASPECT_MAX) {
          const eventId = ASPECT_FILLED_EVENT[aspect];
          if (
            !newCurrent.seenEvents ||
            (!newCurrent.seenEvents.includes(eventId) && !newCurrent.pendingEvent)
          ) {
            dispatch(setManifestationPendingEvent(eventId));
          }
        }
      }
      dispatch(
        pushManifestationLog({
          year: state.calendar.year,
          month: state.calendar.month,
          day: state.calendar.day,
          text,
          aspect: delta > 0 ? aspect : undefined,
          delta,
        }),
      );
    };

    // Reconcile an active quest's phase (advance travel phases on arrival, pick a
    // quest up on reaching the giver) and allow idle pickup at quest sources.
    const beforeQuest = getState().breakthrough.lifeFlourishing?.manifestation;
    if (beforeQuest?.activeQuest) {
      const reconciled = reconcileQuestPhase(beforeQuest.activeQuest, beforeQuest.locationName);
      if (reconciled !== beforeQuest.activeQuest) {
        dispatch(setManifestationActiveQuest(reconciled));
      } else if (
        beforeQuest.activeQuest.phase === 'travelToGiver' &&
        beforeQuest.locationName === beforeQuest.activeQuest.giverLocationName
      ) {
        const picked = pickQuestAtLocation({
          location,
          playerRealm,
          focus: beforeQuest.focus,
          flags,
          discovered,
          knownRecipes: recipes,
          guildRanks,
          isLocked: (key) => isEventLocked(beforeQuest.recentEvents, key),
          rng: createMathRng(),
        });
        dispatch(setManifestationActiveQuest(picked ?? undefined));
      }
    } else if (
      beforeQuest &&
      locationIsQuestSource(location, flags, playerRealm) &&
      createMathRng().next() <
        adjustQuestChance(QUEST_IDLE_PICKUP_CHANCE, beforeQuest.focus)
    ) {
      const picked = pickQuestAtLocation({
        location,
        playerRealm,
        focus: beforeQuest.focus,
        flags,
        discovered,
        knownRecipes: recipes,
        guildRanks,
        isLocked: (key) => isEventLocked(beforeQuest.recentEvents, key),
        rng: createMathRng(),
      });
      if (picked) dispatch(setManifestationActiveQuest(picked));
    }

    for (let i = 0; i < entriesToGenerate; i++) {
      // Re-read manifestation between iterations to pick up just-pushed aspect gains
      const current = getState().breakthrough.lifeFlourishing?.manifestation;
      if (!current) break;
      const rng = createMathRng();

      if (rng.nextBoolean()) {
        continue;
      }

      const recentTextKeys = new Set<string>();
      for (const entry of current.log.slice(-RECENT_TEXT_KEY_WINDOW)) {
        const key =
          typeof entry.text === 'string'
            ? entry.text
            : '_plural' in entry.text
              ? entry.text.one
              : entry.text.key;
        if (key) recentTextKeys.add(key);
      }

      const ctx: ManifestationActionContext = {
        manifestation: current,
        location,
        playerRealm,
        playerRealmProgress: state.player.player.realmProgress,
        characters: charactersHere,
        knownRecipes: recipes,
        fallenStar: state.fallenStar,
        rng,
        recentTextKeys,
      };

      // Quest-driven entry: narrate the current phase and advance the work
      // counter. Travel phases advance on arrival via reconcileQuestPhase, so
      // they are not counted here.
      if (current.activeQuest) {
        // A quest takes precedence over any loose scene; drop it so the two
        // narratives never interleave.
        if (current.activeScene) dispatch(setManifestationActiveScene(undefined));
        // Travel phases move only one node per month, so a multi-hop journey can
        // sit on the same phase for several months. Mix in ordinary life there
        // so the diary stays alive instead of repeating travel lines. Work
        // phases finish in a couple of entries, so they stay purely on-quest.
        if (isTravelPhase(current.activeQuest.phase) && rng.next() < QUEST_TRAVEL_GENERAL_CHANCE) {
          const general = selectAndResolveAction(ctx);
          awardAndLog(general.aspect, general.success, !!general.critical, general.text);
          continue;
        }
        const qr = resolveQuestPhaseAction(current.activeQuest, ctx);
        awardAndLog(qr.aspect, qr.success, qr.critical, qr.text);
        if (qr.isWorkPhase) {
          const remaining = (current.activeQuest.phaseActionsRemaining ?? 1) - 1;
          if (remaining <= 0) {
            const next = advanceWorkPhase(current.activeQuest);
            // Completing a real posted quest locks it from replaying for a year.
            if (!next && current.activeQuest.questName) {
              dispatch(
                recordManifestationEvent({
                  key: `quest:${current.activeQuest.questName}`,
                  year: calYear,
                  month: calMonth,
                }),
              );
            }
            dispatch(setManifestationActiveQuest(next));
          } else {
            dispatch(
              setManifestationActiveQuest({
                ...current.activeQuest,
                phaseActionsRemaining: remaining,
              }),
            );
          }
        }
        continue;
      }

      // Continue an in-progress multi-step scene, narrating one beat per entry.
      // Scenes lock their locationName at start, so beats narrate "at {location}"
      // referring to where the scene began. The monthly tick freezes the
      // lifeform's location while a scene is playing, so the scene plays out
      // coherently at the place where it started.
      if (current.activeScene) {
        const sr = stepScene(current.activeScene, ctx);
        awardAndLog(sr.award ? sr.aspect : undefined, sr.award, sr.critical, sr.text);
        dispatch(setManifestationActiveScene(sr.next));
        continue;
      }

      // Otherwise occasionally begin a scene; fall back to a single-line action.
      // Scenes already played (kind + subject) stay locked out for a year.
      if (rng.next() < SCENE_START_CHANCE) {
        const scene = tryStartScene(ctx, (key) => isEventLocked(current.recentEvents, key));
        if (scene) {
          dispatch(
            recordManifestationEvent({
              key: sceneLockoutKey(scene),
              year: calYear,
              month: calMonth,
            }),
          );
          const sr = stepScene(scene, ctx);
          awardAndLog(sr.award ? sr.aspect : undefined, sr.award, sr.critical, sr.text);
          dispatch(setManifestationActiveScene(sr.next));
          continue;
        }
      }

      const result = selectAndResolveAction(ctx);
      awardAndLog(result.aspect, result.success, !!result.critical, result.text);
    }
  };
};
