import { describe, expect, it } from 'vitest';
import {
  getSectPromotionRuleByTournamentId,
  innerToCorePromotionRule,
  outerToInnerPromotionRule,
  SECT_PROMOTION_TOURNAMENT_MONTH,
  SECT_RESOURCE_DISTRIBUTION_MONTH,
  monthsUntilSectPromotion,
} from '../sect/sectPromotionSchedule';

describe('sect promotion calendar', () => {
  it('holds the promotion tournament one month before Resource Distribution', () => {
    expect(SECT_PROMOTION_TOURNAMENT_MONTH + 1).toBe(SECT_RESOURCE_DISTRIBUTION_MONTH);
  });

  it('limits the Inner tournament to three promotions to Core Disciple', () => {
    expect(getSectPromotionRuleByTournamentId('nine-mountain-inner-promotion')).toMatchObject({
      from: 'innerDisciple',
      to: 'coreDisciple',
      maximumPromotions: 3,
      schedule: { year: 1068, month: 5, recurrenceYears: 4 },
    });
  });

  it('counts down to the next scheduled tournament month', () => {
    expect(monthsUntilSectPromotion(1066, 4, outerToInnerPromotionRule)).toBe(1);
    expect(monthsUntilSectPromotion(1066, 5, outerToInnerPromotionRule)).toBe(0);
    expect(monthsUntilSectPromotion(1066, 5, innerToCorePromotionRule)).toBe(24);
    expect(monthsUntilSectPromotion(1067, 12, outerToInnerPromotionRule)).toBe(5);
    expect(monthsUntilSectPromotion(1068, 5, outerToInnerPromotionRule)).toBe(0);
    expect(monthsUntilSectPromotion(1068, 6, outerToInnerPromotionRule)).toBe(23);
    expect(monthsUntilSectPromotion(1068, 6, innerToCorePromotionRule)).toBe(47);
  });
});
