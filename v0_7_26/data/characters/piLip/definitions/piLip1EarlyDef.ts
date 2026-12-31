import { shieldTalismanSMap } from '../../../items/talisman/shieldTalisman';
import { reinforceWeaponry } from '../../../techniques/weapon/1/reinforceWeaponry';
import { forgeDancingSword } from '../../../techniques/weapon/1/forgeDancingSword';
import { bladeOfFirstMountain } from '../../../items/artefacts/bladeOfFirstMountain';
import { vitalPlateI } from '../../../items/clothing/vitalPlate';
import { CharacterDefinition } from '../../../../types/character';
import {
  herbGardenName,
  nineMountainSectName,
  spiritOreMineName,
} from '../../../locations/locationNames';
import { hammerFoe } from '../../../techniques/weapon/1/hammerFoe';
import { tutorialCompleteMonth } from '../../../quests/questFlags';
import { unlockShopInteraction } from '../interactions/unlockShopInteraction';
import { piLipShopI } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { gifts1 } from '../interactions/gifts1';

import { interaction1Early } from '../interactions/interaction1Early';
import { piLipCraftingInteraction1 } from '../interactions/craftingInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { piLip1MidMonth } from '../piLipFlags';
import { createEarlyAidBreakthroughInteraction } from '../utils/createEarlyAidBreakthroughInteraction';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';

export const piLip1EarlyDef: CharacterDefinition = {
  kind: 'companion',
  condition: `(month - ${tutorialCompleteMonth}) >= 1`,
  realm: 'bodyForging',
  realmProgress: 'Early',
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
        affinities: {
          weapon: 5,
        },
        artefacts: [{ name: bladeOfFirstMountain.name }],
        talismans: [{ name: shieldTalismanSMap.bodyForging.name }],
      },
    },
  ],
  talkInteraction: [interaction1Early, unlockShopInteraction],
  shopInteraction: [piLipShopI],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts1,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('bodyForging', piLip1MidMonth),
  ],
  customInteractions: [teachCraftingActionInteraction],
  craftingInteraction: [piLipCraftingInteraction1],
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
