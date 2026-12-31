import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  feathzuiBattleEnemy,
  houluBattleEnemy,
  shanwonuiBattleEnemy,
  xuanBianBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { fallingStarObservatoryName } from '../../../locations/locationNames';

export const meridianOpeningRelieveThePlateauGarrison: Quest = {
  name: 'Beast Suppression (Meridian Opening)',
  displayName: 'Defend the Observatory Gate (Meridian Opening)',
  description:
    'Break the beast assault on Falling Star Observatory while its cultivators hold the shelters over its residents.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'meridianOpening',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 1',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: fallingStarObservatoryName,
      }),
      locations: [fallingStarObservatoryName],
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'text',
            text: 'The outer doors of Falling Star Observatory shake as you reach them. A guard pulls you through the side entrance, past cultivators feeding qi into the shelter formation. Families crowd the hall behind them. Through an open shutter, you can see beasts forcing their way up the approach while fire spreads along the slope below.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'weary',
            nameOverride: 'Observatory Guard',
            text: '"The wave reached us before dawn. Everyone is inside, but our cultivators have to keep the shelters up. If they go out to fight, the people in that hall are exposed." He opens the shutter farther for you. "A Houlu is coming up behind the first group. Take your squad out and break the assault before it burns through the doors."',
          },
          {
            kind: 'battle',
            encounter: 'meridianOpening:relieveThePlateauGarrison',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 1,
            setup: {
              arena: 'observatoryFloor',
              location: fallingStarObservatoryName,
              capacity: 6,
              enemies: [
                { unit: shanwonuiBattleEnemy, position: { x: 15, y: 3 } },
                { unit: shanwonuiBattleEnemy, position: { x: 15, y: 7 } },
                { unit: feathzuiBattleEnemy, position: { x: 21, y: 2 } },
                { unit: feathzuiBattleEnemy, position: { x: 21, y: 8 } },
                { unit: xuanBianBattleEnemy, position: { x: 23, y: 5 } },
              ],
              waves: [
                { delay: 14, units: [{ unit: houluBattleEnemy, position: { x: 22, y: 5 } }] },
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
                text: "The guard opens the doors to your returning squad. Behind him, the cultivators ease their hands away from the formation as its light steadies. People begin coming out of the hall, and a watcher climbs the stair to reopen the Observatory's upper shutters.",
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat through the side entrance as the guard bars it behind your last disciple. Fire flashes through the shutter before he forces it closed. The families draw back from the outer wall while the cultivators keep feeding the shelter formation.',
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
      item: { name: treasureSlips.meridianOpening.name },
      amount: 1,
    },
    {
      kind: 'favour',
      amount: getNumericReward(1200, 'meridianOpening', 'Late'),
    },
  ],
};
