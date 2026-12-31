import { Realm, RealmProgress } from '../types/realm';
export declare const getScaledStat: (
  realm: Realm,
  progress: RealmProgress,
  statMultiplier: number,
) => number;
export declare const getExpectedDefenseForRealm: (realm: Realm) => number;
export declare const getClothingDefense: (realm: Realm, scale: number) => number;
export declare const getExpectedHealth: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedPower: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedDefense: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedBarrier: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedToxicity: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedPool: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedIntensity: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedControl: (realm: Realm, progress: RealmProgress) => number;
export declare const getExpectedArtefactPower: (realm: Realm, progress: RealmProgress) => number;
