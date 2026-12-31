import { GameEvent, TriggeredEvent } from '../../types/event';
import { jadeSerpentOuterDiscipleName } from '../characters/jadeSerpent/jadeSerpentOuterDisciple';
import { jadeSerpentSectName, yuMaiMineName } from '../locations/locationNames';
import { yuMaiMineAccessRefused } from '../quests/questFlags';
import { flag } from '../../util/flag';

const yuMaiMineRefusal: GameEvent = {
  location: yuMaiMineName,
  steps: [
    {
      kind: 'text',
      text: 'The forest path opens onto a clearing where the hillside has been cut open at its base. A descent shaft drops into the rock under a frame of dark timber, the surrounding stone hung with strips of paper inked in serpent-script. A wooden stake driven into the ground at the lip of the shaft carries the Jade Serpent crest, and a sect disciple sits on a stone bench in its shadow with a ledger across her knees.',
    },
    {
      kind: 'text',
      text: 'She closes the ledger as you come into view, sets it on the bench, and crosses the clearing to plant herself between you and the shaft. Her eyes flick to your robes and back to your face.',
    },
    {
      kind: 'speech',
      character: jadeSerpentOuterDiscipleName,
      pose: 'stern',
      text: `"You're not wearing our colours, so I'll keep this short. The Yu Mai is sect ground, and has been for three thousand years. The sect picks who walks past me, and you're not on the list. Walk back the way you came."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"How does someone get on the list?"`,
          children: [
            {
              kind: 'speech',
              character: jadeSerpentOuterDiscipleName,
              text: `"Walk up to the compound. Find the request board, take whatever work the elders post, and bring it back done. Do it long enough that they know your face, and one day you'll come back down here with their word in hand."`,
            },
          ],
        },
        {
          text: `"And if I just walked past?"`,
          children: [
            {
              kind: 'speech',
              character: jadeSerpentOuterDiscipleName,
              pose: 'pointing',
              text: `"Then I'd step aside, and the things down there would have you inside a minute. And if they didn't? Well, the elders would finish the job when you emerge." Her chin jerks at the shaft. "So go on, try it."`,
            },
          ],
        },
        {
          text: `"Three thousand years. You must turn back a lot of people."`,
          children: [
            {
              kind: 'speech',
              character: jadeSerpentOuterDiscipleName,
              text: `"Six this season. Two were Heavenly Sword in plain robes, hoping I wouldn't spot the cut. One free cultivator had a knife up his sleeve. The rest were like you. Walked up, talked at me, walked off when I told them to."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: jadeSerpentOuterDiscipleName,
      pose: 'stern',
      text: `"No, there is just one way to enter. Prove yourself a friend of the sect, and you'll get in. Until then, turn around and go back to the forest."`,
    },
    {
      kind: 'text',
      text: 'She walks back to the bench and picks the ledger up off the stone. By the time you reach the bend in the path, she is reading again.',
    },
  ],
  onCompleteFlags: [
    {
      flag: yuMaiMineAccessRefused,
      value: 1,
    },
  ],
};

export const yuMaiMineRefusalTrigger: TriggeredEvent = {
  event: yuMaiMineRefusal,
  name: 'yuMaiMineRefusalTrigger',
  trigger: `${flag(jadeSerpentSectName)} < friendly && ${yuMaiMineAccessRefused} == 0`,
  screens: ['location'],
  locations: [yuMaiMineName],
};
