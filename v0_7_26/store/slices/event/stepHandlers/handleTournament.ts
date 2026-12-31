import { cloneDeep } from 'lodash';
import { RootState } from '../../..';
import { characterMap } from '../../../../data/characters/characters';
import { TournamentStep } from '../../../../types/event';
import { EnemyEntity } from '../../../../types/entity';
import { evalExp } from '../../../../util/evalExpNoFloor';
import { getCharacterStats } from '../../../../util/getCharacterStats';
import { tournamentConfig } from '../../../../data/tournament/configs';
import { t } from '../../../../util/translation';
import {
  createSectPromotionTournamentFighters,
  getSectPromotionTournament,
} from '../../../../util/sectPromotionTournament';
import {
  getSectPromotionRuleByTournamentId,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
  sectPromotionMissionPointsFlag,
} from '../../../../data/sect/sectPromotionSchedule';
import { createCaughtUpSectState, createSectSimulationContext } from '../../sectSlice';
import { preparePromotionTournaments } from '../../../../util/sectSimulation';
import type { SectPromotionTournament } from '../../../../types/sect';

export const handleTournament = (
  state: RootState,
  nextEvent: TournamentStep,
  flags: Record<string, number>,
) => {
  const config = tournamentConfig(nextEvent.tournamentId);
  const rule = getSectPromotionRuleByTournamentId(nextEvent.tournamentId);
  let promotion: SectPromotionTournament | undefined;
  if (rule) {
    const context = createSectSimulationContext(state);
    state.sect = createCaughtUpSectState(state.sect, state.calendar, context);
    preparePromotionTournaments(state.sect, state.calendar, context);
    promotion = getSectPromotionTournament(state.sect, rule.tournamentId, state.calendar.year);
    if (
      !config ||
      state.sect.rank !== rule.from ||
      (flags[sectPromotionMissionPointsFlag(rule)] ?? 0) < SECT_PROMOTION_REQUIRED_MISSION_POINTS ||
      !promotion ||
      state.calendar.month !== promotion.month ||
      promotion.resolvedAt ||
      promotion.startedAt
    ) {
      state.gameEvent.textHistory.push({
        text: t('Registration for this promotion tournament is closed.'),
        sfx: 'Text',
      });
      return true;
    }
  }

  // The named cast entered into this bracket. Unlike the rest of the field these
  // cannot be derived from the seed: a character's stats are read off live game
  // state, so they are resolved once here and carried with the tournament.
  //
  // The same live state decides whether they are entered at all. A participant
  // fights at their own realm, so one who has advanced past the bracket does not
  // belong in it, and a character the player has not met yet cannot be on the card.
  const characterFighters: EnemyEntity[] =
    config && promotion
      ? createSectPromotionTournamentFighters(state, config, promotion, flags)
      : [];
  for (const participant of promotion ? [] : (config?.participantCharacters ?? [])) {
    if (participant.condition && !evalExp(participant.condition, flags)) {
      continue;
    }
    const characterToFight = characterMap[participant.character];
    characterFighters.push(getCharacterStats(characterToFight, state.characters, flags));
  }

  if (promotion) {
    if (characterFighters.length === 0) {
      state.gameEvent.textHistory.push({
        text: t('There are no eligible opponents for this promotion tournament.'),
        sfx: 'Text',
      });
      return true;
    }
    promotion.startedAt = {
      year: state.calendar.year,
      month: state.calendar.month,
      day: state.calendar.day,
    };
    // This exact field, including any absences at registration, owns the played outcome.
    promotion.participantIds = characterFighters.map((fighter) => fighter.name);
    state.tournament.sectPromotionYear = promotion.year;
  }

  state.tournament.tournamentId = nextEvent.tournamentId;
  // The draw is derived from this, so the whole field costs one number in the save.
  state.tournament.seed = promotion?.seed ?? Math.floor(Math.random() * 2_147_483_647);
  state.tournament.characterFighters = characterFighters;

  state.gameEvent.textHistory.push({
    text: `&gt; <i style="color: grey">${t('Tournament', undefined, 'screenLabel')}...</i>`,
    sfx: 'Text',
  });

  state.tournament.eventStateSnapshot = cloneDeep(state.gameEvent);
  return false;
};
