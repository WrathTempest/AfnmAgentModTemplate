import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { innerMaleSectDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  awakenedBoulderBattleEnemy,
  hucaoBattleEnemy,
  keshuBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { mountainviewPassName } from '../../../locations/locationNames';

const roadblockBoulder = balanceBattleEnemy(awakenedBoulderBattleEnemy, {
  difficulty: 'hard',
  profile: 'durable',
});
const shelteringKeshu = balanceBattleEnemy(keshuBattleEnemy, {
  difficulty: 'veryhard',
  profile: 'durable',
});
const flankingHucao = balanceBattleEnemy(hucaoBattleEnemy, {
  difficulty: 'medium',
  profile: 'striker',
});

export const qiCondensationBreakTheKeshuGuard: Quest = {
  name: 'The Breeding Ground (Qi Condensation)',
  displayName: 'Break the Keshu Guard (Qi Condensation)',
  description:
    "Break the Keshu-supported force that has driven the sect's defenders out of Mountainview Pass.",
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
        location: mountainviewPassName,
      }),
      locations: [mountainviewPassName],
      event: {
        location: mountainviewPassName,
        steps: [
          {
            kind: 'text',
            text: 'You reach Mountainview Pass through a line of disciples waiting below the steps. The guards have barred the way with a fallen post. Beyond it, the watch positions stand empty on either side of the road between Sixth and Seventh Mountains. Light spreads over the boulders blocking the stair, thickening around the marks left by the guards\' blades.',
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            pose: 'weary',
            nameOverride: 'Pass Guard',
            text: '"We lost the upper watch before we could send a warning through. There are disciples on the other side who still think this road is safe." The guard lifts the fallen post for your squad. "We tried twice to force it open. Both times we came back with fewer men. My runners are trying to reach the other paths, but we need to get a force through here before someone walks into the beasts from above."',
          },
          {
            kind: 'battle',
            encounter: 'qiCondensation:breakTheKeshuGuard',
            realm: 'qiCondensation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'highlandSlate',
              location: mountainviewPassName,
              capacity: 6,
              enemies: [
                { unit: roadblockBoulder, position: { x: 14, y: 3 } },
                { unit: roadblockBoulder, position: { x: 14, y: 7 } },
                { unit: shelteringKeshu, position: { x: 23, y: 5 } },
                { unit: flankingHucao, position: { x: 19, y: 2 } },
                { unit: flankingHucao, position: { x: 19, y: 8 } },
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
                text: 'The defenders climb the steps behind your squad. With the Keshu dead, the fallen stones remain dark under their blades. They spread out to reclaim the guard positions on both slopes, and a runner starts through the pass towards the next mountain.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You fall back below the central steps with the defenders. The guard draws his people across the lower approach, leaving the abandoned positions above you. Two of them help a wounded companion down from the steps before taking their places in the line.',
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
