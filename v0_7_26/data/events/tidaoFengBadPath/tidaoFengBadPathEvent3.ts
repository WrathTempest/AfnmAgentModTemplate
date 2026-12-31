import { GameEvent, TriggeredEvent } from '../../../types/event';
import { innerFemaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { nineMountainSectName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';

const tidaoFengBadPathEvent3: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: "You come across a junior disciple stumbling through the sect grounds, but there's something off about them. Their qi feels warped and unstable, pulsing in chaotic and sickening ways.",
    },
    {
      kind: 'flag',
      flag: tidaoFengBadPathMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'speech',
      character: innerFemaleSectDiscipleActor,
      pose: 'afraid',
      text: `"H-help... me... The Elder... she..."`,
    },
    {
      kind: 'text',
      text: "Before you can react, the disciple's body convulses. Dark, petal-like energy erupts from their skin, and they attack you in a frenzy.",
    },
    {
      kind: 'fightCharacter',
      character: innerFemaleSectDiscipleActor,
      victory: [
        {
          kind: 'text',
          text: "As the disciple falls unconscious, you notice a fading seal on their neck, all swirling lines and strange organic-like patterns. Gathering up the fallen woman, you carry her to the healer's quarters, your mind racing. What exactly was Elder Feng up to?",
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: "You're overwhelmed by the disciple's frenzied attack, forcing you to flee for your life.",
        },
      ],
    },
  ],
};

export const tidaoFengBadPathEvent3Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent3,
  name: 'tidaoFengBadPathEvent3',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
