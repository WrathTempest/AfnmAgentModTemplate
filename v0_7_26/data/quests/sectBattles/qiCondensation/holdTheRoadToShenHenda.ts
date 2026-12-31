import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  geziKiteBattleEnemy,
  hucaoBattleEnemy,
  maLingzhuBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { northernRoadName } from '../../../locations/locationNames';

const chargingMaLingzhu = balanceBattleEnemy(maLingzhuBattleEnemy, {
  difficulty: 'hard',
  profile: 'striker',
});
const pursuingHucao = balanceBattleEnemy(hucaoBattleEnemy, {
  difficulty: 'mediumhard',
  profile: 'striker',
});
const pursuingKite = balanceBattleEnemy(geziKiteBattleEnemy, {
  difficulty: 'medium',
  profile: 'striker',
});

export const qiCondensationHoldTheRoadToShenHenda: Quest = {
  name: 'Hold the Approach (Qi Condensation)',
  displayName: 'Hold the Road to Shen Henda (Qi Condensation)',
  description:
    'Intercept a beast wave on Northern Road before it reaches the settlements along the southern route.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'qiCondensation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 2',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: northernRoadName,
      }),
      locations: [northernRoadName],
      event: {
        location: northernRoadName,
        steps: [
          {
            kind: 'text',
            text: 'You reach Northern Road as the last riders from the northern watch come down it. Their captain reins in beside your squad and points past them. Across the rise, grass flattens beneath a broad line of charging beasts. More shapes appear behind it, stretching back towards the abandoned watch.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Road Watch Captain',
            text: '"They broke the northern watch. We have sent warnings down the road, but the settlements are still bringing people inside their walls. Our remaining guards are covering those gates." He turns his mount off the road to give your squad room. "Stop the wave here. There are more coming behind the first charge."',
          },
          {
            kind: 'battle',
            encounter: 'qiCondensation:holdTheRoadToShenHenda',
            realm: 'qiCondensation',
            realmMode: 'fixed',
            timeCostDays: 3,
            setup: {
              arena: 'roadsideDust',
              location: northernRoadName,
              capacity: 8,
              enemies: [
                { unit: chargingMaLingzhu, position: { x: 18, y: 2 } },
                { unit: chargingMaLingzhu, position: { x: 18, y: 5 } },
                { unit: chargingMaLingzhu, position: { x: 18, y: 8 } },
              ],
              waves: [
                {
                  delay: 8,
                  units: [
                    { unit: pursuingHucao, position: { x: 24, y: 3 } },
                    { unit: pursuingHucao, position: { x: 24, y: 7 } },
                    { unit: pursuingKite, position: { x: 25, y: 5 } },
                  ],
                },
                {
                  delay: 20,
                  units: [
                    { unit: chargingMaLingzhu, position: { x: 24, y: 2 } },
                    { unit: chargingMaLingzhu, position: { x: 24, y: 5 } },
                    { unit: chargingMaLingzhu, position: { x: 24, y: 8 } },
                  ],
                },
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
                text: 'The captain rides back through the fallen beasts to the rise. He signals to you from its crest, then sends a rider south. His remaining guards dismount beside your squad and form up to retake the northern watch.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You withdraw south with the captain's riders. At the first branching road, he sends two of them ahead towards the settlements. The remaining beasts cross the rise behind your squad and reach the ground you have left.",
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
