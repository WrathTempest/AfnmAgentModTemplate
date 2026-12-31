import { useContext, useEffect } from 'react';
import { ReactReduxContext } from 'react-redux';

import type { RootState } from '../../store';
import { realmToTier } from '../../types/realm';
import { steamService } from '../../util/steamAPI';

export const useDiscordPresence = (message: string) => {
  const reduxContext = useContext(ReactReduxContext);

  useEffect(() => {
    let prefix = '';
    if (reduxContext) {
      const realm = (reduxContext.store.getState() as RootState).player?.player?.realm;
      if (realm) {
        prefix = `(${realmToTier[realm]}) `;
      }
    }
    const text = `${prefix}${message}`;
    window.app?.setDiscordActivity(text);
    // Push the same status text to Steam so friends see the current realm
    // tier and screen regardless of which platform they view us on.
    void steamService.setRichPresence(text);
  }, [message, reduxContext]);
};
