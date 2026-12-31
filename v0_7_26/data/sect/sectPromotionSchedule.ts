import type { SectDiscipleRank } from '../../types/sect';
import {
  monthsUntilNextOccurrence,
  type RecurringCalendarSchedule,
} from '../../util/calendarSchedule';

export const SECT_RESOURCE_DISTRIBUTION_MONTH = 6;
export const SECT_PROMOTION_TOURNAMENT_MONTH = SECT_RESOURCE_DISTRIBUTION_MONTH - 1;
export const SECT_PROMOTION_REQUIRED_MISSION_POINTS = 18;

export interface SectPromotionRule {
  id: 'outer-to-inner' | 'inner-to-core';
  tournamentId: string;
  from: SectDiscipleRank;
  to: SectDiscipleRank;
  schedule: RecurringCalendarSchedule;
  maximumPromotions: number;
  entrantCount: number;
}

export const outerToInnerPromotionRule: SectPromotionRule = {
  id: 'outer-to-inner',
  tournamentId: 'nine-mountain-outer-promotion',
  from: 'outerDisciple',
  to: 'innerDisciple',
  schedule: { year: 1066, month: SECT_PROMOTION_TOURNAMENT_MONTH, recurrenceYears: 2 },
  maximumPromotions: 8,
  entrantCount: 32,
};

export const innerToCorePromotionRule: SectPromotionRule = {
  id: 'inner-to-core',
  tournamentId: 'nine-mountain-inner-promotion',
  from: 'innerDisciple',
  to: 'coreDisciple',
  schedule: { year: 1068, month: SECT_PROMOTION_TOURNAMENT_MONTH, recurrenceYears: 4 },
  maximumPromotions: 3,
  entrantCount: 32,
};

export const sectPromotionRules: readonly SectPromotionRule[] = [
  outerToInnerPromotionRule,
  innerToCorePromotionRule,
];

export const sectPromotionMissionPointsFlag = (rule: SectPromotionRule): string =>
  `sectPromotionMissionPoints_${rule.from}`;

export const monthsUntilSectPromotion = (
  year: number,
  month: number,
  rule: SectPromotionRule,
): number => monthsUntilNextOccurrence(year, month, rule.schedule);

export const getSectPromotionRuleByTournamentId = (
  tournamentId: string,
): SectPromotionRule | undefined =>
  sectPromotionRules.find((rule) => rule.tournamentId === tournamentId);
