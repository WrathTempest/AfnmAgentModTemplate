import { ashenBellVestments } from '../../../items/clothing/ashenBellVestments';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jiaoRestStopName,
  mountainviewPassName,
  northernRoadName,
  shenHendaCityName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { aeiMa3Early, aeiMa3MidMonth } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction3Early } from '../interactions/interaction3Early';
import { interaction3Breakthrough } from '../interactions/interaction3Breakthrough';
import { gifts3 } from '../interactions/gifts3';
import { shieldTalismanMap } from '../../../items/talisman/shieldTalisman';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { aeiMa3EarlyEncounters } from '../encounters/aeiMa3EarlyEncounters';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';

export const aeiMa3EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa3Early,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        craftingTraining: 0.6,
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
        talismans: [{ name: shieldTalismanMap.qiCondensation.name }],
        artefacts: [{ name: skyfallBow.name }],
        affinities: {
          celestial: 50,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction3Breakthrough,
  talkInteraction: [interaction3Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('qiCondensation', aeiMa3MidMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa3EarlyEncounters,

    // mine
    createMinePathingEvent('qiCondensation', 'Early'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: mountainviewPassName,
          duration: { min: 1, max: 1 },
        },
        {
          location: northernRoadName,
          duration: { min: 1, max: 1 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 1 },
        },
        {
          location: northernRoadName,
          duration: { min: 1, max: 1 },
        },
        {
          location: mountainviewPassName,
          duration: { min: 1, max: 1 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 1 },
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
