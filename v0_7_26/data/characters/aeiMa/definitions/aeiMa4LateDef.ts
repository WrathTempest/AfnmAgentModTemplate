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
import { aeiMa4Late, aeiMa5EarlyMonth } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { soaringDisksPlus } from '../../../items/mount/soaringDisks';
import { interaction4Early } from '../interactions/interaction4Early';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { dawnTalismanIV } from '../../../items/talisman/dawnTalisman';
import { aeiMa4LateEncounters } from '../encounters/aeiMa4LateEncounters';
import { gifts4 } from '../interactions/gifts4';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';
import { coreDemonPill } from '../../../items/breakthrough/coreDemonPill';

export const aeiMa4LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa4Late,
  realm: 'coreFormation',
  realmProgress: 'Late',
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
          celestial: 400,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction4Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  challengeInteraction: [aeiMaChallengeInteraction],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      aeiMa5EarlyMonth,
      `"Hey, {forename}. You want to help me break through? Well, I've been needing a few ${coreDemonPill.name}s to compress my core. Have you got any?"`,
      [
        {
          item: {
            name: coreDemonPill.name,
          },
          amount: 3,
        },
      ],
    ),
  ],
  encounters: [
    ...aeiMa4LateEncounters,

    // mine
    createMinePathingEvent('coreFormation', 'Late'),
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
          .filter((e) => e.realmProgress === 'Late')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
        {
          location: researchCampName,
          duration: { min: 1, max: 1 },
        },
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Late')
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
  mount: soaringDisksPlus,
};
