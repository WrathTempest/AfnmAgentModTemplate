import { armouryCoreIV } from '../../../items/clothing/armouryCore';
import { CharacterDefinition } from '../../../../types/character';
import { chenmaiBellPlus } from '../../../items/artefacts/chenmaiBell';

import { transportSwordMap } from '../../../items/mount/transportSword';
import { metalShardTalismanIV } from '../../../items/talisman/metalShardTalisman';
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
import { igniteFurnace } from '../../../techniques/weapon/2/igniteFurnace';
import { spinGrinder } from '../../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../../techniques/weapon/3/replicateMaterials';
import { forgeShardCannon } from '../../../techniques/weapon/4/forgeShardCannon';
import { forgeUnstableGuardian } from '../../../techniques/weapon/4/forgeUnstableGuardian';
import { piLipCraftingInteraction4 } from '../interactions/craftingInteraction';
import { echoesOfTheForgeLordQuestInteraction } from '../interactions/echoesOfTheForgeLordQuestInteraction';
import { gifts4 } from '../interactions/gifts4';
import { interaction4Early } from '../interactions/interaction4Early';
import { metalAndBloodQuestInteraction } from '../interactions/metalAndBloodQuestInteraction';
import { piLipShopIV } from '../interactions/piLipShop';
import { sparInteraction } from '../interactions/sparInteraction';
import { teachCraftingActionInteraction } from '../interactions/teachCraftingActionInteraction';
import { piLip4Late, piLip5EarlyMonth } from '../piLipFlags';
import { createAutomatedCombatantEncounter } from '../utils/createAutomatedCombatantEncounter';
import { createRealmCraftingRequestEncounters } from '../utils/createRealmCraftingRequestEncounters';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { coreDemonPill } from '../../../items/breakthrough/coreDemonPill';

export const piLip4LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: piLip4Late,
  realm: 'coreFormation',
  realmProgress: 'Late',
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
              createWeakpoint,
              createWeakpoint,
              fracturingHammer,
            ],
          },
          {
            name: 'setup1',
            techniques: [
              endlessShattering,
              igniteFurnace,
              spinGrinder,
              forgeDancingDagger,
              forgeUnstableAutomaton,
              forgeUnstableGuardian,
            ],
          },
          {
            name: 'setup2',
            techniques: [
              endlessShattering,
              forgeShardCannon,
              forgeFleetingShield,
              createWeakpoint,
              createWeakpoint,
              createWeakpoint,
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
        talismans: [{ name: metalShardTalismanIV.name }],
        artefacts: [{ name: chenmaiBellPlus.name }],
        affinities: {
          weapon: 400,
        },
      },
    },
  ],
  talkInteraction: [
    interaction4Early,
    echoesOfTheForgeLordQuestInteraction,
    metalAndBloodQuestInteraction,
  ],
  shopInteraction: [piLipShopIV],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  craftingInteraction: [piLipCraftingInteraction4],
  customInteractions: [teachCraftingActionInteraction],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      piLip5EarlyMonth,
      `"Hey, {forename}. Have you got any ${coreDemonPill.name}s? I've been so caught up improving my automatons, I... forgot to compress my core. I want to catch up, and its a bit embarassing to fall behind like this."`,
      [
        {
          item: {
            name: coreDemonPill.name,
          },
          amount: 3,
        },
      ],
    ),
  ],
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
