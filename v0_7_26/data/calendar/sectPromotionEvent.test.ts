import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { calendar } from './calendar';
import { CalendarEventsCache, filterCalendarEventsByYear } from '../../util/calendarEvents';
import { UnlockedLocationsCache } from '../../util/unlockedLocations';
import { enhancedReducer, rootReducer } from '../../store';
import { createInitialSectState } from '../../store/slices/sectSlice';
import { advanceEvent, pickChoice, startEvent } from '../../store/slices/event/eventSlice';
import { getFlags } from '../../util/getFlags';
import { nineMountainDisciplePromotion } from './nineMountainDisciplePromotion';
import { nineMountainCoreDisciplePromotion } from './nineMountainCoreDisciplePromotion';
import { thirdMountainName } from '../locations/locationNames';
import { tutorialComplete } from '../quests/questFlags';
import { realms } from '../../types/realm';
import { evalExp } from '../../util/evalExpNoFloor';
import { forEachEventStep } from '../../util/forEachEventStep';
import { tournamentConfigs, tournamentConfig } from '../tournament/configs';
import { t } from '../../util/translation';
import { sectPromotionEntryFlag } from './sectPromotionEvent';
import {
  outerToInnerPromotionRule,
  innerToCorePromotionRule,
  sectPromotionMissionPointsFlag,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
} from '../sect/sectPromotionSchedule';

describe('Third Mountain promotion calendar', () => {
  it.each([
    {
      event: nineMountainDisciplePromotion,
      rule: outerToInnerPromotionRule,
      first: 1066,
      interval: 2,
    },
    {
      event: nineMountainCoreDisciplePromotion,
      rule: innerToCorePromotionRule,
      first: 1068,
      interval: 4,
    },
  ])(
    'gates $rule.id by sect rank at every realm, recurring every $interval years',
    ({ event, rule, first, interval }) => {
      expect(calendar).toContain(event);
      expect(event.event?.location).toBe(thirdMountainName);
      expect(event.recurrenceYears).toBe(interval);
      expect(event.year).toBe(first);
      for (let year = 1066; year <= 1086; year++) {
        const scheduled = year >= first && (year - first) % interval === 0;
        expect(filterCalendarEventsByYear([event], year).includes(event)).toBe(scheduled);
      }
      for (const realm of realms.keys()) {
        const flags = {
          [tutorialComplete]: 1,
          [`sectRank_${rule.from}`]: 1,
          [sectPromotionMissionPointsFlag(rule)]: SECT_PROMOTION_REQUIRED_MISSION_POINTS,
          realm,
        };
        expect(Boolean(evalExp(event.condition, flags))).toBe(true);
        expect(
          Boolean(
            evalExp(event.condition, {
              ...flags,
              [sectPromotionMissionPointsFlag(rule)]: SECT_PROMOTION_REQUIRED_MISSION_POINTS - 1,
            }),
          ),
        ).toBe(true);
        expect(
          Boolean(
            evalExp(event.condition, { ...flags, [sectPromotionMissionPointsFlag(rule)]: 0 }),
          ),
        ).toBe(true);
        expect(Boolean(evalExp(event.condition, { ...flags, [`sectRank_${rule.from}`]: 0 }))).toBe(
          false,
        );
        expect(Boolean(evalExp(event.condition, { ...flags, [tutorialComplete]: 0 }))).toBe(false);
      }
      const ids: string[] = [];
      forEachEventStep(event.event?.steps ?? [], (step) => {
        if (step.kind === 'tournament') ids.push(step.tournamentId);
      });
      expect(ids).toEqual([rule.tournamentId]);
      expect(tournamentConfig(rule.tournamentId)?.rosterOnly).toBe(true);
    },
  );

  it('declares only the two sect promotion competitions, without realm divisions', () => {
    expect(
      tournamentConfigs
        .filter((config) => config.id.startsWith('nine-mountain-'))
        .map((config) => config.id),
    ).toEqual([outerToInnerPromotionRule.tournamentId, innerToCorePromotionRule.tournamentId]);
    const outer = tournamentConfig(outerToInnerPromotionRule.tournamentId);
    const inner = tournamentConfig(innerToCorePromotionRule.tournamentId);
    expect(outer?.roundKinds ?? ['combat']).toEqual(['combat']);
    expect(inner?.roundKinds).toContain('crafting');
    expect(inner?.roundKinds).toContain('combat');
  });
});

