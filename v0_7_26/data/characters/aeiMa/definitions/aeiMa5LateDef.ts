import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  fifthMountainName,
  luYuShanEastUpperPassName,
  northernExpanseName,
  purityCaveName,
  researchCampName,
  rogueTradeHubName,
  shenHendaCityName,
  spiritOreMineName,
  xiDianOutpostRuinsName,
} from '../../../locations/locationNames';
import { aeiMa5Late } from '../aeiMaFlags';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { soaringDisksUV } from '../../../items/mount/soaringDisks';
import { guardianStar } from '../../../techniques/celestial/3/guardianStar';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { dawnTalismanV } from '../../../items/talisman/dawnTalisman';
import { twilightTalismanII } from '../../../items/talisman/twilightTalisman';
import { sinsOfTheFatherInteraction } from '../interactions/sinsOfTheFatherInteraction';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import { interaction5Early } from '../interactions/interaction5Early';
import { gifts5 } from '../interactions/gifts5';
import { aeiMa5LateEncounters } from '../encounters/aeiMa5LateEncounter';
import { luYuShanCenter2 } from '../../../locations/pillarCreation/luYuShanLocations/luYuShanCenter2';
import { luYuShanCenter1 } from '../../../locations/pillarCreation/luYuShanLocations/luYuShanCenter1';

export const aeiMa5LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa5Late,
  realm: 'pillarCreation',
  realmProgress: 'Late',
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
          celestial: 800,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction5Early, sinsOfTheFatherInteraction],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa5LateEncounters,

    // mine
    createMinePathingEvent('pillarCreation', 'Late'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: researchCampName,
          duration: { min: 1, max: 1 },
        },
        {
          location: luYuShanEastUpperPassName,
          duration: { min: 1, max: 1 },
        },
        {
          location: luYuShanCenter2.name,
          duration: { min: 1, max: 1 },
        },
        {
          location: purityCaveName,
          duration: { min: 1, max: 1 },
        },
        {
          location: luYuShanCenter1.name,
          duration: { min: 1, max: 1 },
        },
        {
          location: rogueTradeHubName,
          duration: { min: 1, max: 1 },
        },
        {
          location: northernExpanseName,
          duration: { min: 1, max: 1 },
        },
        {
          location: lowerYanshiYunIsland.name,
          duration: { min: 1, max: 1 },
        },
        {
          location: shenHendaCityName,
          duration: { min: 1, max: 1 },
        },
        {
          location: fifthMountainName,
          duration: { min: 1, max: 1 },
        },
        {
          location: xiDianOutpostRuinsName,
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
