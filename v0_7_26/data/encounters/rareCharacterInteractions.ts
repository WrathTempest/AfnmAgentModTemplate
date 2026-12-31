import { LocationEvent } from '../../types';
import { getPartyUpFlag } from '../../util/getPartyUpFlag';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { lingxiSpooked } from './encounterFlags';

export const lingxiSpookedEvent: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Your surroundings are bleak and miserable, and as you progress you notice the mist seems to be getting thicker. You can barely make out what seems to be indignant screams and pained howls echoing around you. This place is as eerie as always.`,
    },
    {
      kind: 'text',
      text: `You hear from behind you, a slight stumble, and a cascade of bones crack and fall from the road you're on. As they shift, all sounds suddenly cease temporarily.`,
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'startled',
      text: `"Ah..." Lingxi jolts lightly, before stiffening her face, and looking back over at you. "L-Let's keep moving, you asked me to help you, and I'd like not to waste any more time."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Look around warily, and prepare for combat.`,
          children: [],
        },
        {
          text: `Look back at Lingxi, and smirk.`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'blushing',
              text: `"Don't you say a single thing. That was but an accident, I am <b>NOT</b> scared."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: lingxiGianName,
      pose: 'stern',
      text: `"Hurry and and continue, there is nothing here. I was kicking these blasted bones simply because I am bored, there is nothing challenging here."`,
    },
    {
      kind: 'flag',
      flag: lingxiSpooked,
      value: `1`,
      global: true,
    },
    {
      kind: 'text',
      text: `You gather yourself and prepare to continue, and can just barely catch ${lingxiGianName} let out a stifled breath and look around before following you.`,
    },
  ],
  rarity: 'qitouched',
  condition: `${lingxiSpooked} != 1 && (${getPartyUpFlag(lingxiGianName)} == 1)`,
};
