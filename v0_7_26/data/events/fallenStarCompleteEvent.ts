import { TriggeredEvent } from '../../types/event';
import { flameOfTheStars } from '../quests/flameOfTheStars';

export const fallenStarCompleteEventTrigger: TriggeredEvent = {
  trigger: `fallenStarAttempted`,
  event: {
    location: '',
    steps: [
      {
        kind: 'text',
        text: 'As the dust settles from your battle with the fallen star creatures, you notice something unusual among the remains. A small fragment of stellar fire still burns with an ethereal glow, refusing to extinguish despite being separated from its source.',
      },
      {
        kind: 'text',
        text: 'You carefully collect the fragment, feeling its celestial power. Though diminished from its fall to earth, you sense that with proper refinement, this stellar fire could become something extraordinary.',
      },
      {
        kind: 'quest',
        quest: flameOfTheStars.name,
      },
    ],
  },
  name: 'fallenStarCompleteEventTrigger',
  screens: ['fallenStar', 'location'],
};
