import { ashenBellVestments } from '../../../items/clothing/ashenBellVestments';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jingdiRoostName,
  mausoleumGateName,
  shenHendaCityName,
  sinnersPitName,
  spiritOreMineName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { aeiMa3Late, aeiMa4EarlyMonth } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction3Early } from '../interactions/interaction3Early';
import { gifts3 } from '../interactions/gifts3';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { chenmaiBell } from '../../../items/artefacts/chenmaiBell';
import { dawnTalismanIII } from '../../../items/talisman/dawnTalisman';
import { aeiMa3LateEncounters } from '../encounters/aeiMa3LateEncounters';

import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';
import { muKeyIIIPlus } from '../../../mysticalRegion/keys/muKey';
import { huoKeyIIIPlus } from '../../../mysticalRegion/keys/huoKey';
import { jinKeyIIIPlus } from '../../../mysticalRegion/keys/jinKey';
import { shuiKeyIIIPlus } from '../../../mysticalRegion/keys/shuiKey';
import { tuKeyIIIPlus } from '../../../mysticalRegion/keys/tuKey';

export const aeiMa3LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa3Late,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        craftingTraining: 0.8,
        difficulty: 'hard',
        clothing: { name: ashenBellVestments.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [sunrise, searingLance, chillingRadiance, dawningRage, lunarChill],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: dawnTalismanIII.name }],
        artefacts: [{ name: chenmaiBell.name }],
        affinities: {
          celestial: 120,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction3Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      aeiMa4EarlyMonth,
      `"Hey, {forename}. You want to help me break through? Well, I just need to get a good enchantment on my art, and for that I need to get into one of the harder mystical regions. You wouldn't happen to have a key for that, would you?"`,
      [
        {
          item: {
            name: muKeyIIIPlus.name,
          },
          alternates: [
            {
              name: tuKeyIIIPlus.name,
            },
            {
              name: shuiKeyIIIPlus.name,
            },
            {
              name: huoKeyIIIPlus.name,
            },
            {
              name: jinKeyIIIPlus.name,
            },
          ],
          amount: 1,
        },
      ],
    ),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa3LateEncounters,

    // mine
    createMinePathingEvent('qiCondensation', 'Late'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: jingdiRoostName,
          duration: { min: 1, max: 1 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: sinnersPitName,
          duration: { min: 1, max: 1 },
        },
        {
          location: tombOfLuBuLinName,
          duration: { min: 1, max: 1 },
        },
        {
          location: '',
          duration: { min: 1, max: 1 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 2 },
        },
      ],
    },
    {
      kind: 'static',
      location: shenHendaCityName,
      condition: sinsOfTheFatherInteraction.condition,
    },
  ],
  mount: transportSwordMap.qiCondensation,
};
