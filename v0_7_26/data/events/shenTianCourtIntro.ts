import { GameEvent, TriggeredEvent } from '../../types/event';
import { genericMaleCultivator2 } from '../characters/genericMaleCultivator2';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { genericOldMan } from '../characters/genericOldMan';
import { shenHendaArrivalMonth } from '../flags/monthFlags';
import { shenHendaCityName } from '../locations/locationNames';
import { shenTianAccess } from '../quests/shenTianAccess';

export const shenTianCourtIntroSeen = 'shenTianCourtIntroSeen';

const shenTianCourtIntroEvent: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'text',
      text: 'As you walk through the bustling streets of Shen Henda City, your gaze is drawn upward. Through a momentary break in the clouds, you catch a glimpse of something extraordinary, floating islands suspended in the sky, connected by shimmering bridges, with elegant pavilions and towers rising from their surfaces.',
    },
    {
      kind: 'text',
      text: "You're not the only one looking up. Nearby, two young cultivators stare in wonder at the sight.",
    },
    { kind: 'setMultiCharacter', left: [genericMaleCultivator2.name], right: [genericMaleCultivator3.name] },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      text: `"Shen Tian Court... I hear only the most powerful cultivators are allowed up there."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      text: `"My master said it is even more exclusive than that. Only those who have pleased the great houses are allowed to enter. Which means you haven't got a chance."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'angry',
      text: `"Hey! I could be a great cultivator one day!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'smug',
      text: `"Ha! Let's see you place higher than me in the next tournament then."`,
    },
    { kind: 'clearCharacter' },
    {
      kind: 'text',
      text: 'As the clouds close again, hiding the floating marvel from view, you notice an elderly man watching you with interest. His robes are simple but made of fine material, and he carries himself with quiet dignity.',
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'smiling',
      text: `"First time seeing the Heavenly Court?" he asks, approaching you. "Most visitors have that same look of wonder. I spent thirty years trying to gain entry before I finally succeeded."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'What is that place exactly?',
          children: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              text: `"Shen Tian Court. The true heart of power in our realm. While we common folk busy ourselves in the dirt, the noble houses and highest-realm cultivators dwell in luxury above. A place of splendour where the qi is so dense it manifests as visible mist."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'pointing',
      text: `"There's only two ways to make it up there, if you weren't born to one of the great houses. The first is to earn their approval through some means. The other is simple." He raises two fingers, rubbing them together. "Spirit stones. Lots of them."`,
    },
    {
      kind: 'quest',
      quest: shenTianAccess.name,
    },
    {
      kind: 'text',
      text: 'The old man glances at the sky once more, a hint of longing in his expression. Then he bows slightly to you.',
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      text: `"I must return above before the ascension platform closes for the evening. If you wish to ascend too, then consider this guidance a gift. You will not regret a single stone you spend."`,
    },
    {
      kind: 'text',
      text: 'As he walks away, you notice others in the crowd deferring to him with respectful bows. Clearly, association with the Heavenly Court carries significant weight even down here.',
    },
    {
      kind: 'flag',
      flag: shenTianCourtIntroSeen,
      value: '1',
      global: true,
    },
  ],
};

export const shenTianCourtIntroEventTrigger: TriggeredEvent = {
  event: shenTianCourtIntroEvent,
  name: 'shenTianCourtIntroEvent',
  trigger: `(month-${shenHendaArrivalMonth}) > 9`,
  screens: ['location'],
  locations: [shenHendaCityName],
};
