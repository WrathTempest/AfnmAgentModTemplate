import { shieldTalismanPlusMap } from '../../../items/talisman/shieldTalisman';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  crossroadsName,
  heianForestName,
  liangTiaoVillageName,
  nineMountainSectName,
  shouPlainsName,
} from '../../../locations/locationNames';
import { tutorialCompleteMonth } from '../../../quests/questFlags';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction1Early } from '../interactions/interaction1Early';
import { gifts1 } from '../interactions/gifts1';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { aeiMa1EarlyEncounters } from '../encounters/aeiMa1EarlyEncounters';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { aeiMa1MidMonth } from '../aeiMaFlags';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';

export const aeiMa1EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: `(month - ${tutorialCompleteMonth}) >= 1`,
  realm: 'bodyForging',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        clothing: { name: vitalPlateI.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [sunrise, searingLance, moonStrike],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: shieldTalismanPlusMap.bodyForging.name }],
        artefacts: [{ name: bladeOfFirstMountain.name }],
        affinities: {
          celestial: 5,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction1Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('bodyForging', aeiMa1MidMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [...aeiMa1EarlyEncounters],
  locations: [
    {
      kind: 'wander',
      condition: `1`,
      route: [
        {
          location: crossroadsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: heianForestName,
          duration: { min: 1, max: 1 },
        },
        {
          location: crossroadsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: shouPlainsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
        {
          location: shouPlainsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: crossroadsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 2 },
        },
      ],
    },
  ],
  mount: transportSwordMap.bodyForging,
};
