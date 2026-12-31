import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { fuyunMeteorBarrage } from '../../../battleArts/monster/fuyun/fuyunMeteorBarrage';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  fuyunBattleEnemy,
  quijianBattleEnemy,
  shanwonuiBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { starDrapedPeakName } from '../../../locations/locationNames';
import { sectMonsterLeaderFinishers } from '../../../battleArts/monster/sectMonsterLoadouts';

import type { BattleUnitDefinition } from '../../../../types/battle';

const baseMonster = fuyunBattleEnemy;
const leader: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseMonster, {
    difficulty: 'veryhard',
    profile: 'durable',
  }),
  name: baseMonster.name + ':leader',
  displayName: baseMonster.displayName ?? baseMonster.name,
  arts: {
    ...baseMonster.arts,
    special: fuyunMeteorBarrage,
    finisher: sectMonsterLeaderFinishers.fuyun,
  },
  scale: (baseMonster.scale ?? 1) * 1.7,
  collisionScale: (baseMonster.scale ?? 1) * 1.15,
};

export const meridianOpeningBringDownTheFuyun: Quest = {
  name: 'The Largest Set of Tracks (Meridian Opening)',
  displayName: 'Bring Down the Fuyun (Meridian Opening)',
  description:
    "Kill the Fuyun held inside Star Draped Peak's collector before its keepers lose containment.",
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
        location: starDrapedPeakName,
      }),
      locations: [starDrapedPeakName],
      event: {
        location: starDrapedPeakName,
        steps: [
          {
            kind: 'text',
            text: "Six cultivators kneel around the collector on Star Draped Peak, their palms pressed to the channels carved into its rim. A huge Fuyun hangs above the central well, dragging stones from the ground and hurling them against the screen overhead. Each impact sends light flaring beneath the keepers' hands. The nearest keeper calls you towards a gap between two standing slabs.",
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Collector Keeper',
            text: '"We caught it when it came for the collector. There are other beasts inside with it, and they have driven back everyone we sent through. All six of us are needed to hold the screen." Stone chips scatter over his sleeves. "Your squad has to kill it. If one of us gives out, the screen comes down."',
          },
          {
            kind: 'battle',
            encounter: 'meridianOpening:bringDownTheFuyun',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'starstone',
              location: starDrapedPeakName,
              capacity: 7,
              enemies: [
                { unit: leader, position: { x: 22, y: 5 } },
                { unit: quijianBattleEnemy, position: { x: 24, y: 2 } },
                { unit: quijianBattleEnemy, position: { x: 24, y: 8 } },
                { unit: shanwonuiBattleEnemy, position: { x: 16, y: 5 } },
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
                text: 'Broken stones fill the well. Around the rim, the keepers lift their hands one at a time and the screen fades. The nearest man gets to his feet with help from a companion. You bring your squad out past the scorched channels as the others close the collector.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You draw your squad back through the gap. The nearest keeper presses both hands into his channel, forcing the screen closed behind you. Across the well, another keeper has slumped onto his elbows with his palms still against the stone.',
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
