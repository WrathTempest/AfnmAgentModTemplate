import { PlayerEntity } from '../types/entity';
import { Realm, RealmProgress } from '../types/realm';
export declare const getRealmQi: (realm: Realm, realmProgress: RealmProgress) => number;
export declare const getBreakthroughQi: (realm: Realm, realmProgress: RealmProgress) => number;
export declare const getMaxQi: (realm: Realm, realmProgress: RealmProgress) => number;
export declare const attemptAddQi: (
  qi: number,
  player: PlayerEntity,
) => {
  added: number;
  lost: number;
};
