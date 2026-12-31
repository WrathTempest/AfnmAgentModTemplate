import { Action, PayloadAction, ThunkAction, createSlice } from '@reduxjs/toolkit';
import { batch } from '../batch';
import type { RootState } from '..';
import { CalendarEvent } from '../../types/calendar';
import { CalendarState, ResetFlag } from '../../types/reduxState';
import { advanceCharactersDays, advanceCharactersMonth } from './charactersSlice';
import { setFlag } from './gameDataSlice';
import { advanceHerbFieldDays } from './herbFieldSlice';
import { advanceResearchDays } from './researchSlice';
import { accrueMineExtractors } from './mineSlice';
import { advanceBuildingsMonth } from './locationSlice';
import { recordMonthEnd, recordYearEnd } from './monthSlice';
import { clearAnalyticsMonth, trackMastery } from './monthSlice';
import { getNumericReward } from '../../util/getNumericReward';
import { getAnalyticsService } from '../../components/hooks/analytics/AnalyticsService';
import { rarityToTier } from '../../types/rarity';
import { KnownTechnique } from '../../types/technique';
import { physicalStatistics } from '../../types';
import { median, max } from 'mathjs';
import { updatePlayer } from './playerSlice';
import { advanceQuestsMonth } from './questSlice';
import { advanceGuildsMonth } from './guildSlice';
import { advanceFallenStarDays, advanceFallenStarMonth } from './fallenStarSlice';
import { advanceLifeFlourishingMonth } from './breakthroughSlice';
import { advanceWorldShapingMonth } from './worldShapingSlice';
import {
  advanceManifestationDays,
  advanceManifestationMonth,
} from './manifestation/manifestationTick';
import { modHooksRegistry } from '../../mod/modHooks';
import { getFlags } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { getOutOfCombatMaxHp } from '../../util/resetPlayerHp';
import { catchUpSectPopulation } from './sectSlice';

// Track last analytics send time
let lastAnalyticsSentTime = 0;

const initialState: CalendarState = {
  year: 1066,
  month: 1,
  day: 1,
  events: [],
  resetFlags: [],
};

const calendarSlice = createSlice({
  name: 'calendar',
  initialState: initialState,
  reducers: {
    updateCalendar: (state, payload: PayloadAction<CalendarState>) => {
      state.year = payload.payload.year;
      state.month = payload.payload.month;
      state.day = payload.payload.day;
      state.events = payload.payload.events;
      state.resetFlags = payload.payload.resetFlags;
    },
    setResetFlag: (state, payload: PayloadAction<ResetFlag>) => {
      state.resetFlags = [...state.resetFlags, payload.payload];
    },
  },
});

export const { updateCalendar, setResetFlag } = calendarSlice.actions;

