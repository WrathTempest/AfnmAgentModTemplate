import { CalendarEvent } from '../../types/calendar';
import { alpha } from '../../util/alphaBuff';
import { flag } from '../../util/flag';
import { getBreakthroughQi } from '../../util/getMaxQi';
import { originTouched } from '../destinies/originTouched';
import { blossomRuin2 } from '../locations/coreFormation/blossomRuin2';
import { arsenalDynamo } from '../monsters/coreFormation/arsenalDynamo';
import { bloomingApocalypse } from '../monsters/coreFormation/bloomingApocalypse';
import { crimsontideSovereign } from '../monsters/coreFormation/crimsontideSovereign';
import { eclipseLord } from '../monsters/coreFormation/eclipseLord';
import { goldfistDestroyer } from '../monsters/coreFormation/goldfistDestroyer';
import { stormheartTempest } from '../monsters/coreFormation/stormheartTempest';

export const conjunctionOfTheBeasts: CalendarEvent = {
  name: 'Conjunction of the Beasts',
  condition: `1`,
  year: 1066,
  month: 11,
  event: {
    location: blossomRuin2.name,
    steps: [
      {
        kind: 'text',
        text: `As you approach the ${blossomRuin2.name}, the sheer amount of qi in the air is enough to make your skin prickle. Ahead, six massive qi-bloated beasts stand motionless, their eyes fixed on something at the core of the ruins.`,
      },
      {
        kind: 'combat',
        enemies: [
          alpha(goldfistDestroyer),
          alpha(crimsontideSovereign),
          alpha(arsenalDynamo),
          alpha(eclipseLord),
          alpha(stormheartTempest),
          alpha(bloomingApocalypse),
        ],
        victory: [
          {
            kind: 'text',
            text: `As the final beast falls, their power washes over you in an intoxicating wave of qi.`,
          },
          {
            kind: 'qi',
            amount: '' + getBreakthroughQi('coreFormation', 'Late'),
          },
          {
            kind: 'conditional',
            branches: [
              {
                condition: `${flag(originTouched.name)} == 0`,
                children: [
                  {
                    kind: 'text',
                    text: `Something in that qi feels... strange. A power that seems to resonate with the very core of your being. It fills you with a sense of vitality you have never felt before. It's exhilarating.`,
                  },
                  {
                    kind: 'destiny',
                    destiny: originTouched.name,
                  },
                ],
              },
            ],
          },
          {
            kind: 'text',
            text: `With the ruins once again silent, you head back out into the wastes.`,
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `The beasts roar in triumph as you flee before their might, before turning back to their silent vigil.`,
          },
        ],
      },
    ],
  },
  recurrenceYears: 4,
};
