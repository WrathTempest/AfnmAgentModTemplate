import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import { stoneCuttingAbilities, stoneCuttingRemainingQi, stoneCuttingStones } from './tutorialIds';

export const stoneCuttingTutorial: Tutorial = {
  name: 'stoneCuttingTutorial',
  autoStart: true,
  contexts: [tutorialContexts.stoneCutting],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the Jade Pavilion. Here you will take it in turns with the other participants to select and cut stones, and gain the items within.',
    },
    {
      kind: 'describe',
      elementId: stoneCuttingStones,
      description:
        'Here are the remaining uncut stones. You can select any to cut it for a cost. After each stone you cut, the price will increase.',
    },
    {
      kind: 'describe',
      elementId: stoneCuttingRemainingQi,
      description:
        'Here is the maximum rarity of the items left uncut in the remaining stones on the table.',
    },
    {
      kind: 'describe',
      elementId: stoneCuttingAbilities,
      description:
        'These are your qi sensing techniques. They will unveil the rarity of the item within the stones, for a cost of your Qi Sense. You will have a total of 5 Qi Sense to use during each event.',
    },
    {
      kind: 'general',
      description:
        'The Jade Pavilion opens every month, with a new batch of stones to be cut. Try your luck and your intuition to gain the best items you can.',
    },
  ],
};
