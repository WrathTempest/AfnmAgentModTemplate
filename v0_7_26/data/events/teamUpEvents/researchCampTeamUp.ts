//everyone interaction

import { GameEvent, TriggeredEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { researchCampName } from '../../locations/locationNames';
import {
  researchTeamUpAM,
  researchTeamUpJL,
  researchTeamUpLG,
  researchTeamUpPL,
  researchTeamUpZL,
} from './teamUpFlags';

const researchCampTeamUp: GameEvent = {
  location: researchCampName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${researchTeamUpZL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'startled',
              text: `"This place feels like a miracle... Coming from poor towns and villages, to this, this feat of human cooperation is awe inspiring. These people have backers and are powerful of course, but this is the power and assurance I'd love to see one day around the world. For <i>anyone</i>."`,
            },
            {
              kind: 'flag',
              flag: researchTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `researchCampWZiLiang`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"Hopefully what that Chenmai lady said is truly what will happen in the future..."`,
            },
            {
              kind: 'text',
              text: `Following behind ${ziLiangName}, you head deeper into the camp.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${researchTeamUpLG} != 1))`,
          children: [
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'weary',
              text: `"I can't say I'm in love with this horrid atmosphere, but even I hold respect for the work they do. Their total fixation on nothing but the past and these ruins however, is not to my standard."`,
            },
            {
              kind: 'flag',
              flag: researchTeamUpLG,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `researchCampWLingxiGian`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Even some of my own findings about ancient formations have been initially sourced from some of their research. I'd much rather it be done in the city though, there are transport seals for a reason."`,
            },
            {
              kind: 'text',
              text: `Wryly grinning at ${lingxiGianName}, you continue further into the camp.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${researchTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Jiaohua scans the rows of research tents, her gaze lingering on the instrument cases stacked outside the main pavilion.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"I have written to this camp three times requesting researchers for the tomb survey. Three times they declined, citing 'misaligned research priorities.'" Her jaw tightens. "Their lead scholar would rather catalogue spirit fluctuations in sand dunes than study the formation network of the most recent ascender."`,
            },
            {
              kind: 'flag',
              flag: researchTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `researchCampWJiaohuaLin`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Their equipment is excellent, though. Those resonance tools would cut weeks off my mapping work." She turns to you. "Let us see if anyone here can be persuaded in person. I am more convincing face to face."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${researchTeamUpAM} != 1))`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"This is just the place I'd hope to find myself at. Look at all these people, their research helping advance and protect people. Be it direct or indirect, helping here <i>does</i> have an effect in the larger scheme."`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Not only can I feel fulfillment in that regard, but this is such a treacherous land to place a camp such as this!"`,
            },
            {
              kind: 'flag',
              flag: researchTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `researchCampWAeiMa`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `"Just think of all the beasts we can temper ourselves on {forename}! And I can even sense from here some truly shocking fluctuations of power deeper in the desert. I can't wait to find and take down whatever that may be!"`,
            },
            {
              kind: 'text',
              text: `${aeiMaName} is already moving ahead of you, eyes fixed on the horizon past the camp's outermost tents.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1) && (${researchTeamUpPL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              text: `"Is this heaven {forename}...? Look at these tools, you can hardly find these even in the city! Everyone has that glint {forename}, you know, in their <i>eyes</i>. They're so focused they hardly notice us!"`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"The research, just what could it be... I have to find out, maybe it can help resolve some of my own questions about my path!"`,
            },
            {
              kind: 'flag',
              flag: researchTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `researchCampWPiLip`,
            },
            {
              kind: 'text',
              text: `${piLipName} continues snapping his head back and forth as you pass tents, craning to peer at every tool and contraption within reach.`,
            },
          ],
        },
      ],
    },
  ],
};

export const researchCampTeamUpTrigger: TriggeredEvent = {
  event: researchCampTeamUp,
  name: 'researchCampTeamUpTrigger',
  trigger: `((${getPartyUpFlag(ziLiangName)} == 1) && (${researchTeamUpZL} != 1)) || ((${getPartyUpFlag(lingxiGianName)} == 1) && (${researchTeamUpLG} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${researchTeamUpJL} != 1)) || ((${getPartyUpFlag(aeiMaName)} == 1) && (${researchTeamUpAM} != 1)) || ((${getPartyUpFlag(piLipName)} == 1) && (${researchTeamUpPL} != 1))`,
  locations: [researchCampName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
