import React, { PropsWithChildren, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { steamService } from '../../util/steamAPI';
import { Realm, realms } from '../../types';
import { trophies } from '../../data/items/trophies/trophies';
import { isDemoMode } from '../../util/demoMode';

export const SteamAchievementUnlocker: React.FC<PropsWithChildren> = ({ children }) => {
  const player = useSelector((state: RootState) => state.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  useEffect(() => {
    if (isDemoMode) return;
    const allItems = [...inventory.items, ...(inventory.storage ?? [])];
    const nameSet = new Set(allItems.map((i) => i.name));
    trophies.forEach((e) => {
      if (nameSet.has(e.name)) {
        steamService.unlockAchievement(e.achievementID);
      }
    });
  }, [inventory.items, inventory.storage]);

  useEffect(() => {
    if (isDemoMode) return;
    if (player.player?.realm) {
      const realmAchievements: Record<Realm, string> = {
        bodyForging: 'ACH_REALM_1',
        meridianOpening: 'ACH_REALM_2',
        qiCondensation: 'ACH_REALM_3',
        coreFormation: 'ACH_REALM_4',
        pillarCreation: 'ACH_REALM_5',
        lifeFlourishing: 'ACH_REALM_6',
        worldShaping: 'ACH_REALM_7',
        innerGenesis: 'ACH_REALM_8',
        soulAscension: 'ACH_REALM_9',
        mundane: '',
      };

      const currentRealmIndex = realms.indexOf(player.player.realm);
      if (currentRealmIndex !== -1) {
        for (let i = 0; i <= currentRealmIndex; i++) {
          const id = realmAchievements[realms[i]];
          if (id) {
            steamService.unlockAchievement(id);
          }
        }
      }
    }
  }, [player.player?.realm]);

  return children;
};
