import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { shujingShatteringWave } from '../../../battleArts/monster/oscillator/shujingShatteringWave';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  shujingOscillatorBattleEnemy,
  yumaoBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { luYuShanWestUpperPassName } from '../../../locations/locationNames';
import {
  sectMonsterLeaderUtilities,
  sectMonsterLeaderFinishers,
} from '../../../battleArts/monster/sectMonsterLoadouts';

import type { BattleUnitDefinition } from '../../../../types/battle';

const baseMonster = shujingOscillatorBattleEnemy;
const leader: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseMonster, {
    difficulty: 'veryhard',
    profile: 'durable',
  }),
  name: baseMonster.name + ':leader',
  displayName: baseMonster.displayName ?? baseMonster.name,
  arts: {
    ...baseMonster.arts,
    special: shujingShatteringWave,
    utility: sectMonsterLeaderUtilities.oscillator,
    finisher: sectMonsterLeaderFinishers.oscillator,
  },
  scale: (baseMonster.scale ?? 1) * 1.7,
  collisionScale: (baseMonster.scale ?? 1) * 1.15,
};

export const pillarCreationSilenceTheOscillator: Quest = {
  name: 'The Largest Set of Tracks (Pillar Creation)',
  displayName: 'Silence the Oscillator (Pillar Creation)',
  description:
    "Destroy the Shujing Oscillator bombarding the station sheltering the western fork's defenders.",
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
        location: luYuShanWestUpperPassName,
      }),
      locations: [luYuShanWestUpperPassName],
      event: {
        location: luYuShanWestUpperPassName,
        steps: [
          {
            kind: 'text',
            text: 'A discharge strikes the ward station as you reach the western fork. Stone chips burst from its roof and rattle against the screen above the defenders. Through a crack over the doorway, daylight falls across the stair where people are carrying the wounded down. Across the road, the Shujing Oscillator gathers light for another blast.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Station Captain',
            text: '"That crack runs all the way across the roof now. We moved the wounded downstairs after the last blast." The captain meets you beneath the doorway, dust coating his hair. "There are people from both roads in here. I can send the fit ones out through the back, but they will be in the open as soon as they leave the station. We have to stop it firing."',
          },
          {
            kind: 'battle',
            encounter: 'pillarCreation:silenceTheOscillator',
            realm: 'pillarCreation',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 2 },
              arena: 'summitScree',
              location: luYuShanWestUpperPassName,
              capacity: 6,
              enemies: [
                { unit: leader, position: { x: 21, y: 5 } },
                { unit: yumaoBattleEnemy, position: { x: 15, y: 8 } },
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
                text: 'The Oscillator lies dark above the fork. The station defenders climb out from beneath the screen and join your squad on the bank, bringing their wounded with them. Below you, guards spread onto both roads as the people sheltered in the station come out into the yard.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You withdraw beneath the station's screen. The captain orders everyone away from the outer rooms as dust pours through the roof. Fighters brace the inner doors while the last wounded are carried into the stairwell.",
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
