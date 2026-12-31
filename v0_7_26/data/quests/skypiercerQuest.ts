import { Quest } from '../../types/quest';
import { skypiercer } from '../items/artefacts/skypiercer';
import { lingyuMoor } from '../locations/bodyForging/lingyuMoor';
import {
  plateauCliffBase,
  plateauCliffBaseUnlocked,
} from '../locations/bodyForging/plateauCliffBase';
import { houlu } from '../monsters/meridianOpening/houlu';
import pierced from '../../assets/item/artefact/techniques/icon10.png';
import houluImage from '../../assets/monster/houluPierced.png';
import { houluSlain, potentialAcquired } from './questFlags';

export const skypiercerQuest: Quest = {
  name: 'Skypiercer',
  description:
    'The great artefact of the village has been lost, buried in the body of a spirit beast. Slay the beast, and retrieve the weapon.',
  category: 'side',
  steps: [
    {
      kind: 'condition',
      hint: `Explore ${lingyuMoor.name} until you discover the ${plateauCliffBase.name}.`,
      completionCondition: `${plateauCliffBaseUnlocked} == 1 || LingyuMoorexploration1 == 1`,
    },
    {
      kind: 'event',
      hint: 'Slay the Houlu.',
      completionCondition: houluSlain,
      event: {
        location: plateauCliffBase.name,
        steps: [
          {
            kind: 'text',
            text: "It isn't hard to find the lair of the Houlu, all you have to do is follow the scorch marks. The creature itself lies curled up at the base of the plateau cliff, licking around the edge of its side where the haft of the Skypiercer juts out. It's wounded, yes, but it's still a beast in the Meridian Opening realm, and not to be underestimated. Still, this is the best chance you will ever get to kill it.",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Leave',
                children: [
                  {
                    kind: 'text',
                    text: 'Despite its wounds, the threat the beast poses is still too great. You can always return when you are better prepared.',
                  },
                  {
                    kind: 'exit',
                  },
                ],
              },
              {
                text: 'Attack',
                children: [
                  {
                    kind: 'combat',
                    enemies: [
                      {
                        ...houlu,
                        image: houluImage,
                        spawnCondition: {
                          hpMult: 0.75,
                          buffs: [
                            {
                              name: 'Pierced',
                              icon: pierced,
                              canStack: true,
                              stats: {
                                weakness: {
                                  value: 15,
                                  stat: undefined,
                                },
                              },
                              stacks: 1,
                            },
                          ],
                        },
                      },
                    ],
                    victory: [
                      {
                        kind: 'text',
                        text: 'Eventually, the beast falls before you, the flames flickering along its body snuffed out. Stepping onto it, you grab the haft of Skypiercer, tearing it free of the corpse. The spear shudders, then drinks deeply of your qi and shoots into the air, floating down to hover beside you.',
                      },
                      {
                        kind: 'addItem',
                        item: { name: skypiercer.name, hiddenPotential: 3 },
                        amount: '1',
                      },
                      {
                        kind: 'flag',
                        flag: houluSlain,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'flag',
                        flag: potentialAcquired,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'analytics',
                        type: 'progression',
                        eventName: 'skypiercerComplete',
                      },
                      {
                        kind: 'text',
                        text: 'With the beast slain, and the artefact recovered, you congratulate yourself on a job well done.',
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: "Despite its wounds, the Houlu still proves more than you can handle. Thankfully, it doesn't give chase as you flee from its flames. When you're stronger, you can return to try again.",
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [
    {
      kind: 'item',
      item: { name: skypiercer.name },
      amount: 1,
    },
  ],
};
