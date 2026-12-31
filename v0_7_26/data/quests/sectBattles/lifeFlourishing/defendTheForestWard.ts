import { jadeSerpentInnerDisciple } from '../../../characters/jadeSerpent/jadeSerpentInnerDisciple';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { huankaiBattleEnemy, shunyiBattleEnemy } from '../../../battles/sectBattleMonsters';
import { jadeTrunkWoodsName } from '../../../locations/locationNames';

export const lifeFlourishingDefendTheForestWard: Quest = {
  name: 'Beast Suppression (Life Flourishing)',
  displayName: 'Defend the Jade Trunk Ward (Life Flourishing)',
  description:
    'Stop two beasts overrunning the Jade Serpent defensive boundary in Jade Trunk Woods.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'lifeFlourishing',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 2',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', { location: jadeTrunkWoodsName }),
      locations: [jadeTrunkWoodsName],
      event: {
        location: jadeTrunkWoodsName,
        steps: [
          {
            kind: 'text',
            text: "A Shunyi drives its shoulder through a ward post as you arrive in Jade Trunk Woods. The screen between the outer posts tears apart. Behind the next line, Jade Serpent cultivators are pulling their injured out of the bear's path while others feed qi into the remaining channels. Your squad reaches them as splintered crystal strikes the ground around you.",
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDisciple.name,
            nameOverride: 'Ward Keeper',
            text: '"Our patrols are coming back along the lit track. Some have been in the trees for days. They need the ward before they can go any farther." The keeper turns to you, one palm pressed against the channel. "I can hold the inner posts. I need your people on the ground we have lost, so the next patrol has somewhere to come in."',
          },
          {
            kind: 'text',
            text: 'Beyond the broken posts, antlers force a path through the crystalline branches towards the defenders.',
          },
          {
            kind: 'battle',
            encounter: 'lifeFlourishing:defendTheForestWard',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 1,
            setup: {
              discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
              arena: 'jadeLeafFloor',
              location: jadeTrunkWoodsName,
              capacity: 5,
              enemies: [{ unit: shunyiBattleEnemy, position: { x: 18, y: 5 } }],
              waves: [
                { delay: 20, units: [{ unit: huankaiBattleEnemy, position: { x: 24, y: 5 } }] },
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
                text: 'The Jade Serpent force comes forward behind your squad. Fighters occupy the broken outer posts while the wounded are taken down the lit track. A withdrawing patrol emerges from the trees and passes between your disciples on its way towards the watch.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The keeper sends his assistants down the lit track as your squad retreats. From the last standing post he shouts towards the patrol signals moving through the trees.',
              },
              {
                kind: 'speech',
                character: jadeSerpentInnerDisciple.name,
                pose: 'shouting',
                nameOverride: 'Ward Keeper',
                text: '"Fall back to the inner line! Bring everyone in!"',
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
      item: { name: treasureSlips.lifeFlourishing.name },
      amount: 1,
    },
    {
      kind: 'favour',
      amount: getNumericReward(1200, 'lifeFlourishing', 'Late'),
    },
  ],
};
