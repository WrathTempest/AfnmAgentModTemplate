import { GameEvent, TriggeredEvent } from '../../../types/event';
import { tidaoFengName } from '../../characters/characterNames';
import { nineMountainSectName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';

const tidaoFengBadPathEvent2: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: "As you pass by a secluded courtyard, you hear Tidao Feng's voice, hushed but intense. You pause, concealing yourself to listen.",
    },
    {
      kind: 'flag',
      flag: tidaoFengBadPathMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'speech',
      character: tidaoFengName,
      pose: 'stern',
      text: `"The conventional methods are too slow. We need more subjects for the experiments. The lower disciples won't be missed..."`,
    },
    {
      kind: 'text',
      text: 'You hear a murmur of protest from another voice, but Tidao Feng cuts them off sharply.',
    },
    {
      kind: 'speech',
      character: tidaoFengName,
      pose: 'angry',
      text: `"Do not question me! The path to true power requires sacrifice. Now go, and bring me what I need."`,
    },
    {
      kind: 'text',
      text: "You quickly slip away before you're discovered, your mind racing with the implications of what you've heard.",
    },
  ],
};

export const tidaoFengBadPathEvent2Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent2,
  name: 'tidaoFengBadPathEvent2',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
