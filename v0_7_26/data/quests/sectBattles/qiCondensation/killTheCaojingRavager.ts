import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { caojingRavagingFlurry } from '../../../battleArts/monster/caojing/caojingRavagingFlurry';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { caojingBattleEnemy, geziKiteBattleEnemy } from '../../../battles/sectBattleMonsters';
import { jingdiRoostName } from '../../../locations/locationNames';
import { sectMonsterLeaderFinishers } from '../../../battleArts/monster/sectMonsterLoadouts';

import type { BattleUnitDefinition } from '../../../../types/battle';

const baseMonster = caojingBattleEnemy;
const leader: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseMonster, {
    difficulty: 'veryhard++',
    profile: 'durable',
  }),
  name: baseMonster.name + ':leader',
  displayName: baseMonster.displayName ?? baseMonster.name,
  arts: {
    ...baseMonster.arts,
    special: caojingRavagingFlurry,
    finisher: sectMonsterLeaderFinishers.caojing,
  },
  scale: (baseMonster.scale ?? 1) * 1.7,
  collisionScale: (baseMonster.scale ?? 1) * 1.15,
};

const nestingKite = balanceBattleEnemy(geziKiteBattleEnemy, {
  difficulty: 'mediumhard',
  profile: 'striker',
});

export const qiCondensationKillTheCaojingRavager: Quest = {
  name: 'The Largest Set of Tracks (Qi Condensation)',
  displayName: 'Kill the Caojing Ravager (Qi Condensation)',
  description:
    'Kill the Caojing that has defeated the hunters sent to stop its raids on the settlements below Jingdi Roost.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'qiCondensation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 1',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: jingdiRoostName,
      }),
      locations: [jingdiRoostName],
      event: {
        location: jingdiRoostName,
        steps: [
          {
            kind: 'text',
            text: 'The hunters below Jingdi Roost have laid their wounded beneath a rock shelf. Their leader takes you past a shield buckled around a deep set of claw marks and up to the rim of the summit bowl. A Caojing stands among the old nests, its shoulders towering above the ledge where the hunters had fought. Wings spread on both sides as your squad reaches the rim.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Hunt Leader',
            text: '"We followed it up after the third raid. Some of my hunters have homes down there. We got close enough to wound it before the birds drove us off. Now half my people are under that shelf, and it will come down again tonight if we leave it."',
          },
          {
            kind: 'battle',
            encounter: 'qiCondensation:killTheCaojingRavager',
            realm: 'qiCondensation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'nestLedge',
              location: jingdiRoostName,
              capacity: 5,
              enemies: [
                { unit: leader, position: { x: 18, y: 5 } },
                { unit: nestingKite, position: { x: 22, y: 2 } },
                { unit: nestingKite, position: { x: 22, y: 8 } },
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
                text: 'The hunt leader comes into the bowl behind your squad and checks the fallen Caojing. He takes a broken spear from beneath its body, then raises it towards the hunters waiting on the rim. They begin climbing down from the shelf to meet you.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You withdraw to the rim as the hunt leader calls his surviving hunters back beneath the shelf. They form a line around their wounded while your squad comes down. Their leader takes his place beside the climb, facing back towards the bowl.',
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
