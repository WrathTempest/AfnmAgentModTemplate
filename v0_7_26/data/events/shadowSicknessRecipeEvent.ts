import { GameEvent, TriggeredEvent } from '../../types/event';
import { forewomanKuangName } from '../characters/characterNames';
import { yinyingDelverTalismanIIIRecipe } from '../items/recipes/talisman/yinyingDelverTalismanRecipe';
import { yinyingDelverTalismanMap } from '../items/talisman/yinyingDelverTalisman';
import { spiritOreMineName } from '../locations/locationNames';

const shadowSicknessRecipeEvent: GameEvent = {
  location: spiritOreMineName,
  steps: [
    {
      kind: 'text',
      text: 'As you emerge from the depths of the mine, a powerful female voice calls out to you.',
    },

    {
      kind: 'speech',
      character: forewomanKuangName,
      pose: 'smiling',
      text: '"Ah, little lichen. You emerge at last. Come here, disciple. I have something important to discuss with you."',
    },
    {
      kind: 'text',
      text: 'Forewoman Kuang strides towards you, her gaze sharp and assessing. As she approaches, you note that her dark hair is streaked with silver at the temples, her eyes are lined by weary wrinkles. Evidently, the long years she has spent battling the shadows in the mine have taken their toll.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What did you want to discuss?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: forewomanKuangName,
      text: `"The Shadow Sickness that lurks within these mines, it's a danger unlike any other. And I see you too have experienced its bite. As you have seen, those who fall prey to it are consumed by shadows, their very essence twisted and corrupted. You must be on your guard at all times, lichen, lest you too succumb." She gestures towards a flickering torch at the entrance, the shadows dancing in eerie patterns against the walls.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why did you not mention this before?"`,
          children: [
            {
              kind: 'speech',
              character: forewomanKuangName,
              pose: 'stern',
              text: '"Do not mistake my silence for neglect, lichen. I care about every single disciple who ventures into the depths, no matter what fate they may eventually meet." Her voice cracks, just slightly. "But too much fear is a threat in and of itself. Once you have delved beyond the Meridian Opening Strata, then you are ready to know more of the dangers that lurk below."',
            },
          ],
        },
        {
          text: `"How do I protect myself?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: forewomanKuangName,
      pose: 'offering',
      text: `"I have here a Recipe for a <itm>${yinyingDelverTalismanMap.qiCondensation.name}</itm>. Craft it with care, and wear it close to your heart, and the shadows will find it harder to touch you."`,
    },
    {
      kind: 'addItem',
      item: { name: yinyingDelverTalismanIIIRecipe.name },
      amount: '1',
    },
    {
      kind: 'speech',
      character: forewomanKuangName,
      pose: 'stern',
      text: '"Follow the instructions carefully. The materials required can be found within the mine, but be cautious. If you become shadow-touched, I will be forced to dispatch disciples to eliminate you. I do not want to do that, I feel I\'ve grown rather fond of your exploits as of late. Good luck, little lichen."',
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'shadowSicknessRecipeReceived',
    },
    {
      kind: 'text',
      text: 'With that she turns, and strides quickly off into the tunnel and out of sight.',
    },
  ],
};

export const shadowSicknessRecipeEventTrigger: TriggeredEvent = {
  event: shadowSicknessRecipeEvent,
  name: 'shadowSicknessRecipeEvent',
  trigger: 'shadowSickness > 0',
  screens: ['location'],
  locations: [spiritOreMineName],
};
