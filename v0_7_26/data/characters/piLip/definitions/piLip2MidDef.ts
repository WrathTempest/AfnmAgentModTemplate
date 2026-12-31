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
import { bifangFlameQuestInteraction } from '../interactions/bifangFlameQuestInteraction';
import { piLipCraftingInteraction2 } from '../interactions/craftingInteraction';
import { gifts2 } from '../interactions/gifts2';
import { interaction2Early } from '../interactions/interaction2Early';
import { piLipShopII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip2LateMonth, piLip2Mid } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createMidAidBreakthroughInteraction } from '../utils/createMidAidBreakthroughInteraction';

export const piLip2MidDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip2Mid,
  realm: 'meridianOpening',
  realmProgress: 'Middle',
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
          weapon: 25,
        },
      },
    },
  ],
  talkInteraction: [interaction2Early, bifangFlameQuestInteraction],
  shopInteraction: [piLipShopII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts2,
  craftingInteraction: [piLipCraftingInteraction2],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('meridianOpening', piLip2LateMonth),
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
