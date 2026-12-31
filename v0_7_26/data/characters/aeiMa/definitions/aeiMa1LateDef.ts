import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  crystalShoreName,
  nineMountainSectName,
  spiritWellName,
} from '../../../locations/locationNames';
import { aeiMa1Late, aeiMa2EarlyMonth } from '../aeiMaFlags';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { sparInteraction } from '../interactions/sparInteraction';
import { interaction1Early } from '../interactions/interaction1Early';
import { fleshAnnihalationPill } from '../../../items/breakthrough/bodyForgingPill';
import { gifts1 } from '../interactions/gifts1';
import { shieldTalismanPlusMap } from '../../../items/talisman/shieldTalisman';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { aeiMa1LateEncounters } from '../encounters/aeiMa1LateEncounters';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';

export const aeiMa1LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa1Late,
  realm: 'bodyForging',
  realmProgress: 'Late',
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
          celestial: 15,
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
    createAidBreakthroughInteraction(
      aeiMa2EarlyMonth,
      `"Hey, {forename}. You want to help me break through? I've completed two forgings and gathered the infusion reagent for my third. All I need now is a <itm>${fleshAnnihalationPill.name}</itm> to finish preparing for <name>Sparkling Body</name>. My crafting skill is... lacking. Could you make one for me?"`,
      [
        {
          item: {
            name: fleshAnnihalationPill.name,
          },
          amount: 1,
        },
      ],
    ),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [...aeiMa1LateEncounters],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: spiritWellName,
          duration: { min: 1, max: 2 },
        },
        {
          location: crystalShoreName,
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
