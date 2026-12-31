import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { armouryCorePlusIII } from '../../../items/clothing/armouryCore';
import { CharacterDefinition } from '../../../../types/character';
import { remnantSaberIIIPlus } from '../../../items/artefacts/remnantSaber';

import { brilliantPalanquin } from '../../../items/mount/brilliantPalanquin';
import {
  mausoleumGateName,
  nineMountainSectName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { forgeBerserkDrone } from '../../../techniques/weapon/3/forgeBerserkDrone';
import { piLipCraftingInteraction3 } from '../interactions/craftingInteraction';
import { gifts3 } from '../interactions/gifts3';
import { interaction3Mid } from '../interactions/interaction3Mid';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopIII } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip3LateMonth, piLip3Mid } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createMidAidBreakthroughInteraction } from '../utils/createMidAidBreakthroughInteraction';

export const piLip3MidDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip3Mid,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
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
          weapon: 80,
        },
      },
    },
  ],
  talkInteraction: [interaction3Mid, metalAndBloodQuestInteraction],
  shopInteraction: [piLipShopIII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  craftingInteraction: [piLipCraftingInteraction3],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('qiCondensation', piLip3LateMonth),
  ],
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
  mount: brilliantPalanquin,
};
