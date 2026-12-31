import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { exaltedMountainArmorPlus } from '../../../items/clothing/exaltedMountainArmor';
import { thousandYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { endlessDark } from '../../../techniques/celestial/2/endlessDark';
import { CompanionCharacterDefinition } from '../../../../types/character';
import {
  fallingStarObservatoryName,
  nineMountainSectName,
  spiritOreMineName,
  starDrapedPeakName,
} from '../../../locations/locationNames';
import { aeiMa2Late, aeiMa3EarlyMonth } from '../aeiMaFlags';
import { ancientArmourShardII, ancientArtefactShardII } from '../../../items/material/ancientShard';
import { sparInteraction } from '../interactions/sparInteraction';
import { createMinePathingEvent } from '../util/createMinePathingEvent';
import { interaction2Early } from '../interactions/interaction2Early';
import { createFlareRequestEncounter } from '../util/createFlareRequestEncounter';
import { createLootEvent } from '../util/createLootEvent';
import { gifts2 } from '../interactions/gifts2';
import { ancientHealingPillMap } from '../../../items/pills/combatPills/healingPill';
import { ancientRegenPillMap } from '../../../items/pills/combatPills/regenPill';
import { ancientFlaringPillMap } from '../../../items/pills/combatPills/flaringPill';
import { aeiMaChallengeInteraction } from '../interactions/challengeInteraction';
import { exaltedMountainCleaver } from '../../../items/mount/exaltedMountainCleaver';
import { aeiMa2LateEncounters } from '../encounters/aeiMa2LateEncounters';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { meridianCleansingNeedle } from '../../../items/breakthrough/meridianOpening';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';

export const aeiMa2LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: aeiMa2Late,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        clothing: { name: exaltedMountainArmorPlus.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [moonrise, endlessDark, moonrise, chillingRadiance],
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
          celestial: 30,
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
    createAidBreakthroughInteraction(
      aeiMa3EarlyMonth,
      `"Hey, {forename}. You want to help me break through? Well, what I need is a bunch of needles. Crafting them is so tedious, and I keep messing it up! So... Help a girl out?"`,
      [
        {
          item: {
            name: meridianCleansingNeedle.name,
          },
          amount: 10,
        },
      ],
    ),
  ],
  challengeInteraction: [aeiMaChallengeInteraction],
  encounters: [
    ...aeiMa2LateEncounters,

    // mine
    createMinePathingEvent('meridianOpening', 'Late'),
    createFlareRequestEncounter(),
    createLootEvent([ancientArmourShardII, ancientArmourShardII, ancientArmourShardII]),
    createLootEvent([ancientArtefactShardII, ancientArtefactShardII, ancientArtefactShardII]),
    createLootEvent([
      ancientHealingPillMap.meridianOpening,
      ancientHealingPillMap.meridianOpening,
      ancientHealingPillMap.meridianOpening,
    ]),
    createLootEvent([
      ancientRegenPillMap.meridianOpening,
      ancientRegenPillMap.meridianOpening,
      ancientRegenPillMap.meridianOpening,
    ]),
    createLootEvent([
      ancientFlaringPillMap.meridianOpening,
      ancientFlaringPillMap.meridianOpening,
      ancientFlaringPillMap.meridianOpening,
    ]),
  ],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: starDrapedPeakName,
          duration: { min: 2, max: 3 },
        },
        {
          location: fallingStarObservatoryName,
          duration: { min: 1, max: 2 },
        },
        {
          location: starDrapedPeakName,
          duration: { min: 1, max: 1 },
        },
        {
          location: fallingStarObservatoryName,
          duration: { min: 1, max: 1 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 1 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 2 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 2 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 2 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 1 },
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
