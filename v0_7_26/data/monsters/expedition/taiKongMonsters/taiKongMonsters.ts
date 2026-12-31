import { EnemyEntity } from '../../../../types';
import { TileMonsters } from '../../../../types/expedition';
import { alpha, alphaPlus } from '../../../../util/alphaBuff';
import { twisted } from '../../../../util/twisted';
import { loneConqueror } from '../../../items/trophies/loneConqueror';
import { flickeringFlame } from './flickeringFlame';
import { lanternAmalgamation } from './lanternAmalgamation';
import { lanternButler } from './lanternButler';
import { lostWanderer } from './lostWanderer';
import { scorchedSconce } from './scorchedSconce';
import { torchBearerDeviant } from './torchBearerDeviant';
import { waxDemon } from './waxDemon';
import { waxWraith } from './waxWraith';
import { wickLord } from './wickLord';

export const taiKongMonstersList: EnemyEntity[] = [
  flickeringFlame,
  waxDemon,
  wickLord,
  waxWraith,
  torchBearerDeviant,
  lanternAmalgamation,
  scorchedSconce,
  lanternButler,
  lostWanderer,
];

const challengeEnemies = [
  twisted(torchBearerDeviant),
  twisted(lanternButler),
  twisted(lostWanderer),
];
for (let i = 0; i < challengeEnemies.length; i++) {
  // The Lone Conqueror trophy is only awarded to expeditions entered alone:
  // the description says "after having entered alone", so the drop is gated on
  // the player having no expedition team members.
  challengeEnemies[i].drops = [
    { item: loneConqueror, chance: 1, amount: 1, condition: 'expeditionAlone == 1' },
  ];
}

export const taiKongMonsters: TileMonsters = {
  combat: [flickeringFlame, waxDemon, wickLord, waxWraith],
  boss: [
    alphaPlus(waxWraith),
    alpha(torchBearerDeviant),
    alpha(lanternAmalgamation),
    alpha(scorchedSconce),
    alphaPlus(torchBearerDeviant),
    alphaPlus(lanternButler),
    alphaPlus(lostWanderer),
  ],
  challenge: challengeEnemies,
};
