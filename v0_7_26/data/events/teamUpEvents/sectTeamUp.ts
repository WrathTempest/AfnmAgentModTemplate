//everyone has interaction here except pi lip and aei ma

import { GameEvent, TriggeredEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { nineMountainSectName } from '../../locations/locationNames';
import { sectTeamUpJL, sectTeamUpLG, sectTeamUpZL } from './teamUpFlags';

const sectTeamUp: GameEvent = {
  location: nineMountainSectName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${sectTeamUpZL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"What a stunning place... You know {forename}, I used to dream of being able to join this sect. I thought I'd soar and chase my dreams here. Alas, no fated opportunity came my way."`,
            },
            {
              kind: 'flag',
              flag: sectTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `sectWZiLiang`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'laughing',
              text: `Laughing to himself for a moment, ${ziLiangName} turns to you. "Well, perhaps one did come my way. Otherwise, how else would I be standing here."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${sectTeamUpLG} != 1))`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"So this is where my useless brother was sent? While it can't compare to our noble cultivation chambers, the qi density and formations are refined and dense. Its a wonder how he made so little progress."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Conversely... they aren't at a level that should allow someone to match up to my excellence. How curious."`,
            },
            {
              kind: 'flag',
              flag: sectTeamUpLG,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `sectWLingxiGian`,
            },
            {
              kind: 'text',
              text: `Observing a thoughtful look on ${lingxiGianName}'s face, you make your way onward to complete your objective here.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${sectTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Jiaohua pauses at the main gate, her eyes tracing the formation channels carved into the stone pillars. She runs her fingertips along one of the grooves, and her brow creases.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'examining',
              text: `"These formation channels are older than anything in the Lin archives. I was told the noble houses held the deepest history in Linghe." She pulls her hand back and studies the dust on her fingertips. "This predates our records by centuries, at least."`,
            },
            {
              kind: 'flag',
              flag: sectTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `sectWJiaohuaLin`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"I had always assumed the stories about the ${nineMountainSectName}'s founding were embellished for the sake of the common folk." She brushes her hand clean on her sleeve. "The stonework says otherwise. Come, {forename}. I want to see more of this before we draw attention."`,
            },
          ],
        },
      ],
    },
  ],
};

export const sectTeamUpTrigger: TriggeredEvent = {
  event: sectTeamUp,
  name: 'sectTeamUpTrigger',
  trigger: `((${getPartyUpFlag(ziLiangName)} == 1) && (${sectTeamUpZL} != 1)) || ((${getPartyUpFlag(lingxiGianName)} == 1) && (${sectTeamUpLG} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${sectTeamUpJL} != 1))`,
  locations: [nineMountainSectName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
