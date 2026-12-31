import { innerMaleSectDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  feathzuiBattleEnemy,
  shanwonuiBattleEnemy,
  xuanBianBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { theAscentName } from '../../../locations/locationNames';

export const meridianOpeningOpenTheAscentEscape: Quest = {
  name: 'The Last Switchback (Meridian Opening)',
  displayName: 'Open the Ascent Escape (Meridian Opening)',
  description: 'Break the encirclement of a sect detachment overwhelmed while clearing the Ascent.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'meridianOpening',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 2',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: theAscentName,
      }),
      locations: [theAscentName],
      event: {
        location: theAscentName,
        steps: [
          {
            kind: 'text',
            text: 'A torn sect pennant hangs from a waystone on the Ascent. Farther up, cultivators shelter beneath an overhang, answering the sweep of wings with flashes of qi. Their descent is blocked by beasts spread across the next turn. Your guide ducks beside you as a blast strikes the waystone and knocks one of its iron tether pegs loose.',
          },
          {
            kind: 'speech',
            character: innerMaleSectDiscipleActor,
            nameOverride: 'Detachment Scout',
            text: '"We were sent to clear the upper waystones. They came down on us from the nests, then another flight took the path below. I got through while the others drew them uphill." He points towards the overhang. "We need to break that line before they are driven out of cover. Watch the cliff behind us. The second flight is still below."',
          },
          {
            kind: 'battle',
            encounter: 'meridianOpening:openTheAscentEscape',
            realm: 'meridianOpening',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'highlandSlate',
              location: theAscentName,
              capacity: 6,
              enemies: [
                { unit: shanwonuiBattleEnemy, position: { x: 14, y: 4 } },
                { unit: shanwonuiBattleEnemy, position: { x: 14, y: 6 } },
                { unit: xuanBianBattleEnemy, position: { x: 21, y: 2 } },
                { unit: feathzuiBattleEnemy, position: { x: 21, y: 8 } },
              ],
              waves: [
                {
                  delay: 12,
                  units: [
                    { unit: xuanBianBattleEnemy, position: { x: 5, y: 2 } },
                    { unit: xuanBianBattleEnemy, position: { x: 5, y: 8 } },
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
                text: 'The cultivators beneath the overhang come down to meet you, carrying a wounded companion between them. Your guide leads them past the waystone while the last two take their places beside your squad. Together you withdraw down the cleared descent.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat to the waystone with your guide. Above the occupied turn, the trapped cultivators fall back deeper beneath the overhang. Your guide raises his arm to signal that your squad is still below them, and one of the cultivators answers with a flash of qi.',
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
