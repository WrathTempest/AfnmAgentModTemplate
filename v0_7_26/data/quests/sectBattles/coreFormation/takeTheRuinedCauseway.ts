import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  shamenBattleEnemy,
  shasheBattleEnemy,
  stoneBeeBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { collapsedRuinsName } from '../../../locations/locationNames';

const causewayShamen = balanceBattleEnemy(shamenBattleEnemy, {
  difficulty: 'hard',
  profile: 'durable',
});
const causewayShashe = balanceBattleEnemy(shasheBattleEnemy, {
  difficulty: 'hard',
  profile: 'durable',
});
const causewayBee = balanceBattleEnemy(stoneBeeBattleEnemy, {
  difficulty: 'mediumEasy',
  profile: 'striker',
});

export const coreFormationTakeTheRuinedCauseway: Quest = {
  name: 'Break the Beast Line (Core Formation)',
  displayName: 'Take the Ruined Causeway (Core Formation)',
  description:
    "Retake the Collapsed Ruin's natural qi pool from the beasts that have driven off the camp's cultivators.",
  category: 'vaultMission',
  missionOffer: {
    realm: 'coreFormation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 1',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: collapsedRuinsName,
      }),
      locations: [collapsedRuinsName],
      event: {
        location: collapsedRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'The causeway to the Collapsed Ruin\'s qi pool is lined with broken weapons. A camp cultivator meets you behind the near parapet, where fresh gouges cut through the stone. Across the water, abandoned cultivation mats float against the steps. You duck beside a defender as a blow throws chips of stone over the parapet.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Camp Assault Captain',
            text: '"The beasts have been feeding here since they drove us out. The same ones that broke my first assault are still across the water." The captain makes room for your disciples behind the parapet. "The camp asked us to secure this pool for our cultivators. Every day we leave it to the beasts, they get stronger on the qi we came to claim."',
          },
          {
            kind: 'battle',
            encounter: 'coreFormation:takeTheRuinedCauseway',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'ruinedMasonry',
              location: collapsedRuinsName,
              capacity: 6,
              enemies: [
                { unit: causewayShamen, position: { x: 14, y: 3 } },
                { unit: causewayShamen, position: { x: 20, y: 7 } },
                { unit: causewayBee, position: { x: 23, y: 2 } },
                { unit: causewayBee, position: { x: 23, y: 8 } },
                { unit: causewayShashe, position: { x: 17, y: 5 } },
              ],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: "You reach the far bank as the camp's cultivators advance behind you. They spread out around the pool, checking the ruined shelters and driving their banners into the ground above both ends of the causeway. The captain sets a watch above the water while your disciples occupy the far approach.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You retreat behind the near parapet. The camp's force draws back with you, carrying those who fell on the causeway. Across the pool, the abandoned cultivation mats lie in the water beneath the ruined shelters.",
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
      item: { name: treasureSlips.coreFormation.name },
      amount: 1,
    },
    { kind: 'favour', amount: getNumericReward(1200, 'coreFormation', 'Late') },
  ],
};
