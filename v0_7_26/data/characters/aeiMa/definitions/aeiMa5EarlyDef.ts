import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  easternLuYuShanPassName,
  fifthMountainName,
  gateOfSlaughterName,
  researchCampName,
  shenHendaCityName,
  spiritOreMineName,
  westernLuYuShanPassName,
} from '../../../locations/locationNames';
import { aeiMa5Early, aeiMa5MidMonth } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { soaringDisksUV } from '../../../items/mount/soaringDisks';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { dawnTalismanV } from '../../../items/talisman/dawnTalisman';
import { twilightTalismanII } from '../../../items/talisman/twilightTalisman';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { aeiMa5EarlyEncounters } from '../encounters/aeiMa5EarlyEncounter';
import { gifts5 } from '../interactions/gifts5';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { interaction5Early } from '../interactions/interaction5Early';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';

export const aeiMa5EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa5Early,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        craftingTraining: 0.9,
        difficulty: 'hard',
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
              deepenShadows,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: dawnTalismanV.name }, { name: twilightTalismanII.name }],
        artefacts: [{ name: yichanVoulgePlus.name }],
        affinities: {
          celestial: 550,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: [interaction5Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  challengeInteraction: [aeiMaChallengeInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('pillarCreation', aeiMa5MidMonth),
  ],
  encounters: [
    ...aeiMa5EarlyEncounters,

    // mine
    createMinePathingEvent('pillarCreation', 'Early'),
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
          location: easternLuYuShanPassName,
          duration: { min: 1, max: 1 },
        },
        {
          location: westernLuYuShanPassName,
          duration: { min: 1, max: 1 },
        },
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Late')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
        {
          location: researchCampName,
          duration: { min: 1, max: 1 },
        },
        {
          location: fifthMountainName,
          duration: { min: 1, max: 1 },
        },
        {
          location: shenHendaCityName,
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
  // Aei Ma upgrades her Soaring Disks at Pillar Creation to the U (V)
  // variant: the realm above her standard disks. Same wind-in-the-face
  // feel, faster top speed, and the upgrade keeps her ahead of whatever is
  // chasing her next.
  mount: soaringDisksUV,
};
