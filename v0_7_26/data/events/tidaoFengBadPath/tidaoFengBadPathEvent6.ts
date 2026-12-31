import { GameEvent, TriggeredEvent } from '../../../types/event';
import { nineMountainSectName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';

const tidaoFengBadPathEvent6: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'Following rumors of strange activities, you venture into a seldom-used courtyard behind the Fifth Mountain. What you discover chills you to the bone.',
    },
    {
      kind: 'flag',
      flag: tidaoFengBadPathMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'text',
      text: 'A ritual circle has been carved into the stone floor, its grooves stained dark with what can only be blood. Withered petals are arranged in complex patterns, their once-vibrant colors now a sickly crimson-black.',
    },
    {
      kind: 'text',
      text: 'At the center lies the remnants of what appears to have been a human form, though only fragments of bone and clothing remain. The spiritual residue in the air makes your qi recoil instinctively.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Examine the formation closer',
          children: [
            {
              kind: 'text',
              text: 'As you approach, the formations pulse with a faint, malevolent energy. You recognize some of the symbols from forbidden texts. Soul extraction, life force manipulation, spiritual devouring.',
            },
            {
              kind: 'text',
              text: 'This is no mere experiment. This is systematic harvesting.',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Search for clues about the victim',
          children: [
            {
              kind: 'text',
              text: 'Among the tattered robes, you find a sect badge bearing the name of a junior disciple who was reported missing three weeks ago. The metal is corroded as if by acid.',
            },
            {
              kind: 'text',
              text: 'How many others have met this fate?',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'A sudden rustling makes you freeze. Someone is approaching. You quickly conceal yourself as footsteps echo through the courtyard.',
    },
    {
      kind: 'text',
      text: 'Through the shadows, you glimpse a figure in elder robes examining the ritual site with satisfaction before departing as silently as they came.',
    },
  ],
};

export const tidaoFengBadPathEvent6Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent6,
  name: 'tidaoFengBadPathEvent6',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
