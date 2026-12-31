import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  baiXiongBattleEnemy,
  tianshanJunwangBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { westernLuYuShanPassName } from '../../../locations/locationNames';

export const pillarCreationSeizeTheEasternCrossing: Quest = {
  name: 'Break the Beast Line (Pillar Creation)',
  displayName: 'Seize the Western Crossing (Pillar Creation)',
  description:
    "Retake the western crossing from two Pillar Creation beasts that have split the pass's defensive force.",
  category: 'vaultMission',
  missionOffer: {
    realm: 'pillarCreation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 2',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: westernLuYuShanPassName,
      }),
      locations: [westernLuYuShanPassName],
      event: {
        location: westernLuYuShanPassName,
        steps: [
          {
            kind: 'text',
            text: 'You reach the fallen ward post as a banner rises from the upper station. The keeper beside you raises his own in answer. Across the road, men stand shoulder to shoulder on the steps around a pair of stretchers. A sheet of ice spreads down towards the crossing, and the banner disappears behind their ward.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'weary',
            nameOverride: 'Pass Keeper',
            text: '"They are asking for relief again. Half of them were due off watch yesterday." The keeper props his banner against the post so the men across the road can see it. "I sent the fresh watch over when the beasts struck. They are up there too. Open the crossing with your squad, and I can finally bring them down."',
          },
          {
            kind: 'battle',
            encounter: 'pillarCreation:seizeTheEasternCrossing',
            realm: 'pillarCreation',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 2 },
              arena: 'ashPass',
              location: westernLuYuShanPassName,
              capacity: 7,
              enemies: [
                { unit: baiXiongBattleEnemy, position: { x: 14, y: 5 } },
                { unit: tianshanJunwangBattleEnemy, position: { x: 23, y: 5 } },
              ],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: 'The defenders on the upper steps come down to meet your squad. They carry their wounded through the crossing while fresh fighters take their places at the station. The captain walks the road between the two posts, calling each group back to its watch.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Your squad falls back behind the lower post with the defenders. Across the crossing, the upper station's fighters retreat up the steps around their wounded. The captain raises his banner to them, then plants it beside the lower post.",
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
      item: { name: treasureSlips.pillarCreation.name },
      amount: 1,
    },
    {
      kind: 'favour',
      amount: getNumericReward(1200, 'pillarCreation', 'Late'),
    },
  ],
};
