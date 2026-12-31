import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { armouryCorePlusIII } from '../../../items/clothing/armouryCore';
import { CharacterDefinition } from '../../../../types/character';
import { skyfallBowPlus } from '../../../items/artefacts/skyfallBow';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { brilliantPalanquinPlus } from '../../../items/mount/brilliantPalanquin';
import {
  mausoleumGateName,
  nineMountainSectName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeBerserkDrone } from '../../../techniques/weapon/3/forgeBerserkDrone';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { piLipCraftingInteraction3 } from '../interactions/craftingInteraction';
import { gifts3 } from '../interactions/gifts3';
import { interaction3Mid } from '../interactions/interaction3Mid';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopIII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip3Late, piLip4EarlyMonth } from '../piLipFlags';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';

export const piLip3LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip3Late,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        clothing: { name: armouryCorePlusIII.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              forgeBerserkDrone,
              forgeDancingSword,
              reinforceWeaponry,
              hammerFoe,
              reinforceWeaponry,
            ],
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
        talismans: [{ name: shieldTalismanSMap.qiCondensation.name }],
        artefacts: [{ name: skyfallBowPlus.name }],
        affinities: {
          weapon: 115,
        },
      },
    },
  ],
  talkInteraction: [interaction3Mid, metalAndBloodQuestInteraction],
  shopInteraction: [piLipShopIII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      piLip4EarlyMonth,
      `"Hey, {forename}. You want to help me break through? I feel slightly embarrassed at how far ahead of me you are, and I certainly wouldn't mind the help. I just need enough qi to form the last few droplets. Would you be able to help me with that?"`,
      [
        {
          item: {
            name: condensedQiElixirMap.qiCondensation.name,
          },
          amount: 9,
        },
      ],
    ),
  ],
  craftingInteraction: [piLipCraftingInteraction3],
  customInteractions: [teachCraftingActionInteraction],
  encounters: [
    /*
    createResourceRequestEncounter(bloodIron),
    createResourceRequestEncounter(dragoneyeGold),
    createResourceRequestEncounter(shimmeringCopperite),
    createResourceRequestEncounter(pureDragonJade),
    */
    createAutomatedCombatantEncounter('qiCondensation'),
    ...createRealmCraftingRequestEncounters('qiCondensation'),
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
          location: mausoleumGateName,
          duration: { min: 1, max: 2 },
        },
        {
          location: tombOfLuBuLinName,
          duration: { min: 1, max: 3 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 2 },
        },
        {
          location: shenHendaCityName,
          duration: { min: 1, max: 2 },
        },
        {
          location: tombOfLuBuLinName,
          duration: { min: 1, max: 3 },
        },
      ],
    },
  ],
  mount: brilliantPalanquinPlus,
};
