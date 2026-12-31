import type { CalendarEvent } from '../../types/calendar';
import type { TournamentPlacementBranch } from '../../types/event';
import type { SectPromotionRule } from '../sect/sectPromotionSchedule';
import {
  SECT_PROMOTION_REQUIRED_MISSION_POINTS,
  sectPromotionMissionPointsFlag,
} from '../sect/sectPromotionSchedule';
import { thirdMountainName } from '../locations/locationNames';
import { tutorialComplete } from '../quests/questFlags';
import { firstElderName } from '../characters/firstElder';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';

export const sectPromotionEntryFlag = (rule: SectPromotionRule): string =>
  `sectPromotionEntered_${rule.from}`;

export const createSectPromotionEvent = (rule: SectPromotionRule): CalendarEvent => {
  const outer = rule.from === 'outerDisciple';
  const entered = sectPromotionEntryFlag(rule);
  return {
    name: outer
      ? 'Nine Mountain Disciple Promotion Tournament'
      : 'Nine Mountain Core Disciple Promotion Tournament',
    condition: `${tutorialComplete} == 1 && sectRank_${rule.from} == 1`,
    ...rule.schedule,
    reentrant: true,
    event: {
      location: thirdMountainName,
      steps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${entered} == year`,
              children: [
                {
                  kind: 'text',
                  text: 'The registrar finds your name on the entry roll and points to the mark beside it. Your entry for this year has already been used.',
                },
                { kind: 'exit' },
              ],
            },
            {
              condition: `${sectPromotionMissionPointsFlag(rule)} < ${SECT_PROMOTION_REQUIRED_MISSION_POINTS}`,
              children: [
                {
                  kind: 'speech',
                  character: genericMaleCultivator.name,
                  nameOverride: 'Registrar',
                  text: `The registrar runs a finger down your mission record. "You need more completed missions before I can enter your name. Take assignments from the Mission Hall and return there to claim your rewards. Come back once the clerks confirm you qualify."`,
                },
                { kind: 'exit' },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You climb the steps to Third Mountain’s tournament grounds. Disciples lean over the terrace railings to read the names being hung beside the fighting platforms.',
        },
        {
          kind: 'speech',
          character: firstElderName,
          text: outer
            ? '"The final eight will become Inner Disciples. You will face members of your own sect, and you will answer to me for how you treat them. When I call the end of a bout, stop."'
            : '"Three Core Disciple places are open. You will be tested at the cauldron and on the fighting ground. The two losing semifinalists will fight for the third place after the final."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Enter the promotion tournament.',
              children: [
                { kind: 'flag', flag: entered, value: 'year', global: true },
                {
                  kind: 'tournament',
                  tournamentId: rule.tournamentId,
                  victory: [
                    {
                      kind: 'text',
                      text: 'The registrar places your name at the top of the completed bracket. Disciples crowd around the board as you step down from the platform.',
                    },
                  ],
                  placementBranches: [
                    {
                      placementMin: rule.maximumPromotions,
                      steps: outer
                        ? [
                            {
                              kind: 'text',
                              text: 'The registrar beckons you back to the platform with the other seven qualifiers. Disciples crowd the railings below, still arguing over the bouts. Their voices fall as the First Elder steps forward.',
                            },
                            {
                              kind: 'speech',
                              character: firstElderName,
                              pose: 'smiling',
                              text: '"Eight places, and each of you has earned one. From this day, you are Inner Disciples of the Nine Mountain Sect." The First Elder looks along the line, pausing at each face. "You have worked hard for this. Take the evening to enjoy it."',
                            },
                            {
                              kind: 'text',
                              text: 'The First Elder begins to applaud, and the disciples along the terraces join him. When you reach the foot of the steps, the registrar turns the open sect register towards you. The ink is still wet where your name has been added beneath the heading for Inner Disciples.',
                            },
                          ]
                        : [
                            {
                              kind: 'text',
                              text: 'The registrar calls you and the other two qualifiers to the front of the platform. Below you, attendants are clearing the cauldrons from beside the fighting grounds. The First Elder comes to stand beside you.',
                            },
                            {
                              kind: 'speech',
                              character: firstElderName,
                              pose: 'smiling',
                              text: '"From this day, the three of you are Core Disciples of the Nine Mountain Sect." The First Elder turns from the terraces to you. "You have earned this, {forename}. Congratulations."',
                            },
                            {
                              kind: 'speech',
                              character: firstElderName,
                              pose: 'serious',
                              text: '"All three of you will have junior disciples looking to you now. They will remember how you answer their questions, and whether you come when they need you. Give them good reason to trust you. I would like to see them standing here one day."',
                            },
                            {
                              kind: 'text',
                              text: 'The First Elder bows to the three of you. As you return the bow, the disciples below begin to applaud. You leave the platform together, and the registrar meets you at the steps with the open register. Your name has been entered among the Core Disciples.',
                            },
                          ],
                    } satisfies TournamentPlacementBranch,
                  ],
                  secondPlace: [
                    {
                      kind: 'text',
                      text: 'You join the other disciples beside the platform while the registrar writes your name beneath the champion’s.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'You return to the terraces and find your name on the completed bracket. Beside you, disciples read down the list of results.',
                    },
                  ],
                },
              ],
            },
            { text: 'Leave registration.', children: [{ kind: 'exit' }] },
          ],
        },
      ],
    },
  };
};
