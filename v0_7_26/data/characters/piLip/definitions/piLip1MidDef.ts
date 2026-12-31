import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CharacterDefinition } from '../../../../types/character';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { transportSwordMap } from '../../../items/mount/transportSword';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { piLipCraftingInteraction1 } from '../interactions/craftingInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { gifts1 } from '../interactions/gifts1';
import { interaction1Early } from '../interactions/interaction1Early';
import { piLipShopI } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { unlockShopInteraction } from '../interactions/unlockShopInteraction';
import { piLip1LateMonth, piLip1Mid } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createMidAidBreakthroughInteraction } from '../utils/createMidAidBreakthroughInteraction';

export const piLip1MidDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip1Mid,
  realm: 'bodyForging',
  realmProgress: 'Middle',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'mediumhard',
        clothing: { name: vitalPlateI.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [forgeDancingSword, reinforceWeaponry, hammerFoe],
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
        artefacts: [{ name: bladeOfFirstMountain.name }],
        talismans: [{ name: shieldTalismanSMap.bodyForging.name }],
        affinities: {
          weapon: 10,
        },
      },
    },
  ],
  talkInteraction: [interaction1Early, unlockShopInteraction],
  shopInteraction: [piLipShopI],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  craftingInteraction: [piLipCraftingInteraction1],
  customInteractions: [teachCraftingActionInteraction],
  encounters: [
    /*
    createResourceRequestEncounter(smallScale),
    createResourceRequestEncounter(smallBone),
    createResourceRequestEncounter(smallClaw),
    createResourceRequestEncounter(thinHide),
    createResourceRequestEncounter(thinFur),
    createResourceRequestEncounter(lesserYuheHerb),
    createResourceRequestEncounter(lesserShuiBlossom),
    createResourceRequestEncounter(lesserSpiritGrass),
    createResourceRequestEncounter(flaringYangBud),
    */
    createAutomatedCombatantEncounter('bodyForging'),
    ...createRealmCraftingRequestEncounters('bodyForging'),
  ],
  aidBreakthroughInteraction: [createMidAidBreakthroughInteraction('bodyForging', piLip1LateMonth)],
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
  mount: transportSwordMap.bodyForging,
};
