import { TalkCharacterInteraction } from '../../../../types/character';
import { realmToName } from '../../../../types/realm';
import { meridianCleansingNeedle } from '../../../items/breakthrough/meridianOpening';
import { resonatingSilver } from '../../../items/material/resonatingSilver';
import { piLip2Late, piLipName } from '../piLipFlags';
import { doNotDisturbOff } from '../utils/goAwayInteractionSteps';

export const interaction2Late: TalkCharacterInteraction = {
  condition: piLip2Late,
  event: [
    {
      kind: 'text',
      text: `You find ${piLipName} hunched over a workbench, an eclectic assortment of materials scattered out before him. As you approach, he looks up and flashes you a smile.`,
    },
    {
      kind: 'speech',
      character: piLipName,
      pose: 'smiling',
      text: `"Hi there, {forename}. What's up?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Any advice on progressing through the Meridian Opening realm?"`,
          showCondition: 'realm == 2',
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"It's all about crafting those <itm>${meridianCleansingNeedle.name}s</itm>, and to do that you need to get deep into the Yinying Mine. From what I've picked up, you need to keep working your way down to the ${
                realmToName['meridianOpening']
              } Late strata, as that's where you can find the <itm>${resonatingSilver.name}</itm> mines and the Goldwalkers you'll need to open your greater meridian."`,
            },
          ],
        },
        doNotDisturbOff(),
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"Well, take care of yourself then, and I'll see you around."`,
            },
          ],
        },
      ],
    },
  ],
};
