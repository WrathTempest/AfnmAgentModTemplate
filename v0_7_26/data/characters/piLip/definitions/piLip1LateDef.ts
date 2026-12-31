import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CharacterDefinition } from '../../../../types/character';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { unlockShopInteraction } from '../interactions/unlockShopInteraction';
import { piLipShopI } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { remembranceOfBlossomI, remembranceOfFistI } from '../../../items/material/remembrance';
import { piLip1Late, piLip2EarlyMonth } from '../piLipFlags';
import { interaction1Late } from '../interactions/interaction1Late';
import { gifts1 } from '../interactions/gifts1';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { piLipCraftingInteraction1 } from '../interactions/craftingInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';

import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { eyesInfusion, meridiansInfusion } from '../../../items/breakthrough/bodyForging';

export const piLip1LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip1Late,
  realm: 'bodyForging',
  realmProgress: 'Late',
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
        talismans: [{ name: shieldTalismanSMap.bodyForging.name }],
        artefacts: [{ name: bladeOfFirstMountain.name }],
        affinities: {
          weapon: 15,
        },
      },
    },
  ],
  talkInteraction: [interaction1Late, unlockShopInteraction],
  shopInteraction: [piLipShopI],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  craftingInteraction: [piLipCraftingInteraction1],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      piLip2EarlyMonth,
      `"Hey, {forename}. You want to help me break through? I feel slightly embarrassed at how far ahead of me you are, and I certainly wouldn't mind the help. I'm short of the ancestor remembrances for my infusion reagents. The blossom remembrance is for <itm>${eyesInfusion.name}</itm>, and the fist remembrance is for <itm>${meridiansInfusion.name}</itm>. Would you be able to help me gather them?"`,
      [
        {
          item: {
            name: remembranceOfFistI.name,
          },
          amount: 1,
        },
        {
          item: {
            name: remembranceOfBlossomI.name,
          },
          amount: 1,
        },
      ],
    ),
  ],
  encounters: [
    /*
    createResourceRequestEncounter(spiritCoreMap.bodyForging),
    createResourceRequestEncounter(flaringYangBud),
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
  mount: transportSwordMap.bodyForging,
};
