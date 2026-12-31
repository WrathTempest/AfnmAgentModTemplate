import { GameEvent, TriggeredEvent } from '../../types/event';
import { huaTong } from '../characters/huaTong';
import { growthTotemDevices } from '../items/device/growthTotem';
import { flareRecipeII } from '../items/recipes/misc/flareRecipe';
import { herbGardenName } from '../locations/locationNames';
import { huaTongSpokenTo } from '../quests/questFlags';

const herbFieldEarlyAccess: GameEvent = {
  location: herbGardenName,
  steps: [
    {
      kind: 'text',
      text: 'As you enter the fragrant fields of the herb gardens, you jump when a voice suddenly comes from your side.',
    },
    {
      kind: 'speech',
      character: huaTong.name,
      text: `"What do we have here? A fresh new sapling, eager to break into the world of true cultivators?" Says a young looking figure, with vibrant green hair. There is something... fluid about their features, making the specifics of even simple things like their gender hard to pin down.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Who are you?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'smiling',
      text: `"I am Hua Tong, the caretaker of these gardens. You, however, are most curious. Making a name for yourself already I hear. Acts like that bring the sect great honour, and I believe such talent deserves recognition." They smile, something shifting behind their eyes. "I think you deserve early access to the gardens here."`,
    },
    {
      kind: 'text',
      text: 'They gesture, and out of the blinding sun drops a floating chunk of earth and rocks. A mini flying island.',
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'offering',
      text: `"This is yours. Take care of it, and I won't be forced to turn you into fertilizer, am I understood?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Nod',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'smiling',
      text: `"Good. Now, to help you get started, here. It will aid your herbs grow just a bit faster." They hand you a small totem carved from jade and wood.`,
    },
    {
      kind: 'addItem',
      item: {
        name: growthTotemDevices.meridianOpening.name,
      },
      amount: '1',
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'offering',
      text: `"Oh, and before you ask, here." They hand you a folded recipe.`,
    },
    {
      kind: 'addRecipe',
      recipe: flareRecipeII.name,
    },
    {
      kind: 'speech',
      character: huaTong.name,
      pose: 'smiling',
      text: `"And if that isn't what you came here for, you'll be needing it soon." Suddenly, their head snaps up, and a wide smile springs up onto their face. "Ah, another newcomer, it seems I am needed. If you have any further questions, simply speak my name in these gardens and I will find you. For now, however, it is goodbye."`,
    },
    {
      kind: 'text',
      text: 'Then, as suddenly as they appeared, they vanish.',
    },
  ],
  onCompleteFlags: [
    {
      flag: huaTongSpokenTo,
      value: 1,
    },
  ],
};

export const herbFieldEarlyAccessTrigger: TriggeredEvent = {
  event: herbFieldEarlyAccess,
  name: 'herbFieldEarlyAccessTrigger',
  trigger: `contentRealmOverride >= meridianOpening && realm != meridianOpening && ${huaTongSpokenTo} == 0`,
  screens: ['location'],
  locations: [herbGardenName],
};
