import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { exaltedMountainArmorPlus } from '../../../items/clothing/exaltedMountainArmor';
import { thousandYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { CharacterDefinition } from '../../../../types/character';
import { transportSwordMap } from '../../../items/mount/transportSword';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { piLipCraftingInteraction2 } from '../interactions/craftingInteraction';
import { gifts2 } from '../interactions/gifts2';
import { interaction2Breakthrough } from '../interactions/interaction2Breakthrough';
import { interaction2Early } from '../interactions/interaction2Early';
import { piLipShopII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip2Early, piLip2MidMonth } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createEarlyAidBreakthroughInteraction } from '../utils/createEarlyAidBreakthroughInteraction';

export const piLip2EarlyDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip2Early,
  realm: 'meridianOpening',
  realmProgress: 'Early',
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
            techniques: [forgeDancingSword, reinforceWeaponry, hammerFoe, reinforceWeaponry],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        rotationOverrides: [],
        drops: [],
        talismans: [{ name: shieldTalismanSMap.meridianOpening.name }],
        artefacts: [{ name: thousandYearBlade.name }],
        affinities: {
          weapon: 20,
        },
      },
    },
  ],
  breakthroughInteraction: interaction2Breakthrough,
  talkInteraction: [interaction2Early],
  shopInteraction: [piLipShopII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  craftingInteraction: [piLipCraftingInteraction2],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('meridianOpening', piLip2MidMonth),
  ],
  encounters: [
    /*
    createResourceRequestEncounter(yuheHerb),
    createResourceRequestEncounter(oceanNephrite),
    createResourceRequestEncounter(coldIron),
    */
    createAutomatedCombatantEncounter('bodyForging'),
    ...createRealmCraftingRequestEncounters('bodyForging'),
  ],
  locations: [
    {
      kind: 'wander',
      condition: `1`,
      route: [
        {
          location: nineMountainSectName,
          duration: { min: 2, max: 4 },
        },
        {
          location: herbGardenName,
          duration: { min: 1, max: 2 },
        },
        {
          location: nineMountainSectName,
          duration: { min: 1, max: 3 },
        },
        {
          location: spiritOreMineName,
          duration: { min: 1, max: 2 },
        },
      ],
    },
  ],
  mount: transportSwordMap.meridianOpening,
};
