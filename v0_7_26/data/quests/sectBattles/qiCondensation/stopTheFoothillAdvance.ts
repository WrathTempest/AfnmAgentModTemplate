import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  awakenedBoulderBattleEnemy,
  hucaoBattleEnemy,
  maLingzhuBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { shanluFoothillsName } from '../../../locations/locationNames';

const advancingBoulder = balanceBattleEnemy(awakenedBoulderBattleEnemy, {
  difficulty: 'hard',
  profile: 'durable',
});
const flankingMaLingzhu = balanceBattleEnemy(maLingzhuBattleEnemy, {
  difficulty: 'hard',
  profile: 'striker',
});
const followingHucao = balanceBattleEnemy(hucaoBattleEnemy, {
  difficulty: 'medium',
  profile: 'striker',
});

export const qiCondensationStopTheFoothillAdvance: Quest = {
  name: 'Beast Suppression (Qi Condensation)',
  displayName: 'Stop the Foothill Advance (Qi Condensation)',
  description:
    "Protect Shanlu Foothills' farmers from the beasts driving them out of their fields.",
  category: 'vaultMission',
  missionOffer: {
    realm: 'qiCondensation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 1',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: shanluFoothillsName,
      }),
      locations: [shanluFoothillsName],
      event: {
        location: shanluFoothillsName,
        steps: [
          {
            kind: 'text',
            text: 'Farmers scramble uphill from the fields, leaving a broken plough and shattered cart in the ruts. You follow the road to an irrigation bank, where the surviving defenders have formed a line against beasts charging through the crops.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Field Defence Captain',
            text: '"The beasts smashed the ploughs and drove everyone out of the lower fields. We got the farmers behind the irrigation bank, but the beasts are pushing through the furrows on both sides. Your squad has to stop them here before they reach the road."',
          },
          {
            kind: 'battle',
            encounter: 'qiCondensation:stopTheFoothillAdvance',
            realm: 'qiCondensation',
            realmMode: 'fixed',
            timeCostDays: 1,
            setup: {
              arena: 'dryScrub',
              location: shanluFoothillsName,
              capacity: 7,
              enemies: [
                { unit: advancingBoulder, position: { x: 15, y: 3 } },
                { unit: advancingBoulder, position: { x: 15, y: 7 } },
                { unit: flankingMaLingzhu, position: { x: 19, y: 2 } },
                { unit: flankingMaLingzhu, position: { x: 19, y: 8 } },
                { unit: followingHucao, position: { x: 22, y: 4 } },
                { unit: followingHucao, position: { x: 22, y: 6 } },
              ],

              rewards: {
                victory: {
                  items: [],
                },
              },
            },
            victory: [
              {
                kind: 'text',
                text: 'The captain leads the defenders back through the furrows. Farmers emerge from behind the irrigation bank and gather tools from the trampled rows. The captain grips your forearm, then turns to clear a path around the shattered cart.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You fall back from the road as the defenders cover your squad. Farmers huddle behind the irrigation bank while the beasts trample the lower fields and scatter broken tools. The captain braces beside a split plough as the beasts press closer.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    { kind: 'missionHall', hint: 'Submit your report at the Mission Hall.' },
  ],
  rewards: [
    {
      kind: 'item',
      item: { name: treasureSlips.qiCondensation.name },
      amount: 1,
    },
    {
      kind: 'favour',
      amount: getNumericReward(1200, 'qiCondensation', 'Late'),
    },
  ],
};
