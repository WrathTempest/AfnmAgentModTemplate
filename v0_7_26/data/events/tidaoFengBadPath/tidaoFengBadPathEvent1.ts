import { GameEvent, TriggeredEvent } from '../../../types/event';
import { innerFemaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { nineMountainSectName, shenHendaSectBranchName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';

const tidaoFengBadPathEvent1: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'A fellow disciple approaches you, looking nervous and constantly glancing over their shoulder.',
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
      pose: 'worried',
      text: `"Hey, uh, senior disciple {surname}, do you have a moment?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's wrong?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: innerFemaleSectDiscipleActor,
      pose: 'worried',
      text: `"It's about Elder Feng. I heard you were close. Thing is, there's been some dark rumours about her lately. Disciples getting hurt, going missing... I'm worried."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Agree to investigate',
          children: [
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'bowing',
              text: `"Thank you! I knew I could rely on you!"`,
            },
          ],
        },
        {
          text: 'Decline',
          children: [
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'weary',
              text: `"I understand. It's risky to go against an Elder. Just... watch your back, okay?"`,
            },
          ],
        },
      ],
    },
  ],
};

export const tidaoFengBadPathEvent1Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent1,
  name: 'tidaoFengBadPathEvent1',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName, shenHendaSectBranchName],
};
