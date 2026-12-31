import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  houluBattleEnemy,
  quijianBattleEnemy,
  shanwonuiBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { gaoyuPlateauName } from '../../../locations/locationNames';

export const meridianOpeningRetakeThePlateauRedoubt: Quest = {
  name: 'Infestation Sweep (Meridian Opening)',
  displayName: 'Retake the Plateau Redoubt (Meridian Opening)',
  description:
    'Retake the occupied Gaoyu Plateau redoubt before beasts descend through its gate towards the settlements below.',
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
        location: gaoyuPlateauName,
      }),
      locations: [gaoyuPlateauName],
      event: {
        location: gaoyuPlateauName,
        steps: [
          {
            kind: 'text',
            text: "You reach the lower stair beneath Gaoyu Plateau's redoubt and find its surviving guards behind a barricade of split doors. Above them, fire pours through the redoubt's open gate from three points in the courtyard. Its keeper leads you to a slit overlooking the stair. Far below, the road winds between the roofs of the settlements at the foot of the cliff.",
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Redoubt Keeper',
            text: '"They burned through the upper gate in the night. We lost the courtyard when the Houlu spread out along the wall. This stair is all that stands between them and the houses." The keeper steps aside for your squad. "We have to take the redoubt back. My remaining guards will hold here while you go up."',
          },
          {
            kind: 'battle',
            encounter: 'meridianOpening:retakeThePlateauRedoubt',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'mountainPass',
              location: gaoyuPlateauName,
              capacity: 7,
              enemies: [
                { unit: houluBattleEnemy, position: { x: 16, y: 2 } },
                { unit: houluBattleEnemy, position: { x: 16, y: 5 } },
                { unit: houluBattleEnemy, position: { x: 16, y: 8 } },
                { unit: shanwonuiBattleEnemy, position: { x: 13, y: 5 } },
                { unit: quijianBattleEnemy, position: { x: 23, y: 3 } },
                { unit: quijianBattleEnemy, position: { x: 23, y: 7 } },
              ],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: 'The keeper follows your squad into the courtyard with the surviving guards. They climb to the wall and take their posts above the scorched gate. From the stair below, a guard calls up to them, and the keeper leans over the parapet to answer.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You fall back down the stair as fire follows your squad through the gate. The guards pull their barricade closed behind you. Above it, flames run along the redoubt's abandoned parapet while the keeper sends a runner down towards the settlements.",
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
