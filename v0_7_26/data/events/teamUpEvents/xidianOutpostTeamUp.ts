// aei ma interaction - pi lip interaction - zi liang interaction - jiaohua lin interaction

import { GameEvent, TriggeredEvent } from '../../../types/event';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { xiDianOutpostName } from '../../locations/locationNames';
import { xidianTeamUpAM, xidianTeamUpJL, xidianTeamUpPL, xidianTeamUpZL } from './teamUpFlags';

const xidianOutpostTeamUp: GameEvent = {
  location: xiDianOutpostName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${xidianTeamUpZL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `${ziLiangName} slows near the gate as a heavyset woman on guard rotation catches his eye. She gives a short nod. He returns it.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Fang Duo. Heard she was moved to the perimeter last month. Good. She was wasted on the inner checkpoint."`,
            },
            {
              kind: 'text',
              text: `He watches the press of travelers moving under the arch.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'stern',
              text: `"The sect recruitment board is close. Half the people who pass through here tried for a place and were turned back. So now they sell what they kill and make do." He says, his voice flat. "So many hopes, now lost."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `He pauses for a moment before continuing. "What a different life it is, for those who don't make it. I count myself lucky to reach where I am."`,
            },
            {
              kind: 'flag',
              flag: xidianTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `xidianWZiLiang`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${xidianTeamUpAM} != 1))`,
          children: [
            {
              kind: 'text',
              text: `${aeiMaName} stops at a stall where spirit beast parts are laid out on a low cloth. She picks up a small claw, checks the curve of it, then sets it back.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'startled',
              text: `"Two-hundred stones for a Gorashi spine fragment? You could get this for half that if you sourced it yourself."`,
            },
            {
              kind: 'text',
              text: `The trader shrugs and says nothing. ${aeiMaName} gives him a look that stops short of hostile.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"Danger premium. Right." She steps back, dusting her hand off. "Still a lot."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'serious',
              text: `"Come on, {forename}. Let's go find somewhere they arent trying to rip us off."`,
            },
            {
              kind: 'flag',
              flag: xidianTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `xidianWAeiMa`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1) && (${xidianTeamUpPL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `${piLipName} crouches beside a trader's display, tilting his head to read stacked labels on a row of small vials.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'examining',
              text: `"Ratascar sinew, Gorashi marrow concentrate... these are exactly what I once sourced through the sect supply chain. At twice the price, I might add." He picks up one of the vials, turns it in the light, and sets it back with care.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"Not bad quality either. The sect needs to rethink its supply chains if these are right on their doorstep. I'll mention it to the Curator."`,
            },
            {
              kind: 'flag',
              flag: xidianTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `xidianWPiLip`,
            },
          ],
        },
      ],
    },
  ],
};

export const xidianOutpostTeamUpTrigger: TriggeredEvent = {
  event: xidianOutpostTeamUp,
  name: 'xidianOutpostTeamUpTrigger',
  trigger: `((${getPartyUpFlag(ziLiangName)} == 1) && (${xidianTeamUpZL} != 1)) || ((${getPartyUpFlag(aeiMaName)} == 1) && (${xidianTeamUpAM} != 1)) || ((${getPartyUpFlag(piLipName)} == 1) && (${xidianTeamUpPL} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${xidianTeamUpJL} != 1))`,
  locations: [xiDianOutpostName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
