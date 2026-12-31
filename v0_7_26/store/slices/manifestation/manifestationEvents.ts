import { Action, ThunkAction } from '@reduxjs/toolkit';
import type { RootState } from '../..';
import { startEvent } from '../event/eventSlice';
import { setFlag } from '../gameDataSlice';
import {
  buildAspectFilledAgencySteps,
  buildAspectFilledCreativitySteps,
  buildAspectFilledEmpathySteps,
  buildFocusSelectorSteps,
  buildManifestationBirthSteps,
} from '../../../data/events/manifestation/manifestationMilestones';
import {
  gainManifestationAspect,
  markManifestationEventSeen,
  setManifestationFocus,
} from '../breakthroughSlice';
import type { EventStep } from '../../../types/event';
import type { ManifestationAspect, ManifestationEventId } from '../../../types/breakthrough';
import {
  MANIFESTATION_EVENT_ASPECT_FILLED_AGENCY,
  MANIFESTATION_EVENT_ASPECT_FILLED_CREATIVITY,
  MANIFESTATION_EVENT_ASPECT_FILLED_EMPATHY,
  MANIFESTATION_EVENT_BIRTH,
  MANIFESTATION_EVENT_FOCUS_SELECTOR,
  MANIFESTATION_FOCUS_VALUE_AGENCY,
  MANIFESTATION_FOCUS_VALUE_CREATIVITY,
  MANIFESTATION_FOCUS_VALUE_EMPATHY,
  MANIFESTATION_PENDING_ASPECT_AGENCY,
  MANIFESTATION_PENDING_ASPECT_CREATIVITY,
  MANIFESTATION_PENDING_ASPECT_EMPATHY,
  MANIFESTATION_SET_FOCUS,
} from './manifestationFlags';

const MANIFESTATION_EVENT_BUILDERS: Record<
  ManifestationEventId,
  (name: string) => EventStep[]
> = {
  [MANIFESTATION_EVENT_BIRTH]: buildManifestationBirthSteps,
  [MANIFESTATION_EVENT_ASPECT_FILLED_CREATIVITY]: buildAspectFilledCreativitySteps,
  [MANIFESTATION_EVENT_ASPECT_FILLED_EMPATHY]: buildAspectFilledEmpathySteps,
  [MANIFESTATION_EVENT_ASPECT_FILLED_AGENCY]: buildAspectFilledAgencySteps,
  [MANIFESTATION_EVENT_FOCUS_SELECTOR]: buildFocusSelectorSteps,
};

const PENDING_ASPECT_FLAGS: Record<ManifestationAspect, string> = {
  creativity: MANIFESTATION_PENDING_ASPECT_CREATIVITY,
  empathy: MANIFESTATION_PENDING_ASPECT_EMPATHY,
  agency: MANIFESTATION_PENDING_ASPECT_AGENCY,
};

const FOCUS_VALUE_TO_ASPECT: Record<number, ManifestationAspect> = {
  [Number(MANIFESTATION_FOCUS_VALUE_CREATIVITY)]: 'creativity',
  [Number(MANIFESTATION_FOCUS_VALUE_EMPATHY)]: 'empathy',
  [Number(MANIFESTATION_FOCUS_VALUE_AGENCY)]: 'agency',
};

/**
 * Trigger a manifestation event for the player.
 *
 * Wraps the event steps in a GameEvent at the player's current location and
 * hands them to `startEvent`. Marks the event seen so it never replays
 * (except for the reusable focus selector).
 */
export const triggerManifestationEvent = (
  eventId: ManifestationEventId,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const m = state.breakthrough.lifeFlourishing?.manifestation;
    if (!m) return;

    let builder = MANIFESTATION_EVENT_BUILDERS[eventId];
    if (!builder) {
      // Unreachable per the type system, but a save migrated from an older
      // build or a mod could still leave a stale ID in pendingEvent. Fall
      // back to the focus selector so the player always sees something
      // when they interact, and log loudly so it gets caught in QA.
      console.error(
        `[manifestation] no builder registered for event id "${eventId}", falling back to focus selector`,
      );
      builder = MANIFESTATION_EVENT_BUILDERS[MANIFESTATION_EVENT_FOCUS_SELECTOR];
    }
    const steps = builder(m.name);
    const started = dispatch(
      startEvent({
        player: state.player.player,
        gameEvent: {
          location: state.location.current,
          steps,
        },
      }),
    );
    if (!started) {
      return;
    }

    // Focus selector is reusable; everything else is once-only.
    if (eventId !== MANIFESTATION_EVENT_FOCUS_SELECTOR) {
      dispatch(markManifestationEventSeen(eventId));
    }
  };
};

/**
 * Drain choice-result flags written by manifestation event choices into
 * actual state mutations. Called by the daily tick before generating log
 * entries so any aspect or focus changes from yesterday's choices take
 * effect immediately.
 *
 * Wire format and per-aspect flag names live in `./manifestationFlags`.
 * Each flag is cleared to 0 after it is applied.
 */
export const drainManifestationChoiceFlags = (): ThunkAction<
  void,
  RootState,
  unknown,
  Action<string>
> => {
  return (dispatch, getState) => {
    const state = getState();
    if (!state.breakthrough.lifeFlourishing?.manifestation) return;

    const aspects: ManifestationAspect[] = ['creativity', 'empathy', 'agency'];
    for (const aspect of aspects) {
      const flag = PENDING_ASPECT_FLAGS[aspect];
      const amount = state.gameData.flags[flag] ?? 0;
      if (amount > 0) {
        dispatch(gainManifestationAspect({ aspect, delta: amount }));
        dispatch(setFlag({ flag, value: 0 }));
      }
    }

    const focusFlag = state.gameData.flags[MANIFESTATION_SET_FOCUS] ?? 0;
    const focus = FOCUS_VALUE_TO_ASPECT[focusFlag];
    if (focus) {
      dispatch(setManifestationFocus(focus));
      dispatch(setFlag({ flag: MANIFESTATION_SET_FOCUS, value: 0 }));
    }
  };
};
