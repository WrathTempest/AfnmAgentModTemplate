//pi lip has interaction here - lingxi interaction - lin interaction

import { LocationEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { bifangFlameQuestGiven, piLipName } from '../../characters/piLip/piLipFlags';
import { bifangTeamUpJL, bifangTeamUpLG, bifangTeamUpPL } from './teamUpFlags';

export const bifangTeamUp: LocationEvent = {
  rarity: 'qitouched',
  condition: `((${getPartyUpFlag(piLipName)} == 1) && (${bifangTeamUpPL} != 1) && (${bifangFlameQuestGiven} == 1)) || ((${getPartyUpFlag(lingxiGianName)} == 1) && (${bifangTeamUpLG} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${bifangTeamUpJL} != 1))`,
  event: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(lingxiGianName)} == 1) && (${bifangTeamUpLG} != 1))`,
          children: [
            {
              kind: 'text',
              text: `The heat is intense and the surroundings are partially obscured by the boiling depth's bubbles. Whilst examining your surroundings you hear ${lingxiGianName} approach.`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"A silent and isolated place, what a rarity. Without these ever present beasts, this would be an excellent place to improve my refining."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'smug',
              text: `"The pressure from this corpse is nothing to me of course, but the closer you get the greater it becomes. This must've been quite the figure before its passing."`,
            },
            {
              kind: 'speech',
              character: lingxiGianName,
              pose: 'thoughtful',
              text: `"Additionally, I can feel these flames aren't ordinary... I wonder how much more they change the closer you get."`,
            },
            {
              kind: 'flag',
              flag: bifangTeamUpLG,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `bifangWLingxiGian`,
            },
            {
              kind: 'text',
              text: `With a rare look of interest on her face, ${lingxiGianName} proceeds forward, pulling you onwards.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1) && (${bifangTeamUpPL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `The heat is intense and the surroundings are partially obscured by the boiling depth's bubbles. Whilst examining your surroundings you hear ${piLipName} approach.`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'startled',
              text: `"What stunning pressure and heat! I know I requested a flame from here, but I never would have guessed it was this intense."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'serious',
              text: `"I have a new understanding of the lengths you go {forename}..."`,
            },
            {
              kind: 'flag',
              flag: bifangTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `bifangWPiLip`,
            },
            {
              kind: 'approval',
              character: piLipName,
              amount: `1`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${bifangTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `The heat hits you in layers, thick and wet, and the steam from the boiling depths below blurs the far edges of the path. Jiaohua stops beside you and pushes damp hair from her face, her eyes narrowing at the corpse in the distance.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"The qi density here is remarkable. Not the raw output, that is just heat, but the layering. Can you feel how the fire qi sits beneath the ambient celestial currents? The corpse is acting as a formation anchor even in death."`,
            },
            {
              kind: 'flag',
              flag: bifangTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `bifangWJiaohuaLin`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"The noble houses have studied sites like this for decades and produced nothing useful. The problem is they send cultivators who understand power, not structure." She wipes condensation from her sleeve. "Let us keep moving. I want to see how the qi layering changes closer to the source."`,
            },
          ],
        },
      ],
    },
  ],
};
