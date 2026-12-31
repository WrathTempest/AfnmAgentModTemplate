import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  awakenedBoulderBattleEnemy,
  caojingBattleEnemy,
  geziKiteBattleEnemy,
  hucaoBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { jingdiRiseName } from '../../../locations/locationNames';

export const qiCondensationBreakTheFoothillTrap: Quest = {
  name: 'The Return Path (Qi Condensation)',
  displayName: 'Break the Jingdi Trap (Qi Condensation)',
  description:
    'Relieve the hunting detachment surrounded on Jingdi Rise before the beasts close its remaining escape.',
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
        location: jingdiRiseName,
      }),
      locations: [jingdiRiseName],
      event: {
        location: jingdiRiseName,
        steps: [
          {
            kind: 'text',
            text: 'Your guide takes you up Jingdi Rise to a bend littered with broken weapons. Above it, a hunting detachment is holding the mouth of a cleft with crossed spears and a flickering barrier. A beast strikes the screen as you come into view, driving the nearest hunter to one knee. Behind your squad, loose stones begin falling down the gully.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Hunting Detachment Scout',
            text: '"We followed the raiders up here. The front rank was fighting when Caojing came up the gully behind us. We had to cut our way into that cleft." He looks back down the climb. "They will come up behind you as well. Keep a rear guard while you break through to my people."',
          },
          {
            kind: 'battle',
            encounter: 'qiCondensation:breakTheFoothillTrap',
            realm: 'qiCondensation',
            realmMode: 'fixed',
            timeCostDays: 3,
            setup: {
              arena: 'nestLedge',
              location: jingdiRiseName,
              capacity: 6,
              enemies: [
                { unit: awakenedBoulderBattleEnemy, position: { x: 15, y: 5 } },
                { unit: hucaoBattleEnemy, position: { x: 20, y: 3 } },
                { unit: geziKiteBattleEnemy, position: { x: 22, y: 7 } },
              ],
              waves: [
                {
                  delay: 10,
                  units: [
                    { unit: caojingBattleEnemy, position: { x: 4, y: 2 } },
                    { unit: caojingBattleEnemy, position: { x: 4, y: 5 } },
                    { unit: caojingBattleEnemy, position: { x: 4, y: 8 } },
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
                text: 'The hunters lower their barrier as you reach the cleft. Two carry out the man who had been holding its centre, his hands wrapped in strips torn from a robe. Your guide brings them down through the broken encirclement while your squad holds the bend.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Your squad withdraws from the bend as another impact lights the barrier across the cleft. The guide stops below it, calling up to the hunters. One raises a spear in answer while the others brace around the mouth.',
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
