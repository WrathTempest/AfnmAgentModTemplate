import type { Translatable } from './translatable';
import type { EnemyEntity } from './entity';
import type { Realm, RealmProgress } from './realm';

export interface PuppetType {
  id: string;
  name: string;
  description: Translatable;
  image: string;
  baseMultiplier: number;
  multiplierGrowth: number;
  isBeast?: boolean;
  baseRealm?: Realm;
  baseRealmProgress?: RealmProgress;
  createPuppet: (tier: number, realm: Realm, realmProgress: RealmProgress) => EnemyEntity;
}
