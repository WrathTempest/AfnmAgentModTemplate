import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  lingfengBattleEnemy,
  shamenBattleEnemy,
  shasheBattleEnemy,
  stoneBeeBattleEnemy,
  zhiyanBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { beastFilledRuinsName } from '../../../locations/locationNames';

export const coreFormationRescueTheEncircledExpedition: Quest = {
  name: 'The Broken Convoy (Core Formation)',
  displayName: 'Rescue the Encircled Expedition (Core Formation)',
  description:
    'Relieve the culling expedition encircled at a rare qi source in the Beast-Filled Ruin before its retreat is cut off.',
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
        location: beastFilledRuinsName,
      }),
      locations: [beastFilledRuinsName],
      event: {
        location: beastFilledRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'Fighting echoes through the Beast-Filled Ruin as your guide brings you beneath the outer arch. Across the courtyard, camp cultivators are holding a broken doorway against beasts pressing in from the sand. The same carved pillar appears on both sides of them. One defender strikes at a doorway that vanishes beneath his blade.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Culling Captain',
            text: '"The real doorway is beside the split pillar." The captain points you towards it. Across the courtyard, the same crack runs down a second pillar. He lowers his arm. "That was where I left them. I have tried to reach them twice since. Each time I cross, I end up back under this arch. I can hear my men calling from inside, but I cannot get to them."',
          },
          {
            kind: 'battle',
            encounter: 'coreFormation:rescueTheEncircledExpedition',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'ruinedMasonry',
              location: beastFilledRuinsName,
              capacity: 7,
              enemies: [
                { unit: shamenBattleEnemy, position: { x: 16, y: 2 } },
                { unit: shasheBattleEnemy, position: { x: 17, y: 4 } },
                { unit: zhiyanBattleEnemy, position: { x: 23, y: 8 } },
                { unit: lingfengBattleEnemy, position: { x: 20, y: 7 } },
                { unit: lingfengBattleEnemy, position: { x: 24, y: 9 } },
              ],
              waves: [
                {
                  delay: 9,
                  units: [
                    { unit: stoneBeeBattleEnemy, position: { x: 5, y: 2 } },
                    { unit: stoneBeeBattleEnemy, position: { x: 5, y: 8 } },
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
                text: 'With the false pillars gone, you can see the defenders crowded into a narrow passage. Your disciples hold the courtyard while the two halves of the expedition rejoin. The captain brings the wounded out first, then sets his remaining fighters along the entrance to keep the cleared approach.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You fall back through the arch as the expedition's outer fighters close around your squad. Across the courtyard, their companions remain behind the broken doorway. The captain climbs onto a fallen block and signals them to hold their cover.",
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
