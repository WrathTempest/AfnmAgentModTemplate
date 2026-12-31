import { EventStep, GameEvent, TriggeredEvent } from '../../../types/event';
import { itemFlag } from '../../../util/flag';
import { tidaoFengName } from '../../characters/characterNames';
import {
  coreInStorage,
  tidaoFengAcceptsCore,
  tidaoFengStartsBreakthrough,
  tidaoFengDismissesDisciple,
} from '../../characters/tidaoFeng/tidaoFeng';
import { yichanFormationCoreGiven } from '../../characters/tidaoFeng/tidaoFengFlags';
import { yichanFormationCore } from '../../items/pillarShards/pc/sources/yichanFormationCore';
import { nineMountainSectName } from '../../locations/locationNames';
import {
  tidaoFengBadPath,
  tidaoFengDefeated,
  tidaoFengFinalQuestAvailable,
} from '../../quests/questFlags';

const emptyHanded: EventStep[] = [
  {
    kind: 'speech',
    character: tidaoFengName,
    pose: 'angry',
    text: `"And here you are, empty-handed! I asked one thing of you. One!"`,
  },
  {
    kind: 'speech',
    character: tidaoFengName,
    text: `"I gave you two years, disciple. I've found another way to break through, and it's too late to turn back now."`,
  },
  ...tidaoFengDismissesDisciple,
];

const tidaoFengConfrontation: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'text',
      text: 'A flurry of pink blossoms sweeps across the sect courtyard and catches in the folds of your robes. By the time you brush the petals from your eyes, Tidao Feng is standing in your way.',
    },
    {
      kind: 'speech',
      character: tidaoFengName,
      pose: 'stern',
      text: `"I felt you form your core, disciple. Do you know what I thought? I thought you must have the <itm>${yichanFormationCore.name}</itm> safely tucked away in your ring. Surely you wouldn't dare break through otherwise."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${itemFlag(yichanFormationCore.name)} > 0`,
          children: [
            {
              kind: 'speech',
              character: tidaoFengName,
              pose: 'startled',
              text: `"You <i>do</i> have it!" She holds out her hand. "Well? Give it here!"`,
            },
            {
              kind: 'text',
              text: 'The instant you draw the core from your ring, Tidao Feng snatches it from your fingers.',
            },
            ...tidaoFengAcceptsCore,
          ],
        },
        {
          condition: coreInStorage,
          children: [
            {
              kind: 'choice',
              choices: [
                {
                  text: '"I have it in my storage. Let me get it."',
                  children: [
                    {
                      kind: 'removeItem',
                      item: { name: yichanFormationCore.name },
                      amount: '1',
                      fromStorage: true,
                    },
                    {
                      kind: 'text',
                      text: 'When you return to the courtyard with the core, Tidao Feng snatches it from your fingers.',
                    },
                    ...tidaoFengStartsBreakthrough,
                  ],
                },
                {
                  text: 'Say nothing and keep the core.',
                  children: emptyHanded,
                },
              ],
            },
          ],
        },
        {
          condition: '1',
          children: emptyHanded,
        },
      ],
    },
  ],
};

export const tidaoFengConfrontationTrigger: TriggeredEvent = {
  event: tidaoFengConfrontation,
  name: 'tidaoFengConfrontation',
  trigger: `realm >= coreFormation && breakthroughcoreFormationEarly > 0 && (month - breakthroughcoreFormationEarly) >= 24 && ${yichanFormationCoreGiven} == 0 && ${tidaoFengBadPath} == 0 && ${tidaoFengFinalQuestAvailable} == 0 && ${tidaoFengDefeated} == 0`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
