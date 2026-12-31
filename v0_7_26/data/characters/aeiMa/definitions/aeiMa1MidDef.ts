import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  ancestralBarrowsName,
  deepHeianForestName,
  liangTiaoVillageName,
  lingyuMoorName,
  nineMountainSectName,
} from '../../../locations/locationNames';
import { aeiMa1LateMonth, aeiMa1Mid } from '../aeiMaFlags';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction1Early } from '../interactions/interaction1Early';
import { gifts1 } from '../interactions/gifts1';
import { shieldTalismanPlusMap } from '../../../items/talisman/shieldTalisman';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { aeiMa1MidEncounters } from '../encounters/aeiMa1MidEncounters';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';

export const aeiMa1MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa1Mid,
  realm: 'bodyForging',
  realmProgress: 'Middle',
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
          celestial: 10,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction1Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  aidBreakthroughInteraction: [createMidAidBreakthroughInteraction('bodyForging', aeiMa1LateMonth)],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [...aeiMa1MidEncounters],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: ancestralBarrowsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
        {
          location: lingyuMoorName,
          duration: { min: 1, max: 1 },
        },
        {
          location: liangTiaoVillageName,
          duration: { min: 1, max: 1 },
        },
        {
          location: ancestralBarrowsName,
          duration: { min: 1, max: 1 },
        },
        {
          location: deepHeianForestName,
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
