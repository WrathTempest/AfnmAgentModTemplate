// aei ma - jiaohua lin - lingxi interaction

import { LocationEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { starDrapedTeamUpAM, starDrapedTeamUpJL, starDrapedTeamUpLG } from './teamUpFlags';

export const starDrapedPeakTeamUp: LocationEvent = {
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${starDrapedTeamUpLG} != 1))`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"This place is stunning, you can nearly touch the heavens here. And I also feel... a pull. My cultivation is based on legacy techniques of the Gian, yet these clear skies and heaven touched peaks are alluring. How curious."`,
            },
            {
              kind: 'flag',
              flag: starDrapedTeamUpLG,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `starDrapedWLingxiGian`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smiling',
              text: `"I'll have to revisit at some point, this feeling is one I must get to the bottom to..."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${starDrapedTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `The wind drops as you climb above the cloud line, and the sky opens up around you, clear and sharp. Jiaohua stops on the trail and tilts her face upward. The celestial qi is dense enough here to taste, dry and metallic at the back of your throat.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `"The celestial density here rivals the Lin family observatory." She extends one hand, palm up, and a faint silver glow pools above her fingers. "The moonrise channels respond faster at this altitude. The air is thinner, less interference between the practitioner and the source."`,
            },
            {
              kind: 'flag',
              flag: starDrapedTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `starDrapedWJiaohuaLin`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `She closes her fist and the glow fades. "It is a long way from the city, though. My family would never build this far from their holdings." She looks at you. "If you wanted to train celestial techniques, {forename}, you could have asked me. I would have arranged something closer."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${starDrapedTeamUpAM} != 1))`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'thoughtful',
              text: `"This feeling... is powerful {forename}. I can't believe a place such as this is uncontrolled. I could advance with half the effort here, the peaks even rise above the clouds, nothing to block insights into celestial bodies at all."`,
            },
            {
              kind: 'flag',
              flag: starDrapedTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `starDrapedWAeiMa`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'serious',
              text: `"But at the same time, it almost feels like... there's nothing stopping something from watching me..."`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'qitouched',
  condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${starDrapedTeamUpLG} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${starDrapedTeamUpJL} != 1)) || ((${getPartyUpFlag(aeiMaName)} == 1) && (${starDrapedTeamUpAM} != 1))`,
};
