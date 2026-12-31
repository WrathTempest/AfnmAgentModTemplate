import type { Realm, RealmProgress } from '../types/realm';
import type { SectCalendarStamp, SectPopulationEvent } from '../types/sect';

export const createSectPlayerRealmAdvancementEvent = (
  playerName: string,
  fromRealm: Realm,
  toRealm: Realm,
  fromRealmProgress: RealmProgress,
  toRealmProgress: RealmProgress,
  at: SectCalendarStamp,
): SectPopulationEvent => ({
  id: `${at.year}-${at.month}-${at.day}-realmAdvanced-player-${fromRealm}${fromRealmProgress}-${toRealm}${toRealmProgress}`,
  kind: 'realmAdvanced',
  discipleId: 'player',
  discipleName: playerName,
  at,
  fromRealm,
  toRealm,
  fromRealmProgress,
  toRealmProgress,
});