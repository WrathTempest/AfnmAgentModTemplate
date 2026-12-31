import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  daluHuoxinBattleEnemy,
  tianshanJunwangBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { luYuShanEastUpperPassName } from '../../../locations/locationNames';

export const pillarCreationReopenTheMountainEscape: Quest = {
  name: 'The Last Switchback (Pillar Creation)',
  displayName: 'Reopen the Mountain Escape (Pillar Creation)',
  description:
    'Break the encirclement of the force sent to stop a Dalu Huoxin beneath the Eastern Lu Yushan Upper Pass.',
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
        location: luYuShanEastUpperPassName,
      }),
      locations: [luYuShanEastUpperPassName],
      event: {
        location: luYuShanEastUpperPassName,
        steps: [
          {
            kind: 'text',
            text: 'Your escort stops you below a bend in the upper trail. On the shelf above it, cultivators brace a barrier over their wounded as molten lashes strike up through a fissure. A flying sword lies twisted on the path between you and them. Stones tear free around the beast occupying the bend and strike the barrier from the other side.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Expedition Escort',
            text: '"I was below the bend when it came down. The others were still fighting the thing in the fissure." Your escort looks up as another red lash strikes the screen on the shelf. "They have been holding it there ever since. They have to keep facing it while their wounded lie behind them. I have been standing here listening to them call for relief."',
          },
          {
            kind: 'battle',
            encounter: 'pillarCreation:reopenTheMountainEscape',
            realm: 'pillarCreation',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 0 },
              arena: 'summitScree',
              location: luYuShanEastUpperPassName,
              capacity: 6,
              enemies: [{ unit: tianshanJunwangBattleEnemy, position: { x: 17, y: 5 } }],
              waves: [
                { delay: 18, units: [{ unit: daluHuoxinBattleEnemy, position: { x: 24, y: 5 } }] },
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
                text: 'The force on the shelf comes down behind your squad, carrying its wounded between the fighters. Your escort waits beside the fissure until their last pair has crossed, then follows them below the broken trail towards the watch.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Your squad withdraws below the bend. The escort signals the force above to keep its wounded against the cliff. Through the split trail, red light spreads over the underside of the shelf.',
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
