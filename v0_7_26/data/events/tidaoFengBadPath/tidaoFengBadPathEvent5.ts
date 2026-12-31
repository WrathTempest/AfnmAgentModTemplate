import { GameEvent, TriggeredEvent } from '../../../types/event';
import { innerFemaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { nineMountainSectName } from '../../locations/locationNames';
import {
  tidaoFengBadPath,
  tidaoFengBadPathMonth,
  tidaoFengFinalQuestAvailable,
} from '../../quests/questFlags';

const tidaoFengBadPathEvent5: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'As you walk through the sect grounds, a fellow disciple steps directly into your path, her face pale and her hands clasped tight at her chest.',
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
      text: `"Senior {surname}, thank the heavens I found you. Something's wrong with the sect's qi flow."`,
    },
    {
      kind: 'text',
      text: 'She gestures toward the Fifth Mountain, her hand trembling slightly.',
    },
    {
      kind: 'speech',
      character: innerFemaleSectDiscipleActor,
      text: `"For weeks now, the spiritual energy has felt... tainted. Disciples report nightmares when they cultivate near Elder Feng's quarters. Dark dreams of thorns and blood."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What kind of nightmares?"`,
          children: [
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'afraid',
              text: `"Visions of being drained, consumed. Petals that bloom from flesh, roots that burrow into meridians. Some disciples refuse to cultivate at all now."`,
            },
          ],
        },
        {
          text: `"The Elders must know about this"`,
          children: [
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'worried',
              text: `"That's just it, they do. But when anyone mentions Elder Feng directly, they change the subject. The First Elder looks... troubled."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'A cold wind sweeps through the courtyard, carrying with it the faint scent of wilted blossoms and something metallic.',
    },
    {
      kind: 'speech',
      character: innerFemaleSectDiscipleActor,
      pose: 'worried',
      text: `"Be careful, senior. Whatever's happening to her... I fear it's only the beginning."`,
    },
  ],
};

export const tidaoFengBadPathEvent5Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent5,
  name: 'tidaoFengBadPathEvent5',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 12 && ${tidaoFengFinalQuestAvailable} == 0`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
