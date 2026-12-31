import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { exaltedMountainArmorPlus } from '../../../items/clothing/exaltedMountainArmor';
import { thousandYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { moonStrike } from '../../../techniques/celestial/1/moonStrike';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  nineMountainSectName,
  spiritOreMineName,
  theAscentName,
} from '../../../locations/locationNames';
import { aeiMa2LateMonth, aeiMa2Mid } from '../aeiMaFlags';
import { searingLance } from '../../../techniques/celestial/1/searingLance';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction2Early } from '../interactions/interaction2Early';
import { createFlareRequestEncounter } from '../util/createFlareRequestEncounter';
import { gifts2 } from '../interactions/gifts2';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { exaltedMountainCleaver } from '../../../items/mount/exaltedMountainCleaver';
import { aeiMa2MidEncounters } from '../encounters/aeiMa2MidEncounters';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';

export const aeiMa2MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa2Mid,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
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
          celestial: 25,
        },
        rotationOverrides: [],
        drops: [],
      },
    },
  ],
  talkInteraction: [interaction2Early],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('meridianOpening', aeiMa2LateMonth),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa2MidEncounters,

    // mine
    createMinePathingEvent('meridianOpening', 'Middle'),
    createFlareRequestEncounter(),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: theAscentName,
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
