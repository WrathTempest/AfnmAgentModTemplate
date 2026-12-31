import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { exaltedMountainArmorPlus } from '../../../items/clothing/exaltedMountainArmor';
import { thousandYearBlade } from '../../../items/artefacts/thousandYearBlade';
import { CharacterDefinition } from '../../../../types/character';
import { meridianGoldshard } from '../../../items/material/meridianGoldshard';
import { transportSwordMap } from '../../../items/mount/transportSword';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { bifangFlameQuestInteraction } from '../interactions/bifangFlameQuestInteraction';
import { piLipCraftingInteraction2 } from '../interactions/craftingInteraction';
import { gifts2 } from '../interactions/gifts2';
import { interaction2Late } from '../interactions/interaction2Late';
import { piLipShopII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip2Late, piLip3EarlyMonth } from '../piLipFlags';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';

export const piLip2LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip2Late,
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
          weapon: 30,
        },
      },
    },
  ],
  talkInteraction: [interaction2Late, bifangFlameQuestInteraction],
  shopInteraction: [piLipShopII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  craftingInteraction: [piLipCraftingInteraction2],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      piLip3EarlyMonth,
      `"Hey, {forename}. You want to help me break through? I feel slightly embarrassed at how far ahead of me you are, and I certainly wouldn't mind the help. I just need a meridian goldshard. Finding one of those goldwalkers has proven quite the challenge! Would you be able to help me with that?"`,
      [
        {
          item: {
            name: meridianGoldshard.name,
          },
          amount: 1,
        },
      ],
    ),
  ],
  encounters: [
    /*
    createResourceRequestEncounter(yuheHerb),
    createResourceRequestEncounter(oceanNephrite),
    createResourceRequestEncounter(coldIron),
    createResourceRequestEncounter(netherJade),
    */
    createAutomatedCombatantEncounter('meridianOpening'),
    ...createRealmCraftingRequestEncounters('meridianOpening'),
    //createFlareRequestEncounter(),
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
