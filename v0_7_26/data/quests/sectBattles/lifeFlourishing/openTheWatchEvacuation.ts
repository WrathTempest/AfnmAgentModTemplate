import { jadeSerpentInnerDisciple } from '../../../characters/jadeSerpent/jadeSerpentInnerDisciple';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { huankaiBattleEnemy, luyinBattleEnemy } from '../../../battles/sectBattleMonsters';
import { theBreachName } from '../../../locations/locationNames';

export const lifeFlourishingOpenTheWatchEvacuation: Quest = {
  name: 'The Last Switchback (Life Flourishing)',
  displayName: 'Clear the Chasm Ledge (Life Flourishing)',
  description:
    "Counterattack at the Breach before two beasts cut off the Jade Serpent force holding the chasm's rim.",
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
      hint: tr('Lead your squad to {location}.', { location: theBreachName }),
      locations: [theBreachName],
      event: {
        location: theBreachName,
        steps: [
          {
            kind: 'text',
            text: 'Your escort brings you to a turn above the Breach, where antlers block the way back to the woods. Beyond them, the Jade Serpent defenders are crowded onto a shelf around their wounded. Flashes of qi strike down over the rim as they fight the beasts climbing out of the chasm. Farther along the cliff, claws hook over the edge.',
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDisciple.name,
            nameOverride: 'Jade Serpent Captain',
            text: '"We hold that ledge to keep the beasts out of Bone Canopy. Our rear guard broke while we were fighting down the cliff." The captain points you towards the crowded shelf. "They have held since we sent for you. The wounded are right behind them, and the way back to the woods is under those antlers."',
          },
          {
            kind: 'text',
            text: 'Wind sweeps across the turn, catching the loose end of a bloodied stretcher binding. A defender on the shelf pins it beneath his boot and turns back towards the chasm.',
          },
          {
            kind: 'battle',
            encounter: 'lifeFlourishing:openTheWatchEvacuation',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
              arena: 'sinkholeRock',
              location: theBreachName,
              capacity: 4,
              enemies: [{ unit: huankaiBattleEnemy, position: { x: 16, y: 5 } }],
              waves: [
                { delay: 22, units: [{ unit: luyinBattleEnemy, position: { x: 24, y: 5 } }] },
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
                text: 'The defenders come through the cleared turn with their wounded. Your disciples take the ledge while the escort gathers his surviving fighters on the wider track. They carry the stretchers towards Bone Canopy beneath the guard of both squads.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You fall back from the turn. Beyond it, the defenders gather their wounded beneath the overhang and face out along the ledge. Your escort raises a signal to them from the wider track, then calls your surviving disciples into cover.',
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
