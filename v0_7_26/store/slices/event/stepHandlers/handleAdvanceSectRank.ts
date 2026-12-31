import type { RootState } from '../../..';
import type { AdvanceSectRankStep } from '../../../../types/event';
import { applySectRankTransition } from '../../sectSlice';
import { sectFavourExchange } from '../../../../data/locations/sect/sectFavourExchange';
import { itemsMatch } from '../../../../util/itemMatching';
import { nineMountainSectName } from '../../../../data/locations/locationNames';
import type { SectRank } from '../../../../types/sect';
import type { Translatable } from '../../../../types/translatable';
import { t, tr } from '../../../../util/translation';

const rankNames: Record<SectRank, Translatable> = {
  outerDisciple: tr('Outer Disciple', {}, 'sectRank'),
  innerDisciple: tr('Inner Disciple', {}, 'sectRank'),
  coreDisciple: tr('Core Disciple', {}, 'sectRank'),
  elder: tr('Elder', {}, 'sectRank'),
};

export const handleAdvanceSectRank = (
  state: RootState,
  nextEvent: AdvanceSectRankStep,
): boolean => {
  state.sect = { ...state.sect };

  const advanced = applySectRankTransition(state.sect, {
    from: nextEvent.from,
    to: nextEvent.to,
    promotedAt: {
      year: state.calendar.year,
      month: state.calendar.month,
      day: state.calendar.day,
    },
  });

  if (!advanced) {
    return true;
  }

  state.gameEvent.textHistory.push({
    text: t('Promoted to <gold>{rank}</gold> of the <loc>{guild}</loc>.', {
      rank: t(rankNames[nextEvent.to]),
      guild: t(nineMountainSectName),
    }),
    sfx: 'Text',
  });

  const unlockedStock = sectFavourExchange.rankPools?.[nextEvent.to] ?? [];
  if (unlockedStock.length > 0) {
    for (const location of Object.values(state.location.locations)) {
      const exchangeState = location.buildingState.favourExchange;
      if (exchangeState?.kind !== 'shop') continue;
      exchangeState.items = [...exchangeState.items];
      for (const item of unlockedStock) {
        if (!exchangeState.items.some((stockItem) => itemsMatch(stockItem, item))) {
          exchangeState.items.push({ ...item });
        }
      }
    }
  }

  state.gameEvent.analyticsToReport = [
    ...(state.gameEvent.analyticsToReport ?? []),
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'sect_rank_advanced',
      optionalName: nextEvent.to,
    },
  ];

  return true;
};
