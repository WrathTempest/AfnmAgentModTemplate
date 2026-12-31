import { RootState } from '../../..';
import { SetContentRealmOverrideStep } from '../../../../types';
import { realms, realmToName } from '../../../../types/realm';
import { t } from '../../../../util/translation';
import { forceRefreshAllBuildings } from '../../locationSlice';

export const handleSetContentRealmOverride = (
  state: RootState,
  nextEvent: SetContentRealmOverrideStep,
) => {
  const currentOverride = state.player.player.contentRealmOverride;
  const currentIndex = currentOverride ? realms.indexOf(currentOverride) : -1;
  const newIndex = realms.indexOf(nextEvent.realm);
  if (newIndex !== -1 && newIndex > currentIndex) {
    state.player.player = { ...state.player.player };
    state.player.player.contentRealmOverride = nextEvent.realm;

    state.gameEvent.textHistory.push({
      text: t(`Your reputation now grants access to <gold>${realmToName[nextEvent.realm]}</gold>-tier shops, auctions, and herb supplies.`),
      sfx: 'Reputation',
    });

    // Force-refresh every shop so the higher-realm stock is visible
    // immediately rather than waiting for the next monthly tick. The
    // breakthrough path already calls `forceUpdateBuildings` from the
    // cultivation screen, but a content-realm override granted by an event
    // (e.g. tournament realm qualification) goes through this step instead
    // (issue #8916).
    forceRefreshAllBuildings(state);
  }
};
