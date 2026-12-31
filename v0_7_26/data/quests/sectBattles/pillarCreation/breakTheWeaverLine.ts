import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { linghuangWeaverBattleEnemy, yumaoBattleEnemy } from '../../../battles/sectBattleMonsters';
import { lowerYanshiYunIslandName } from '../../../locations/locationNames';

export const pillarCreationBreakTheWeaverLine: Quest = {
  name: 'The Breeding Ground (Pillar Creation)',
  displayName: 'Cut the Island Weave (Pillar Creation)',
  description:
    'Retake the culling camp on Lower Yanshi Yun Island from a Yumao sustained by a Linghuang Weaver.',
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
        location: lowerYanshiYunIslandName,
      }),
      locations: [lowerYanshiYunIslandName],
      event: {
        location: lowerYanshiYunIslandName,
        steps: [
          {
            kind: 'text',
            text: 'When you reach the culling camp on Lower Yanshi Yun Island, the cookfires are burning beneath overturned pots. Cultivators drag their wounded through the gateway as a feather punches into the stone beside you. Inside the camp, a Yumao forces its way through the shelters. Blood from a gash along its flank runs over the canvas, but the wound closes before it reaches the next tent.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Culling Captain',
            text: '"I opened its flank from hip to shoulder. You saw it close." The captain holds out his spear. Feathers are buried along the shaft, deep enough to split it. "The Weaver has kept it alive through everything we could do. Our other parties are due back at this gate. They will walk in amongst the beasts if we leave the camp to them."',
          },
          {
            kind: 'battle',
            encounter: 'pillarCreation:breakTheWeaverLine',
            realm: 'pillarCreation',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 1 },
              arena: 'floatingRuins',
              location: lowerYanshiYunIslandName,
              capacity: 7,
              enemies: [
                { unit: linghuangWeaverBattleEnemy, position: { x: 18, y: 5 } },
                { unit: yumaoBattleEnemy, position: { x: 16, y: 5 } },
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
                text: 'The culling force follows your squad through the gateway and carries its wounded into the surviving shelters. The captain climbs onto the outer wall and raises a signal for the parties returning across the island. Your disciples spread through the camp to check the ruins around it.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You pull your squad back through the gateway. The captain sends the bearers into the ruins with his wounded, then raises a red signal towards the returning parties' lights. You withdraw beside him, leaving the shelters behind.",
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
