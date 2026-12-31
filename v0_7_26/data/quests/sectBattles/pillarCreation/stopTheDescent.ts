import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { baiXiongBattleEnemy } from '../../../battles/sectBattleMonsters';
import { easternLuYuShanPassName } from '../../../locations/locationNames';

export const pillarCreationStopTheDescent: Quest = {
  name: 'Beast Suppression (Pillar Creation)',
  displayName: 'Stop the Descent (Pillar Creation)',
  description:
    "Intercept two Bai Xiong that have broken the eastern pass's forward defenses before they reach the people sheltering in the lower station.",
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
        location: easternLuYuShanPassName,
      }),
      locations: [easternLuYuShanPassName],
      event: {
        location: easternLuYuShanPassName,
        steps: [
          {
            kind: 'text',
            text: "Ice covers the shattered ward post above the eastern pass. You find the defenders falling back down the trail, carrying a cultivator whose breastplate has been torn open. Below them, the lower station's yard is crowded with the people driven off the upper road. A Bai Xiong descends through the broken post, dragging its claws along the stone.",
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Pass Captain',
            text: '"The yard below is full. We brought those people off the upper road, and now we have to move them again." The captain turns towards you as a shout comes up from the station. "They will still be on the trail when the bears reach it. Help us take the ground here. Give the garrison somewhere safe to bring them through."',
          },
          {
            kind: 'battle',
            encounter: 'pillarCreation:stopTheDescent',
            realm: 'pillarCreation',
            realmMode: 'true',
            timeCostDays: 1,
            setup: {
              discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 1 },
              arena: 'redPass',
              location: easternLuYuShanPassName,
              capacity: 6,
              enemies: [{ unit: baiXiongBattleEnemy, position: { x: 18, y: 3 } }],
              waves: [
                { delay: 12, units: [{ unit: baiXiongBattleEnemy, position: { x: 23, y: 8 } }] },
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
                text: 'The pass defenders climb back to the broken post behind your squad. Below you, the station gates open and the people crowded in its yard begin leaving under escort. The captain keeps his fighters above the trail until the last group has reached the lower road.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You retreat down the trail with the defenders. The captain sends his runners ahead to hurry the station's evacuation, then takes position at the next bend while the wounded pass him.",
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
