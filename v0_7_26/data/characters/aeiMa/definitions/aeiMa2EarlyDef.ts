import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { exaltedMountainArmorPlus } from '../../../items/clothing/exaltedMountainArmor';
import { thousandYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  gaoyuPlateauName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { aeiMa2Early, aeiMa2MidMonth } from '../aeiMaFlags';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction2Early } from '../interactions/interaction2Early';
import { interaction2Breakthrough } from '../interactions/interaction2Breakthrough';
import { gifts2 } from '../interactions/gifts2';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { exaltedMountainCleaver } from '../../../items/mount/exaltedMountainCleaver';
import { aeiMa2EarlyEncounters } from '../encounters/aeiMa2EarlyEncounters';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';

export const aeiMa2EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa2Early,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'veryhard',
        clothing: { name: exaltedMountainArmorPlus.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [sunrise, searingLance, moonStrike, searingLance],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        talismans: [{ name: shieldTalismanSMap.meridianOpening.name }],
        artefacts: [{ name: thousandYearBlade.name }],
        affinities: {
          celestial: 20,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  breakthroughInteraction: interaction2Breakthrough,
  talkInteraction: [interaction2Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('meridianOpening', aeiMa2MidMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa2EarlyEncounters,

    // mine
    createMinePathingEvent('meridianOpening', 'Early'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: gaoyuPlateauName,
          duration: { min: 1, max: 2 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 1 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 2 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
  ],
  // Aei Ma picks up an Exalted Mountain Cleaver at Meridian Opening. The
  // cleaver matches her restless streak better than a flying sword would:
  // visible from a distance, fast enough to chase spirit beast sightings,
  // and an unmistakable signal that she does not belong to any sect.
  mount: exaltedMountainCleaver,
};
