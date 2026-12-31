import Prando from 'prando';
import type { Action } from 'redux';
import type { ThunkAction } from 'redux-thunk';
import {
  elderGuidanceSlipMissions,
  guidanceSlipMissions,
} from '../../data/quests/sectLocations/slipMissions';
import type { RootState } from '../../store';
import { addQuest } from '../../store/slices/questSlice';
import { markGuidanceUnavailable, saveDiscipleGuidance } from '../../store/slices/sectSlice';
import type { SectMission } from '../../types/location';
import { realms, realmToName } from '../../types/realm';
import { getFlags } from '../../util/getFlags';
import { getGlobalModFlags } from '../../util/globalModFlags';
import { showToastGlobal } from '../../components/game/ToastApi';
import { t } from '../../util/translation';
import { getGuidancePuppets } from './guidanceData';
import { createGuidanceRequest } from './guidanceReference';

export const getGuidanceMissionOffer = (
  state: Pick<RootState, 'sect' | 'player' | 'calendar' | 'location'>,
  flags: Record<string, number>,
): SectMission | undefined => {
  if (state.sect.rank !== 'coreDisciple' && state.sect.rank !== 'elder') return undefined;
  const missions = state.sect.rank === 'elder' ? elderGuidanceSlipMissions : guidanceSlipMissions;
  const playerRealmIndex = realms.indexOf(state.player.player.realm);
  const quarter = Math.floor((state.calendar.year * 12 + state.calendar.month - 1) / 3);
  const unavailable = state.sect.unavailableGuidance;
  const eligible = state.sect.disciples.filter(
    (disciple) =>
      !(unavailable?.quarter === quarter && unavailable.discipleIds.includes(disciple.id)) &&
      (disciple.rank === 'outerDisciple' || disciple.rank === 'innerDisciple') &&
      realms.indexOf(disciple.realm) >= realms.indexOf('meridianOpening') &&
      realms.indexOf(disciple.realm) <= playerRealmIndex &&
      getGuidancePuppets(disciple, flags).length > 0 &&
      missions.some((quest) => quest.name.endsWith(`(${realmToName[disciple.realm]})`)),
  );
  if (!eligible.length) return undefined;
  const rng = new Prando(`guidance-offer:${quarter}:${state.location.current}`);
  const disciple = eligible[rng.nextInt(0, eligible.length - 1)];
  const quest = missions.find((entry) => entry.name.endsWith(`(${realmToName[disciple.realm]})`));
  if (!quest) return undefined;
  return {
    realm: disciple.realm,
    rarity: 'incandescent',
    quest: quest.name,
    condition: '1',
    missionType: 'slipGuidance',
    discipleId: disciple.id,
  };
};

export const acceptGuidanceQuest =
  (
    mission: SectMission,
    deadlineMonths: number,
  ): ThunkAction<boolean, RootState, unknown, Action<string>> =>
  (dispatch, getState) => {
    const state = getState();
    const disciple = state.sect.disciples.find((entry) => entry.id === mission.discipleId);
    if (!disciple || disciple.realm !== mission.realm) return false;
    const flags = getFlags(state, getGlobalModFlags());
    const request = createGuidanceRequest(
      disciple,
      flags,
      `${state.calendar.year}:${state.calendar.month}:${disciple.id}:${disciple.guidance?.requests ?? 0}`,
    );
    if (!request) {
      dispatch(
        markGuidanceUnavailable({
          quarter: Math.floor((state.calendar.year * 12 + state.calendar.month - 1) / 3),
          discipleId: disciple.id,
        }),
      );
      showToastGlobal(
        t('No suitable guidance trial is available for this disciple.'),
        5000,
        'info',
      );
      return false;
    }
    dispatch(saveDiscipleGuidance({ discipleId: disciple.id, guidance: request.profile }));
    dispatch(addQuest(mission.quest, { deadlineMonths, guidance: request.target }));
    return true;
  };
