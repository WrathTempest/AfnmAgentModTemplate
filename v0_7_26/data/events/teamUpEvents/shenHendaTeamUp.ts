//everyone has encounters here except lingxi

import { GameEvent, TriggeredEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { shenHendaCityName } from '../../locations/locationNames';
import {
  shenHendaTeamUpAM,
  shenHendaTeamUpJL,
  shenHendaTeamUpPL,
  shenHendaTeamUpZL,
} from './teamUpFlags';

const shenHendaTeamUp: GameEvent = {
  location: shenHendaCityName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${shenHendaTeamUpAM} != 1))`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'serious',
              text: `"Hey {forename}, I've got something I need to take care of."`,
            },
            { kind: 'pose', character: aeiMaName, pose: 'smiling' },
            {
              kind: 'text',
              text: `With a tense smile, ${aeiMaName} backs up before continuing.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'worried',
              text: `"I'll be ready to go whenever, I just need to look around and check some stuff out. When you need me, I'll be there immediately."`,
            },
            {
              kind: 'flag',
              flag: shenHendaTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `shenHendaWAeiMa`,
            },
            {
              kind: 'text',
              text: `As ${aeiMaName} heads off, you catch a dour and annoyed expression on her face.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1)  && (${shenHendaTeamUpPL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'startled',
              text: `"So this is the big city huh... I wonder if I can find myself some 'inspiration' for my automatons here..."`,
            },
            {
              kind: 'text',
              text: `${piLipName} becomes a bit absent minded while following you, seemingly doing some sort of calculations.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `Deep in his thoughts ${piLipName} starts mumbling quietly, "As long as no one is hurt, surely they won't look too much into them... I've done well making them seem out of control..."`,
            },
            {
              kind: 'flag',
              flag: shenHendaTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `shenHendaWPiLip`,
            },
            {
              kind: 'text',
              text: `Despite a somewhat foreboding aura surrounding the two of you, you leave him to his thoughts to continue your plans.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${shenHendaTeamUpZL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"Wow look at the scale of this place... This is how the nobles are cozied up, no wonder they look down on us as they do..."`,
            },
            {
              kind: 'text',
              text: `You notice ${ziLiangName} become annoyed shortly, before you can see a reaffirmed passion in his eyes.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Even so, <i>I</i> made it here didn't I? I won't stop until anyone can do the same in the future."`,
            },
            {
              kind: 'flag',
              flag: shenHendaTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `shenHendaWZiLiang`,
            },
            {
              kind: 'text',
              text: `Within a swirling heroic air, you walk onwards to continue your tasks.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${shenHendaTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `The crowd parts ahead of you before you understand why. Then you see the Lin house crest on two passing guards' shoulders, and the way the nearest merchants straighten behind their stalls. Jiaohua walks beside you as though none of it is happening.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"The upper terrace has better tea, but the lower market has better information. The servants gossip more freely when they think no one is listening." She steers you left at a junction, one hand light on your elbow. "This way. I want to show you something."`,
            },
            {
              kind: 'text',
              text: `She leads you down a narrow lane between two silk merchants to a low stone wall overlooking the administrative quarter. Below, formation-lit towers rise above tiled rooftops. The Lin compound sits at the center, its walls higher than the buildings around it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"I grew up behind those walls. Every corridor mapped, every servant's name memorized, every formation channel catalogued before I turned twelve." She rests both hands on the stone. "And yet every time I return, someone has changed a lock or moved a hallway. The house never stays still, {forename}. That is by design."`,
            },
            {
              kind: 'flag',
              flag: shenHendaTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `shenHendaWJiaohuaLin`,
            },
          ],
        },
      ],
    },
  ],
};

export const shenHendaTeamUpTrigger: TriggeredEvent = {
  event: shenHendaTeamUp,
  name: 'shenHendaTeamUpTrigger',
  trigger: `((${getPartyUpFlag(aeiMaName)} == 1) && (${shenHendaTeamUpAM} != 1)) || ((${getPartyUpFlag(piLipName)} == 1)  && (${shenHendaTeamUpPL} != 1)) || ((${getPartyUpFlag(ziLiangName)} == 1) && (${shenHendaTeamUpZL} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${shenHendaTeamUpJL} != 1))`,
  locations: [shenHendaCityName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
