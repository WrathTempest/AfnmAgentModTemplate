import type { Quest } from '../../types/quest';
import { sectRanks } from '../../types/sect';
import { tr } from '../../util/translation';
import { thirdMountainName } from '../locations/locationNames';
import {
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
  sectPromotionMissionPointsFlag,
} from '../sect/sectPromotionSchedule';

const innerRank = sectRanks.indexOf('innerDisciple');
const coreRank = sectRanks.indexOf('coreDisciple');

export const sectPromotionQuest: Quest = {
  name: 'Rise Through the Sect',
  description:
    'Rising through the ranks of the sect requires hard work. But a position as an elder, or higher, awaits you if you do.',
  category: 'main',
  steps: [
    {
      kind: 'condition',
      hint: 'Accept sect missions in the Mission Hall on Third Mountain until you earn entry to the Inner Disciple Tournament.',
      completionCondition: `${sectPromotionMissionPointsFlag(outerToInnerPromotionRule)} >= ${SECT_PROMOTION_REQUIRED_MISSION_POINTS} || sectRank >= ${innerRank}`,
      progressBar: {
        flag: sectPromotionMissionPointsFlag(outerToInnerPromotionRule),
        target: SECT_PROMOTION_REQUIRED_MISSION_POINTS,
      },
    },
    {
      kind: 'condition',
      hint: tr(
        'Finish in the top {places} in the Inner Disciple Tournament on <loc>{location}</loc>. It is held in month {month} every {years} years.',
        {
          location: thirdMountainName,
          month: outerToInnerPromotionRule.schedule.month,
          years: outerToInnerPromotionRule.schedule.recurrenceYears,
          places: outerToInnerPromotionRule.maximumPromotions,
        },
      ),
      completionCondition: `sectRank >= ${innerRank}`,
      calendarCountdown: outerToInnerPromotionRule.schedule,
    },
    {
      kind: 'condition',
      hint: 'Accept sect missions in the Mission Hall on Third Mountain until you earn entry to the Core Disciple Tournament.',
      completionCondition: `${sectPromotionMissionPointsFlag(innerToCorePromotionRule)} >= ${SECT_PROMOTION_REQUIRED_MISSION_POINTS} || sectRank >= ${coreRank}`,
      progressBar: {
        flag: sectPromotionMissionPointsFlag(innerToCorePromotionRule),
        target: SECT_PROMOTION_REQUIRED_MISSION_POINTS,
      },
    },
    {
      kind: 'condition',
      hint: tr(
        'Finish in the top {places} in the Core Disciple Tournament on <loc>{location}</loc>. It is held in month {month} every {years} years.',
        {
          location: thirdMountainName,
          month: innerToCorePromotionRule.schedule.month,
          years: innerToCorePromotionRule.schedule.recurrenceYears,
          places: innerToCorePromotionRule.maximumPromotions,
        },
      ),
      completionCondition: `sectRank >= ${coreRank}`,
      calendarCountdown: innerToCorePromotionRule.schedule,
    },
    {
      kind: 'condition',
      hint: 'Seek further advancement within the sect. (Not available in this game version.)',
      completionCondition: '0',
    },
  ],
  rewards: [],
};