export const sendMonthAnalytics = (): ThunkAction<void, RootState, unknown, Action<string>> => {
  return (dispatch, getState) => {
    const state = getState();
    const month = state.month;
    const player = state.player.player;
    const calendar = state.calendar;
    const inventory = state.inventory;
    const playtime = state.newGame.playtime ?? 0;

    const analyticsService = getAnalyticsService();
    if (!analyticsService) {
      dispatch(clearAnalyticsMonth());
      return;
    }

    // Only send analytics if it's year end or 10+ minutes have passed since last send
    const currentTime = Date.now();
    const tenMinutesInMs = 10 * 60 * 1000;
    const shouldSendAnalytics =
      month.yearEnd || currentTime - lastAnalyticsSentTime >= tenMinutesInMs;

    if (!shouldSendAnalytics) {
      dispatch(clearAnalyticsMonth());
      return;
    }

    lastAnalyticsSentTime = currentTime;

    const resourceUnit = getNumericReward(1000, player.realm, player.realmProgress);

    const techniqueEnhancements = player.knownTechniques
      .map((e) => e.enhancement ?? 0)
      .filter((e) => e > 0);

    const analyticsProps: Record<string, number | string> = {
      realm: player.realm + ' ' + player.realmProgress,
      age: player.socialStats.age + calendar.month / 12,
      money: (inventory.money / resourceUnit) * 100,
      favour: (inventory.favour / resourceUnit) * 100,
      craftskill: player.socialStats.craftskill,
      battlesense: player.socialStats.battlesense,
      flaresSpent: month.analyticsTracking.flaresSpent ?? 0,
      dropletsCondensed: month.droplets ?? 0,
      medianEnhancement: techniqueEnhancements.length > 0 ? median(techniqueEnhancements) : 0,
      maxEnhancement: techniqueEnhancements.length > 0 ? max(techniqueEnhancements) : 0,
      playtimeMins: Math.ceil(playtime / (1000 * 60)),
      physicalStatsAvg: Math.floor(
        Object.values(player.physicalStats).reduce((a, b) => a + b, 0) / 6,
      ),
    };

    physicalStatistics.map((e) => {
      analyticsProps[e] = player.physicalStats[e] ?? 0;
    });

    if (month.analyticsTracking?.recipeSuccess) {
      let total = 0;
      for (const entry of Object.entries(month.analyticsTracking.recipeSuccess)) {
        total += entry[1];
      }

      analyticsProps['recipesCrafted'] = total;
      analyticsProps['recipeFailRate'] =
        total === 0
          ? 0
          : Math.ceil(((month.analyticsTracking.recipeSuccess.failed ?? 0) / total) * 100);
      analyticsProps['recipePerfectRate'] =
        total === 0
          ? 0
          : Math.ceil(((month.analyticsTracking.recipeSuccess.perfect ?? 0) / total) * 100);
    }

    if (month.analyticsTracking?.combat) {
      let total = 0;
      for (const entry of Object.entries(month.analyticsTracking.combat)) {
        total += entry[1];
      }

      analyticsProps['combats'] = total;
      analyticsProps['combatLossRate'] =
        total === 0 ? 0 : Math.ceil(((month.analyticsTracking.combat.defeat ?? 0) / total) * 100);
    }

    analyticsService.track('design:month:stats', { props: analyticsProps });

    if (month.analyticsTracking?.stancesUsed) {
      const techniqueLookup: Map<string, KnownTechnique> = new Map();
      for (const known of player.knownTechniques) {
        techniqueLookup.set(known.name, known);
      }

      const masteryUsageMap: Record<string, number> = {};
      const stanceUsageMap: Record<string, number> = {};
      for (const stance of month.analyticsTracking.stancesUsed) {
        for (const technique of stance) {
          const known = techniqueLookup.get(technique);
          const mastery =
            known?.mastery?.map((e) => e.name + '_' + rarityToTier[e.tier])?.join(',') ?? '';

          if (mastery) {
            masteryUsageMap[mastery] = (masteryUsageMap[mastery] ?? 0) + 1;
          }
        }

        const stanceStr = stance
          .map((e) => {
            const split = e.split(' ');

            let final = '';
            for (const part of split) {
              final += part;
            }

            return final.substring(0, 15);
          })
          .join(',');

        stanceUsageMap[stanceStr] = (stanceUsageMap[stanceStr] ?? 0) + 1;
      }

      dispatch(trackMastery(masteryUsageMap));

      const sortedStances = Object.entries(stanceUsageMap).sort((a, b) => b[1] - a[1]);
      const topStances: Record<string, number> = {};
      for (let i = 0; i < 3 && i < sortedStances.length; i++) {
        topStances[sortedStances[i][0]] = Math.ceil(
          (sortedStances[i][1] / month.analyticsTracking.stancesUsed.length) * 100,
        );
      }
      if (Object.keys(topStances).length > 0) {
        analyticsService.track('design:stanceUsage:' + player.realm, {
          props: { stances: topStances },
        });
      }
    }

    if (month.analyticsTracking?.schoolUsage) {
      const total = Object.values(month.analyticsTracking?.schoolUsage).reduce(
        (acc, value) => acc + value,
        0,
      );
      const schoolPercentages: Record<string, number> = {};
      Object.entries(month.analyticsTracking?.schoolUsage).forEach(([key, value]) => {
        schoolPercentages[key] = Math.floor((value / total) * 100);
      });
      analyticsService.track('design:schoolUsage:' + player.realm, {
        props: { schools: schoolPercentages },
      });
    }

    if (month.analyticsTracking?.techniqueUsage) {
      const total = Object.values(month.analyticsTracking?.techniqueUsage).reduce(
        (acc, value) => acc + value,
        0,
      );
      const techniquePercentages: Record<string, number> = {};
      Object.entries(month.analyticsTracking?.techniqueUsage).forEach(([key, value]) => {
        techniquePercentages[key] = Math.floor((value / total) * 100);
      });
      analyticsService.track('design:techniqueUsage:' + player.realm, {
        props: { techniques: techniquePercentages },
      });
    }

    if (month.analyticsTracking?.craftingActionsUsed) {
      let total = 0;
      for (const entry of Object.entries(month.analyticsTracking.craftingActionsUsed)) {
        total += entry[1];
      }
      const actionPercentages: Record<string, number> = {};
      for (const entry of Object.entries(month.analyticsTracking.craftingActionsUsed)) {
        actionPercentages[entry[0]] = Math.ceil((entry[1] / total) * 100);
      }
      analyticsService.track('design:' + player.realm + ':actionUsage', {
        props: { actions: actionPercentages },
      });
    }

    if (month.analyticsTracking?.masteryUsed) {
      let total = 0;
      for (const entry of Object.entries(month.analyticsTracking.masteryUsed)) {
        total += entry[1];
      }
      const masteryPercentages: Record<string, number> = {};
      for (const entry of Object.entries(month.analyticsTracking.masteryUsed)) {
        masteryPercentages[entry[0]] = Math.ceil((entry[1] / total) * 100);
      }
      analyticsService.track('design:' + player.realm + ':masteryUsage', {
        props: { masteries: masteryPercentages },
      });
    }

    if (month.analyticsTracking?.craftingChanceTracking) {
      analyticsService.track('design:craftingChanceTracking', {
        props: month.analyticsTracking.craftingChanceTracking,
      });
    }

    analyticsService.track('design:equipment:' + player.realm, {
      props: {
        clothing: player.clothing?.name ?? '---',
        mount: player.mount?.name ?? '---',
        cauldron: player.cauldron?.name ?? '---',
        flame: player.flame?.name ?? '---',
        talismans: player.talismans.map((e) => e?.name ?? '---').join(', '),
        artefacts: player.artefacts.map((e) => e?.name ?? '---').join(', '),
      },
    });

    dispatch(clearAnalyticsMonth());
  };
};

