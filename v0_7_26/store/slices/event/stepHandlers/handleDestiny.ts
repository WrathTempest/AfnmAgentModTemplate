import { RootState } from '../../..';
import { destiniesMap } from '../../../../data/destinies/destinies';
import { AddDestinyStep } from '../../../../types/event';
import { t } from '../../../../util/translation';

export const handleDestiny = (state: RootState, nextEvent: AddDestinyStep): boolean => {
  if (state.player.player.destiny.includes(nextEvent.destiny)) {
    return true;
  }

  // Upgradable tournament destinies share a single upgradable.key but have
  // distinct names per rank (e.g. "Diao Gian Chosen I"…"Diao Gian Chosen VI").
  // If the player already owns a strictly higher rank of the same upgrade
  // family, the lower-rank title is never applied (getDestinies drops it
  // when it sees the higher one). Without this guard, re-firing a stale
  // `kind: 'destiny'` step would still show a misleading "You gain the ..."
  // message and append the redundant entry to player.destiny. See issue #8402.
  const nextDestiny = destiniesMap[nextEvent.destiny];
  if (nextDestiny?.upgradable) {
    const ownedHigher = state.player.player.destiny.some((d) => {
      const existing = destiniesMap[d];
      return (
        existing?.upgradable?.key === nextDestiny.upgradable!.key &&
        existing.upgradable.rank > nextDestiny.upgradable!.rank
      );
    });
    if (ownedHigher) {
      return true;
    }
  }

  state.player.player = { ...state.player.player };
  state.player.player.destiny = [...state.player.player.destiny, nextEvent.destiny];
  state.gameEvent.textHistory.push({
    text: t('You gain the <gold>{destiny}</gold> Destiny.', {
      destiny: destiniesMap[nextEvent.destiny]?.name ?? nextEvent.destiny,
    }),
    sfx: 'Destiny',
    destiny: nextEvent.destiny,
  });

  state.gameEvent.analyticsToReport = [
    ...(state.gameEvent.analyticsToReport ?? []),
    { kind: 'analytics', type: 'progression', eventName: 'destiny-' + nextEvent.destiny },
  ];
  return false;
};
