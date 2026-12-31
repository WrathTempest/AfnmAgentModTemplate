import { ashenBellVestmentsIV } from '../../../items/clothing/ashenBellVestments';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  gateOfSlaughterName,
  researchCampName,
  shenHendaCityName,
} from '../../../locations/locationNames';
import { aeiMa4LateMonth, aeiMa4Mid } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { soaringDisks } from '../../../items/mount/soaringDisks';
import { interaction4Early } from '../interactions/interaction4Early';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { aeiMa4MiddleEncounters } from '../encounters/aeiMa4MiddleEncounters';
import { dawnTalismanIV } from '../../../items/talisman/dawnTalisman';
import { gifts4 } from '../interactions/gifts4';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';

export const aeiMa4MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa4Mid,
  realm: 'coreFormation',
  realmProgress: 'Middle',
  stats: [
    {
      condition: '1',
      stats: {
        craftingTraining: 0.9,
        difficulty: 'hard',
        clothing: { name: ashenBellVestmentsIV.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              guardianStar,
              sunrise,
              searingLance,
              chillingRadiance,
              dawningRage,
              lunarChill,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: dawnTalismanIV.name }],
        artefacts: [{ name: chenmaiBellPlus.name }],
        affinities: {
          celestial: 300,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction4Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('coreFormation', aeiMa4LateMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa4MiddleEncounters,

    // mine
    createMinePathingEvent('coreFormation', 'Middle'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: gateOfSlaughterName,
          duration: { min: 1, max: 1 },
        },
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Middle')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
        {
          location: researchCampName,
          duration: { min: 1, max: 1 },
        },
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Middle')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
        {
          location: researchCampName,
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
  // Aei Ma swaps to Soaring Disks at Core Formation. The disks are the
  // fastest mass-produced mount in the realm and match her wanderlust:
  // small, hard to ride for anyone else, and built for chasing whatever is
  // over the next ridge.
  mount: soaringDisks,
};
