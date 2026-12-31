import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { armouryCorePlusIII } from '../../../items/clothing/armouryCore';
import { CharacterDefinition } from '../../../../types/character';
import { remnantSaberIIIPlus } from '../../../items/artefacts/remnantSaber';
import { brilliantPalanquin } from '../../../items/mount/brilliantPalanquin';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeBerserkDrone } from '../../../techniques/weapon/3/forgeBerserkDrone';
import { bifangFlameQuestInteraction } from '../interactions/bifangFlameQuestInteraction';
import { piLipCraftingInteraction3 } from '../interactions/craftingInteraction';
import { gifts3 } from '../interactions/gifts3';
import { interaction3Breakthrough } from '../interactions/interaction3Breakthrough';
import { interaction3Early } from '../interactions/interaction3Early';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopIII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip3Early, piLip3MidMonth } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createEarlyAidBreakthroughInteraction } from '../utils/createEarlyAidBreakthroughInteraction';

export const piLip3EarlyDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip3Early,
  realm: 'qiCondensation',
  realmProgress: 'Early',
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
        artefacts: [{ name: remnantSaberIIIPlus.name }],
        affinities: {
          weapon: 50,
        },
      },
    },
  ],
  talkInteraction: [interaction3Early, bifangFlameQuestInteraction, metalAndBloodQuestInteraction],
  shopInteraction: [piLipShopIII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  craftingInteraction: [piLipCraftingInteraction3],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('qiCondensation', piLip3MidMonth),
  ],
  breakthroughInteraction: interaction3Breakthrough,
  encounters: [
    /*
    createResourceRequestEncounter(bloodIron),
    createResourceRequestEncounter(goldsand),
    createResourceRequestEncounter(deepCopper),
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
  mount: brilliantPalanquin,
};
