import { ashenBellVestments } from '../../../items/clothing/ashenBellVestments';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  jingdiRiseName,
  mausoleumGateName,
  shenHendaCityName,
  spiritOreMineName,
  tombOfLuBuLinName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { aeiMa3LateMonth, aeiMa3Mid } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction3Early } from '../interactions/interaction3Early';
import { gifts3 } from '../interactions/gifts3';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { twilightTalismanII } from '../../../items/talisman/twilightTalisman';
import { skyfallBow } from '../../../items/artefacts/skyfallBow';
import { aeiMa3MidEncounters } from '../encounters/aeiMa3MidEncounters';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';

export const aeiMa3MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa3Mid,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  stats: [
    {
      condition: '1',
      stats: {
        craftingTraining: 0.7,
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
        talismans: [{ name: twilightTalismanII.name }],
        artefacts: [{ name: skyfallBow.name }],
        affinities: {
          celestial: 80,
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
    createMidAidBreakthroughInteraction('qiCondensation', aeiMa3LateMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa3MidEncounters,

    // mine
    createMinePathingEvent('qiCondensation', 'Middle'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: jingdiRiseName,
          duration: { min: 1, max: 1 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: valleyOfHungrySoulsName,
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