const advanceDaysSync = (
  days: number,
  dispatch: (
    action: Action<string> | ThunkAction<unknown, RootState, unknown, Action<string>>,
  ) => unknown,
  getState: () => RootState,
): void => {
    const fullState = getState();
    const state = { ...fullState.calendar };
    const player = { ...fullState.player.player };
    const startDate = { year: state.year, month: state.month };

    // Persistent buffs (those with a `persistence` config) opt out of the
    // default daily-stacks-as-days decay; they manage their own lifetime via
    // `decayPersistentBuffs` on month rollover and explicit grants.
    player.monthBuffs = player.monthBuffs
      ?.map((e) => (e.persistence ? e : { ...e, stacks: e.stacks - days }))
      ?.filter((e) => e.stacks > 0);

    dispatch(advanceFallenStarDays(days));

    // Fire onAdvanceDay hooks
    const hooks = modHooksRegistry.getHooks();
    const hasCalendarHooks = hooks.onAdvanceDay.length > 0 || hooks.onAdvanceMonth.length > 0;
    const calendarFlags = hasCalendarHooks ? getFlags(fullState, getGlobalModFlags()) : null;

    if (calendarFlags && hooks.onAdvanceDay.length > 0) {
      for (const interceptor of hooks.onAdvanceDay) {
        try {
          interceptor(days, calendarFlags);
        } catch (e) {
          console.error('[Mod API] onAdvanceDay hook error:', e);
        }
      }
    }

    // Capture the global 'month' flag once. No other code path mutates it
    // during this thunk, so we can advance it in a single dispatch below using
    // the count of month rollovers the loop performed.
    const originalMonthFlag = fullState.gameData.flags['month'] ?? 0;
    let monthsAdvanced = 0;

    state.day += days;
    while (state.day > 30) {
      state.day -= 30;

      state.month += 1;
      monthsAdvanced += 1;

      // Per-month decay for persistent buffs. Applied to the local `player`
      // copy so it survives the `updatePlayer(player)` dispatched at the end
      // of this thunk (which would otherwise overwrite a reducer-side change).
      player.monthBuffs = player.monthBuffs
        ?.map((e) => {
          const decay = e.persistence?.decayPerMonth ?? 0;
          if (!decay) return e;
          return { ...e, stacks: e.stacks - decay };
        })
        ?.filter((e) => e.stacks > 0);
      if (state.month === 13) {
        state.month = 1;
        state.year += 1;
        dispatch(recordYearEnd());

        player.socialStats = {
          ...player.socialStats,
          age: player.socialStats.age + 1,
        };
      }

      dispatch(
        recordMonthEnd({
          startDate,
          endDate: { year: state.year, month: state.month },
        }),
      );
      dispatch(sendMonthAnalytics());

      const newEvents: CalendarEvent[] = [];
      for (const event of state.events) {
        if (event.year < state.year || (event.year === state.year && event.month < state.month)) {
          if (event.recurrenceYears > 0) {
            const newEvent = { ...event };
            newEvent.year += event.recurrenceYears;
            newEvents.push(newEvent);
          }
        } else {
          newEvents.push(event);
        }
      }

      state.events = newEvents;

      if (state.resetFlags) {
        state.resetFlags = state.resetFlags.map((e) => ({ ...e }));
        for (const reset of state.resetFlags) {
          reset.remaining--;
          if (reset.remaining === 0) {
            dispatch(setFlag({ flag: reset.flag, value: 0 }));
          }
        }

        state.resetFlags = state.resetFlags.filter((e) => e.remaining > 0);
      }

      dispatch(updateCalendar(state));
      dispatch(advanceQuestsMonth());
      dispatch(advanceBuildingsMonth());
      dispatch(advanceCharactersMonth());
      dispatch(advanceGuildsMonth());
      dispatch(advanceFallenStarMonth());
      dispatch(advanceLifeFlourishingMonth());
      dispatch(advanceWorldShapingMonth());
      dispatch(advanceManifestationMonth());
      dispatch(accrueMineExtractors());

      // Fire onAdvanceMonth hooks
      if (calendarFlags && hooks.onAdvanceMonth.length > 0) {
        for (const interceptor of hooks.onAdvanceMonth) {
          try {
            interceptor(state.month, state.year, calendarFlags);
          } catch (e) {
            console.error('[Mod API] onAdvanceMonth hook error:', e);
          }
        }
      }

    }

    if (monthsAdvanced > 0) {
      dispatch(catchUpSectPopulation({ year: state.year, month: state.month }));
      dispatch(setFlag({ flag: 'month', value: originalMonthFlag + monthsAdvanced }));
    }

    // A max-hp buff may have decayed/expired during this advance, dropping the
    // out-of-combat max HP below the player's current HP. Reset HP to max when
    // it now exceeds it, using the same max-HP computation as the heal-to-max
    // path (getOutOfCombatMaxHp).
    const outOfCombatMaxHp = getOutOfCombatMaxHp(
      player,
      fullState.characters,
      fullState.breakthrough,
    );
    if (player.hp > outOfCombatMaxHp) {
      player.hp = outOfCombatMaxHp;
    }

    dispatch(updatePlayer(player));
    dispatch(updateCalendar(state));
    dispatch(advanceHerbFieldDays(days));
    dispatch(advanceCharactersDays(days));
    dispatch(advanceManifestationDays(days));
    dispatch(advanceResearchDays(days));
};

export const advanceDays = (
  days: number,
): ThunkAction<void, RootState, unknown, Action<string>> => {
  return batch((dispatch, getState) => advanceDaysSync(days, dispatch, getState));
};

export default calendarSlice.reducer;