describe('promotion registration eligibility', () => {
  it.each([
    { event: nineMountainDisciplePromotion, rule: outerToInnerPromotionRule },
    { event: nineMountainCoreDisciplePromotion, rule: innerToCorePromotionRule },
  ])(
    'explains missing mission progress for $rule.id without using the entry',
    ({ event, rule }) => {
      for (const points of [0, SECT_PROMOTION_REQUIRED_MISSION_POINTS - 1]) {
        const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
        state.gameData.flags = {
          [tutorialComplete]: 1,
          [sectPromotionMissionPointsFlag(rule)]: points,
        };
        state.sect.rank = rule.from;
        state.calendar = { ...state.calendar, year: 1072, month: 5, day: 1 };
        const store = configureStore({
          reducer: rootReducer,
          preloadedState: state,
          middleware: (getDefault) =>
            getDefault({ serializableCheck: false, immutableCheck: false }),
        });
        const player = store.getState().player.player;
        if (!player || !event.event) throw new Error('Missing promotion event or player');

        expect(store.dispatch(startEvent({ player, gameEvent: event.event }))).toBe(true);
        const history = store
          .getState()
          .gameEvent.textHistory.map((line) => t(line.text))
          .join('\n');
        expect(history).toContain('You need more completed missions before I can enter your name.');
        expect(history).toContain('Take assignments from the Mission Hall');
        expect(history).toContain('return there to claim your rewards');
        store.dispatch(advanceEvent());
        expect(store.getState().gameEvent.eventStepStack).toEqual([]);
        expect(store.getState().tournament.tournamentId).toBeUndefined();
        expect(store.getState().gameData.flags[sectPromotionEntryFlag(rule)]).toBeUndefined();
      }
    },
  );

  it.each([
    { event: nineMountainDisciplePromotion, rule: outerToInnerPromotionRule },
    { event: nineMountainCoreDisciplePromotion, rule: innerToCorePromotionRule },
  ])('starts the first scheduled tournament for $rule.id', ({ event, rule }) => {
    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.gameData.flags = {
      [tutorialComplete]: 1,
      [sectPromotionMissionPointsFlag(rule)]: SECT_PROMOTION_REQUIRED_MISSION_POINTS,
    };
    state.sect = { ...createInitialSectState(), rank: rule.from };
    state.calendar = { ...state.calendar, year: event.year, month: event.month, day: 1 };
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: state,
      middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
    });
    const player = store.getState().player.player;
    if (!player || !event.event) throw new Error('Missing promotion event or player');

    store.dispatch(startEvent({ player, gameEvent: event.event }));
    store.dispatch(advanceEvent());
    const { eventStepStack, indexStack, textHistory } = store.getState().gameEvent;
    expect(eventStepStack.at(-1)?.[indexStack.at(-1) ?? -1]?.kind).toBe('choice');
    expect(textHistory.map((line) => t(line.text)).join('\n')).not.toContain(
      'You need more completed missions',
    );
    store.dispatch(pickChoice(0));
    expect(store.getState().tournament.tournamentId).toBe(rule.tournamentId);
    expect(store.getState().tournament.characterFighters?.length).toBeGreaterThan(0);
  });
});

describe('promotion calendar after loading a save', () => {
  it('finds the scheduled promotion through the actual location and calendar caches', () => {
    const saved = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    saved.gameData.flags = {
      ...saved.gameData.flags,
      [tutorialComplete]: 1,
      [sectPromotionMissionPointsFlag(outerToInnerPromotionRule)]: 0,
    };
    saved.calendar.year = 1070;
    saved.sect.rank = 'outerDisciple';
    const loaded = enhancedReducer(undefined, { type: 'RESTORE_STATE', payload: saved });
    const locationCache = new UnlockedLocationsCache();
    const calendarCache = new CalendarEventsCache();
    const flags = { ...getFlags(loaded, {}), devMode: 1 };
    const unlocked = locationCache.get(flags);
    expect(unlocked.names.has(thirdMountainName)).toBe(true);
    expect(calendarCache.getEventsForYear(1070, loaded.calendar.events, flags, unlocked)).toContain(
      nineMountainDisciplePromotion,
    );
    expect(
      calendarCache.getEventsForYear(1071, loaded.calendar.events, flags, unlocked),
    ).not.toContain(nineMountainDisciplePromotion);
    const innerFlags = {
      ...flags,
      sectRank_outerDisciple: 0,
      sectRank_innerDisciple: 1,
      [sectPromotionMissionPointsFlag(innerToCorePromotionRule)]: 0,
    };
    expect(
      calendarCache.getEventsForYear(
        1072,
        loaded.calendar.events,
        innerFlags,
        locationCache.get(innerFlags),
      ),
    ).toContain(nineMountainCoreDisciplePromotion);
    const releaseFlags = { ...flags, devMode: 0 };
    expect(
      calendarCache.getEventsForYear(
        1070,
        loaded.calendar.events,
        releaseFlags,
        locationCache.get(releaseFlags),
      ),
    ).toContain(nineMountainDisciplePromotion);
  });
});
