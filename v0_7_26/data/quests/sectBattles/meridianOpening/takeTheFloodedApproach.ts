import { innerMaleSectDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { fuyunBattleEnemy, shanwonuiBattleEnemy } from '../../../battles/sectBattleMonsters';
import { feitengLakeName } from '../../../locations/locationNames';

export const meridianOpeningTakeTheFloodedApproach: Quest = {
  name: 'Break the Beast Line (Meridian Opening)',
  displayName: 'Break the Shore Gathering (Meridian Opening)',
  description:
    'Retake the concentrated qi source at Feiteng Lake from the beasts that have driven off the sect expedition sent to secure it.',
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
        location: feitengLakeName,
      }),
      locations: [feitengLakeName],
      event: {
        location: feitengLakeName,
        steps: [
          {
            kind: 'text',
            text: "Steam twists into a tight column beyond Feiteng Lake's glass outcrops. The boiling water beneath it spins around a white core, bright enough to show through each breaking wave. You pass a retreating shore patrol, one cultivator carrying another's shattered shield. Above the vortex, a Fuyun lifts a sheet of glass from the bank and flings it towards their abandoned position.",
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            nameOverride: 'Shore Patrol Leader',
            text: '"We came for the source under that vortex. The first men across had laid down their weapons to cultivate when the beasts struck." The patrol leader takes the shattered shield from his companion and turns it towards you. A fist-sized hole runs through its centre. "We pulled them out, but we lost the shore. The beasts are feeding there now. We have to take it back before they grow any stronger."',
          },
          {
            kind: 'battle',
            encounter: 'meridianOpening:takeTheFloodedApproach',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'glassShore',
              location: feitengLakeName,
              capacity: 6,
              enemies: [
                { unit: shanwonuiBattleEnemy, position: { x: 14, y: 3 } },
                { unit: shanwonuiBattleEnemy, position: { x: 18, y: 7 } },
                { unit: fuyunBattleEnemy, position: { x: 23, y: 2 } },
                { unit: fuyunBattleEnemy, position: { x: 23, y: 8 } },
              ],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: 'The patrol comes forward to meet your squad among the glass outcrops. Beyond you, the vortex keeps turning, its white core visible through the boiling water. The patrol leader sends his people back to their abandoned position and stations two beside the outcrops facing the shore.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "You fall back past the patrol's abandoned position. Its leader gathers the survivors behind your squad and withdraws along the bank. Across the outcrops, white light continues to pulse beneath the rising steam.",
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
