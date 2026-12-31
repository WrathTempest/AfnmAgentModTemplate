import { CharacterDefinition } from '../../../../types/character';
import { starflash, starflashPlus } from '../../../items/mount/starflash';
import { metalAndBloodQuestComplete } from '../../../quests/questFlags';
import {
  lingeringShardTalismanV,
  metalShardTalismanV,
} from '../../../items/talisman/metalShardTalisman';
import {
  mausoleumGateName,
  nineMountainSectName,
  researchCampName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { createWeakpoint } from '../../../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../../../techniques/weapon/1/forgeFleetingShield';
import { forgeDancingDagger } from '../../../techniques/weapon/2/forgeDancingDagger';
import { forgeUnstableAutomaton } from '../../../techniques/weapon/2/forgeUnstableAutomaton';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { forgeShardCannon } from '../../../techniques/weapon/4/forgeShardCannon';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { piLipCraftingInteraction5 } from '../interactions/craftingInteraction';
import { echoesOfTheForgeLordQuestInteraction } from '../interactions/echoesOfTheForgeLordQuestInteraction';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopV } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip5Early, piLip5MidMonth } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createEarlyAidBreakthroughInteraction } from '../utils/createEarlyAidBreakthroughInteraction';
import { morphicBladeUV } from '../../../items/artefacts/morphicBlade';
import { gifts5 } from '../interactions/gifts5';
import { interaction5Early } from '../interactions/interaction5Early';
import { forgeDancingSpear } from '../../../techniques/weapon/3/forgeDancingSpear';
import { forgeDancingChainWhip } from '../../../techniques/weapon/5/forgeDancingChainWhip';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { ascendedPuppetWeapon } from '../../../items/artefacts/ascendedPuppet';
import { hammerAnvil } from '../../../techniques/weapon/1/hammerAnvil';

export const piLip5EarlyDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip5Early,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'mediumhard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack',
            techniques: [
              endlessShattering,
              replicateMaterials,
              forgeFleetingShield,
              createWeakpoint,
              hammerAnvil,
              hammerAnvil,
              fracturingHammer,
            ],
          },
          {
            name: 'setup1',
            techniques: [
              hammerAnvil,
              forgeFleetingShield,
              replicateMaterials,
              forgeDancingSpear,
              forgeFleetingShield,
              forgeUnstableAutomaton,
              forgeUnstableGuardian,
            ],
          },
          {
            name: 'setup2',
            techniques: [
              endlessShattering,
              spinGrinder,
              forgeShardCannon,
              forgeFleetingShield,
              forgeDancingDagger,
              createWeakpoint,
              forgeDancingChainWhip,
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
            stance: 'setup1',
          },
          {
            kind: 'single',
            condition: '1',
            stance: 'setup2',
          },
        ],
        drops: [],
        talismans: [{ name: lingeringShardTalismanV.name }, { name: metalShardTalismanV.name }],
        artefacts: [{ name: morphicBladeUV.name }, { name: ascendedPuppetWeapon.name }],
        affinities: {
          weapon: 500,
        },
      },
    },
  ],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: [
    interaction5Early,
    echoesOfTheForgeLordQuestInteraction,
    metalAndBloodQuestInteraction,
  ],
  shopInteraction: [piLipShopV],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  craftingInteraction: [piLipCraftingInteraction5],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('pillarCreation', piLip5MidMonth),
  ],
  encounters: [
    /*
    createResourceRequestEncounter(compressedZongshiIngot),
    createResourceRequestEncounter(eonGlass),
    createResourceRequestEncounter(aegisLeaf),
    createResourceRequestEncounter(furyDistillation),
    createResourceRequestEncounter(aegisDistillation),
    createResourceRequestEncounter(fleshweavingDistillation),
    */
    createAutomatedCombatantEncounter('pillarCreation'),
    ...createRealmCraftingRequestEncounters('pillarCreation'),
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
  // Dynamic mount: Pi Lip rides the Starflash he forged for himself once he
  // settled at Pillar Creation. The sublime Starflash S is reserved for the
  // tier he has not yet learned the harmony to build, so before that quest
  // completes he sticks with the standard Starflash.
  mount: {
    kind: 'dynamic',
    mounts: [
      { condition: `${metalAndBloodQuestComplete} == 1`, mount: starflashPlus },
      { condition: '1', mount: starflash },
    ],
  },
};
