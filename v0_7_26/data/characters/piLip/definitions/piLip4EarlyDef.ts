import { armouryCoreIV } from '../../../items/clothing/armouryCore';
import { CharacterDefinition } from '../../../../types/character';
import { skyfallBowIV } from '../../../items/artefacts/skyfallBow';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { lingeringShardTalismanIV } from '../../../items/talisman/metalShardTalisman';
import {
  mausoleumGateName,
  nineMountainSectName,
  researchCampName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { forgeShardCannon } from '../../../techniques/weapon/4/forgeShardCannon';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { piLipCraftingInteraction4 } from '../interactions/craftingInteraction';
import { echoesOfTheForgeLordQuestInteraction } from '../interactions/echoesOfTheForgeLordQuestInteraction';
import { gifts4 } from '../interactions/gifts4';
import { interaction4Breakthrough } from '../interactions/interaction4Breakthrough';
import { interaction4Early } from '../interactions/interaction4Early';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopIV } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip4Early, piLip4MidMonth } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createEarlyAidBreakthroughInteraction } from '../utils/createEarlyAidBreakthroughInteraction';

export const piLip4EarlyDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip4Early,
  realm: 'coreFormation',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'mediumhard',
        clothing: { name: armouryCoreIV.name },
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              endlessShattering,
              replicateMaterials,
              forgeFleetingShield,
              forgeShardCannon,
              createWeakpoint,
              fracturingHammer,
            ],
          },
          {
            name: 'setup',
            techniques: [
              endlessShattering,
              spinGrinder,
              forgeUnstableAutomaton,
              forgeShardCannon,
              forgeUnstableGuardian,
              fracturingHammer,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        rotationOverrides: [
          {
            kind: 'single',
            condition: '1',
            stance: 'setup',
          },
        ],
        drops: [],
        talismans: [{ name: lingeringShardTalismanIV.name }],
        artefacts: [{ name: skyfallBowIV.name }],
        affinities: {
          weapon: 170,
        },
      },
    },
  ],
  breakthroughInteraction: interaction4Breakthrough,
  talkInteraction: [
    interaction4Early,
    echoesOfTheForgeLordQuestInteraction,
    metalAndBloodQuestInteraction,
  ],
  shopInteraction: [piLipShopIV],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('coreFormation', piLip4MidMonth),
  ],
  craftingInteraction: [piLipCraftingInteraction4],
  customInteractions: [teachCraftingActionInteraction],
  encounters: [
    /*
    createResourceRequestEncounter(zongshiIngot),
    createResourceRequestEncounter(resonanceQuartz),
    createResourceRequestEncounter(crimsonDewFlower),
    createResourceRequestEncounter(moonmeldDistillation),
    */
    createAutomatedCombatantEncounter('coreFormation'),
    ...createRealmCraftingRequestEncounters('coreFormation'),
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
          location: shenHendaCityName,
          duration: { min: 1, max: 3 },
        },
        {
          location: researchCampName,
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
  mount: transportSwordMap.coreFormation,
};
