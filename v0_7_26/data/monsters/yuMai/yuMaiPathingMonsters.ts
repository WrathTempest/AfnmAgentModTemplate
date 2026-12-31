import {
  quarryCleaver,
  buriedDrake,
  altarSpectre,
  altarCleaver,
  altarBloomspawn,
} from './vaultGuardians';
import { EnemyEntity } from '../../../types/entity';
import { Realm } from '../../../types/realm';
import { bloomspawnV, bloomspawnVI } from './bloomspawn';
import { bloomstoneColossus } from './bloomstoneColossus';
import { jadewombMatron } from './jadewombMatron';
import { petalmawDrakeV, petalmawDrakeVI } from './petalmawDrake';
import { pollenDriftSpectreV, pollenDriftSpectreVI } from './pollenDriftSpectre';
import { veinrootCleaverV, veinrootCleaverVI } from './veinrootCleaver';

/**
 * Bestiary registry for the simple bloom-themed pathing monsters unique to the Yu Mai mine.
 */
export const yuMaiMonsters: EnemyEntity[] = [
  quarryCleaver,
  buriedDrake,
  altarSpectre,
  altarCleaver,
  altarBloomspawn,
  bloomspawnV,
  bloomspawnVI,
  petalmawDrakeV,
  petalmawDrakeVI,
  pollenDriftSpectreV,
  pollenDriftSpectreVI,
  veinrootCleaverV,
  veinrootCleaverVI,
  jadewombMatron,
  bloomstoneColossus,
];

export const yuMaiPathingMonsters: { [key in Realm]?: EnemyEntity[] } = {
  pillarCreation: [bloomspawnV, petalmawDrakeV, pollenDriftSpectreV, veinrootCleaverV],
  lifeFlourishing: [bloomspawnVI, petalmawDrakeVI, pollenDriftSpectreVI, veinrootCleaverVI],
};
