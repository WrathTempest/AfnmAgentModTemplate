//pi lip interaction - zi liang interaction - aei ma interaction - jiaohua lin interaction

import { GameEvent, TriggeredEvent } from '../../../types';
import { getPartyUpFlag } from '../../../util/getPartyUpFlag';
import { aeiMaName } from '../../characters/aeiMa/aeiMaFlags';
import { tidaoFengName } from '../../characters/characterNames';
import { jiaohuaLinName } from '../../characters/jiaohuaLin/jiaohuaLinFlags';
import { piLipName } from '../../characters/piLip/piLipFlags';
import { ziLiangName } from '../../characters/ziLiang/ziLiangFlags';
import { liangTiaoVillageName, nineMountainSectName } from '../../locations/locationNames';
import {
  liangTiaoTeamUpAM,
  liangTiaoTeamUpJL,
  liangTiaoTeamUpPL,
  liangTiaoTeamUpZL,
} from './teamUpFlags';

const liangTiaoTeamUp: GameEvent = {
  location: liangTiaoVillageName,
  steps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `((${getPartyUpFlag(aeiMaName)} == 1) && (${liangTiaoTeamUpAM} != 1))`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'thoughtful',
              text: `"So this is the place you grew up {forename}? What a quiet little place."`,
            },
            {
              kind: 'text',
              text: `You tell Aei Ma how you survived ${tidaoFengName}'s tribulation lightning, only for the elder to carry you off to the sect and demand you repay her for it.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'startled',
              text: `"No way!? You were struck by heavenly tribulation lightning before you even started cultivation, and you lived?? That's amazing!"`,
            },
            {
              kind: 'flag',
              flag: liangTiaoTeamUpAM,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `liangTiaoWAeiMa`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"What a wild start to an adventure. I just hope that doesn't happen often, everyone seems so quaint and kind."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(piLipName)} == 1) && (${liangTiaoTeamUpPL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: piLipName,
              pose: 'pointing',
              text: `"What a scenic and comfortable village. I've seen plenty of places and some have it worse than others, so it is nice to see a place like this."`,
            },
            {
              kind: 'speech',
              character: piLipName,
              pose: 'smiling',
              text: `"And it seems the villagers aren't leery of our presence, probably thanks to the ${nineMountainSectName} being close enough to provide aid. You grew up in a great place, {forename}."`,
            },
            {
              kind: 'flag',
              flag: liangTiaoTeamUpPL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `liangTiaoWPiLip`,
            },
            {
              kind: 'text',
              text: `With a complex look on ${piLipName}'s face, somewhat wistful and with a hint of grief, you continue forward as you were.`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(ziLiangName)} == 1) && (${liangTiaoTeamUpZL} != 1))`,
          children: [
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"Its always nice to visit ${liangTiaoVillageName}. To grow up here is blessing."`,
            },
            {
              kind: 'text',
              text: `${ziLiangName} is interrupted as some children run up and gossip a bit with him before running off and waving.`,
            },
            {
              kind: 'flag',
              flag: liangTiaoTeamUpZL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `liangTiaoWZiLiang`,
            },
            {
              kind: 'speech',
              character: ziLiangName,
              pose: 'smiling',
              text: `"This is the kind of thing you love to see. In time, I hope to bring this joy and peace to any village I visit {forename}."`,
            },
          ],
        },
        {
          condition: `((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${liangTiaoTeamUpJL} != 1))`,
          children: [
            {
              kind: 'text',
              text: `Jiaohua stands at the edge of the village path, taking in the low houses, the vegetable plots, the chickens scratching in the dirt. A child darts past her ankles and she steps aside, watching it go.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"This is where you grew up." She says it as a statement, not a question. Her gaze moves across the nearest rooftops, the patched thatch, the wooden shutters with their peeling paint. "The Lin estate has guest quarters larger than most of these homes."`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"And yet your foundation is solid. Your meridian structure is clean." She turns to you. "Whatever this place gave you, {forename}, it was enough. Most noble-born disciples with every resource at their disposal cannot say the same."`,
            },
            {
              kind: 'flag',
              flag: liangTiaoTeamUpJL,
              value: `1`,
              global: true,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: `liangTiaoWJiaohuaLin`,
            },
          ],
        },
      ],
    },
  ],
};

export const liangTiaoTeamUpTrigger: TriggeredEvent = {
  event: liangTiaoTeamUp,
  name: 'liangTiaoTeamUpTrigger',
  trigger: `((${getPartyUpFlag(aeiMaName)} == 1) && (${liangTiaoTeamUpAM} != 1)) || ((${getPartyUpFlag(piLipName)} == 1)  && (${liangTiaoTeamUpPL} != 1)) || ((${getPartyUpFlag(ziLiangName)} == 1) && (${liangTiaoTeamUpZL} != 1)) || ((${getPartyUpFlag(jiaohuaLinName)} == 1) && (${liangTiaoTeamUpJL} != 1))`,
  locations: [liangTiaoVillageName],
  screens: ['location'],
  resetMonths: {
    min: 2,
    max: 4,
  },
  usesCooldown: true,
};
