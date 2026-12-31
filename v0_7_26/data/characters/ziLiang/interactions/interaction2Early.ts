import { xuanBian } from '../../../monsters/meridianOpening/xuanBian';
import { TalkCharacterInteraction } from '../../../../types/character';
import { fallingStarObservatoryName, liangTiaoVillageName } from '../../../locations/locationNames';
import { ziLiangName } from '../ziLiangFlags';

export const interaction2Early: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${ziLiangName} sifting through a stack of request fliers and papers, his brow furrowed over a page halfway down the pile.`,
    },
    {
      kind: 'speech',
      character: ziLiangName,
      pose: 'smiling',
      text: `"Hey {forename}, good to see you. What brings you?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I just saw you and decided to say hello."`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `"Ha, quite the free time you have, huh. Don't you have cultivation to be focusing on, oh great sect disciple?" He says with a warm smile.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              text: `"Actually, if you have the free time, might I suggest the request boards in the nearby villages? They all could certainly use the help. Especially the ${fallingStarObservatoryName}, it has capable members, but I still worry about spirit beasts getting through the cracks."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"And who knows, maybe you'll run into me on a request and we can work together!" He says with a laugh.`,
            },
          ],
        },
        {
          text: `"What have you got there?"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"Letters, from friends around the area. Oh, and a request I'm working on. A mess of ${xuanBian.name} have been spotted. They asked for my help, and with the proximity to ${liangTiaoVillageName}, I knew I had to help."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Anyway, I best get going. The sooner I handle this, the more at ease I'll be. Take care!"`,
            },
          ],
        },
        {
          text: `"Nothing for now"`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              text: `"Odd... I'll be seeing you another time then. Be well."`,
            },
          ],
        },
      ],
    },
  ],
};
