// aei ma interaction - pi lip interaction - zi liang interaction - jiaohua lin interaction

import { GameEvent, TriggeredEvent } from '../../../types/event';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { crystalShoreName } from '../../locations/locationNames';
import {
  crystalShoreTeamUpAM,
  crystalShoreTeamUpJL,
  crystalShoreTeamUpPL,
  crystalShoreTeamUpZL,
} from './teamUpFlags';

const crystalShoreTeamUp: GameEvent = {
  location: crystalShoreName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${crystalShoreTeamUpAM} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Steam curls off the lake's surface in thick ribbons. ${aeiMaName} is ahead of you, peering over the bank with both hands on her knees.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'startled',
              text: `"You're telling me cultivators actually swim in that? Without their skin falling off?"`,
            },
            { kind: 'pose', character: aeiMaName, pose: 'smiling' },
            {
              kind: 'text',
              text: `She turns back with a wide grin.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"I want to try."`,
            },
            {
              kind: 'text',
              text: `You remind her about the resistance conditioning: the pill, the bubbling pool at the far end of the beach, the long process before anyone touches the lake itself.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Right, right. The pill." She doesn't look remotely discouraged. "Then we should get started. I am not missing out on this."`,
            },
            {
              kind: 'flag',
              flag: crystalShoreTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `crystalShoreWAeiMa`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1) && (${crystalShoreTeamUpPL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `${piLipName} crouches at the water's edge, studying the pale crystal formations that crust the stone where the heat has cooled. His hand hovers just above the surface without touching.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'examining',
              text: `"These mineral deposits... the qi-rich water leaves them behind as it cools at the shore. See how they layer? Each line is a season."`,
            },
            {
              kind: 'text',
              text: `He traces the air above the crystal clusters, following a seam with one finger.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'thoughtful',
              text: `"If I could work this material into an automaton's joint housing, the heat resistance alone would be remarkable. I wonder if the old fisherwoman would let me collect a few samples. Politely, of course."`,
            },
            {
              kind: 'flag',
              flag: crystalShoreTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `crystalShoreWPiLip`,
            },
            {
              kind: 'text',
              text: `He straightens up, brushing dust from his knees, and you leave him to his calculations as you continue forward.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${crystalShoreTeamUpZL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `${ziLiangName} says nothing for a moment, watching two distant figures haul a net in from the shallows. The steam obscures them until a gust clears the air.`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'thoughtful',
              text: `"I've come through here a few times on circuit. The fishers work this lake year-round, whatever the season, whatever the beast count. There are things in those depths that would end most cultivators."`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"But they keep working. They pass the recipe to anyone who asks, no questions. That is the Feiteng creed." He glances at you. "That kind of courage, without a title, without a sect, it means more to me than anything written in those sect manuals."`,
            },
            {
              kind: 'flag',
              flag: crystalShoreTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `crystalShoreWZiLiang`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${crystalShoreTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Jiaohua kneels at the waterline where the crystal deposits meet the lake's surface. Steam rolls past her shoulders and dampens the front of her robe. She holds one hand flat above the water, palm down, and a thin silver glow pools against her skin.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"The qi saturation here is unusual. The water carries both solar and lunar traces in near-equal measure. Most natural sources lean one way or the other." She draws her hand back and studies the faint condensation on her fingers. "This balance is what produces the crystal formations. The deposits are a byproduct of the two energies neutralizing at the shore boundary."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `She stands and wipes her hand on her sleeve. "The Lin observatory has nothing like this. Our celestial pools are artificially maintained. This occurs on its own." She looks at you. "If the local residents understood what they were sitting on, {forename}, the noble houses would have claimed this shore decades ago."`,
            },
            {
              kind: 'flag',
              flag: crystalShoreTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `crystalShoreWJiaohuaLin`,
            },
          ],
        },
      ],
    },
  ],
};

export const crystalShoreTeamUpTrigger: TriggeredEvent = {
  event: crystalShoreTeamUp,
  name: 'crystalShoreTeamUpTrigger',
  trigger: `((${getPartyUpFlag(aeiMaName)} == 1) && (${crystalShoreTeamUpAM} != 1)) || ((${getPartyUpFlag(piLipName)} == 1) && (${crystalShoreTeamUpPL} != 1)) || ((${getPartyUpFlag(ziLiangName)} == 1) && (${crystalShoreTeamUpZL} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${crystalShoreTeamUpJL} != 1))`,
  locations: [crystalShoreName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
