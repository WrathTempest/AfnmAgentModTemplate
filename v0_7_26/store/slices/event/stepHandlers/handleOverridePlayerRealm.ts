import { RootState } from '../../..';
import { OverridePlayerRealmStep, realmToName } from '../../../../types';
import { realms } from '../../../../types/realm';
import { t } from '../../../../util/translation';
import { forceRefreshAllBuildings } from '../../locationSlice';

export const handleOverridePlayerRealm = (state: RootState, nextEvent: OverridePlayerRealmStep) => {
  state.player.player = { ...state.player.player };
  const previousRealm = state.player.player.realmOverride ?? state.player.player.realm;
  state.player.player.realmOverride = nextEvent.realm;

  state.gameEvent.textHistory.push({
    text: t(`You are now considered a <gold>${realmToName[nextEvent.realm]}</gold> cultivator.`),
    sfx: 'Destiny',
  });

  // Force-refresh every shop so higher-realm stock is available immediately
  // instead of waiting for the market's refresh countdown to expire (issue
  // #8916). The actual breakthrough path goes through `forceUpdateBuildings`,
  // but realm overrides granted by events need the same treatment here.
  const realmRose = realms.indexOf(nextEvent.realm) > realms.indexOf(previousRealm);
  if (realmRose) {
    forceRefreshAllBuildings(state);
  }
};
