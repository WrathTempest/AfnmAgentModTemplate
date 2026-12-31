//aei ma interaction - jiaohua lin interaction - lingxi interaction

import { GameEvent, TriggeredEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { tombOfLuBuLinName } from '../../locations/locationNames';
import { tombTeamUpAM, tombTeamUpJL, tombTeamUpLG } from './teamUpFlags';

const tombOfLuBinTeamUp: GameEvent = {
  location: tombOfLuBuLinName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${tombTeamUpLG} != 1))`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"A site directed and made by the world's most recent ascender... The increasing level of freedom the Lin house allow within is thought provoking, but an opportunity such as this is not one I'd turn down."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"My confidence stems from my strength and while my talent is second to none, that does not mean I am complacent. The rewards for trial takers are compelling to anyone."`,
            },
            {
              kind: 'flag',
              flag: tombTeamUpLG,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `tombWLingxiGian`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Still, if these rewards are free to take, it begs the question as to what is so invaluable for the Lin to not care at all about these resources."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${tombTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Jiaohua's pace quickens the moment you pass through the tomb entrance. The cool air washes over you both, carrying the mineral smell of old stone and the faint hum of dormant formation channels. Her eyes move across the walls as she walks, cataloguing.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'serious',
              text: `"I left a team mapping the lower corridors last week. If they have finished the eastern section, I can cross-reference their findings with the lattice survey." She glances at you. "You are welcome to join me, or take on a trial if you prefer. I will be here when you are done."`,
            },
            {
              kind: 'flag',
              flag: tombTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `tombWJiaohuaLin`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `She runs her fingers along a seam in the wall where the plaster has begun to crack. "This tomb has more secrets than the noble houses want to admit. The deeper we go, the more it proves that Lu Bu Lin understood things the rest of Linghe has forgotten." She pulls her hand back. "I intend to find out what."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${tombTeamUpAM} != 1))`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Look at this place. It stuns me every time I arrive. The whole area screams cryptic and powerful!"`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'thoughtful',
              text: `"You know, I've heard these crazy rumors that the trials and this location itself are but a portion of a larger scheme Lu Bu Lin had laid. But supposedly no one survived witnessing the ascension."`,
            },
            {
              kind: 'flag',
              flag: tombTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `tombWAeiMa`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Whatever the case may be, I'd love to find some secret here, that sounds exhilarating! Imagine <i>we're</i> the ones to discovery the secrets within?!"`,
            },
          ],
        },
      ],
    },
  ],
};

export const tombOfLuBinTeamUpTrigger: TriggeredEvent = {
  event: tombOfLuBinTeamUp,
  name: 'tombOfLuBinTeamUpTrigger',
  trigger: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${tombTeamUpLG} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${tombTeamUpJL} != 1)) || ((${getPartyUpFlag(aeiMaName)} == 1) && (${tombTeamUpAM} != 1))`,
  locations: [tombOfLuBuLinName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
