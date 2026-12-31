import { CharacterDefinition } from '../../../../types/character';
import { yichanVoulgePlus } from '../../../items/artefacts/yichanVoulge';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import {
  aegisDistillation,
  fleshweavingDistillation,
  furyDistillation,
} from '../../../items/material/distillations';
import { divineFuryLotus } from '../../../items/material/divineFuryLotus';
import { eonGlass } from '../../../items/material/eonGlass';
import { shadowMote } from '../../../items/material/shadowMote';
import { witheringFiber } from '../../../items/material/witheringFiber';
import { compressedZongshiIngot } from '../../../items/material/zongshiIngot';
import { mobileMeditationFormation } from '../../../items/mount/mobileMeditationFormation';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { pulseHealPillPlusMap } from '../../../items/pills/combatPills/pulseHealPill';
import { greaterCloudTalismanV } from '../../../items/talisman/cloudTalisman';
import {
  shenHendaCityName,
  shenTianCourtName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { lowerYanshiYunIsland } from '../../../locations/pillarCreation/lowerYanshiYunIsland';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { cracklingShield } from '../../../techniques/cloud/2/cracklingShield';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { bitterCold } from '../../../techniques/cloud/5/bitterCold';
import { creepingFrost } from '../../../techniques/cloud/5/creepingFrost';
import { crafting5Interaction } from '../interactions/crafting5Interaction';
import { gifts5 } from '../interactions/gifts5';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { interaction5Late } from '../interactions/interaction5Late';
import { lingxiGianShopV } from '../interactions/shop';
import { sparInteraction } from '../interactions/sparInteraction';
import { lingxiGian5Late } from '../lingxiGianFlags';
import { createGiftInteraction } from '../utils/createGiftInteraction';
import { createResourceRequestEncounter } from '../utils/createResourceRequestEncounter';

export const lingxiGian5LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: lingxiGian5Late,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attack1',
            techniques: [
              flashStorm,
              chokingFog,
              emboldeningShroud,
              controlledTempest,
              chokingFog,
              creepingFrost,
              supercellCyclone,
            ],
          },
          {
            name: 'attack2',
            techniques: [
              flashStorm,
              lingeringSpiritDew,
              chokingFog,
              gatherClouds,
              chokingFog,
              cracklingShield,
              supercellCyclone,
            ],
          },
          {
            name: 'setup1',
            techniques: [
              bottledStorm,
              thunderClap,
              windCutter,
              crushingDownpour,
              lingeringSpiritDew,
              controlledTempest,
              bitterCold,
            ],
          },
          {
            name: 'setup2',
            techniques: [
              flashStorm,
              gatherClouds,
              lingeringSpiritDew,
              creepingFrost,
              chokingFog,
              chokingFog,
              supercellCyclone,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack1',
          },
          {
            kind: 'single',
            stance: 'attack2',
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
        talismans: [{ name: greaterCloudTalismanV.name }],
        artefacts: [{ name: yichanVoulgePlus.name }],
        affinities: {
          cloud: 675,
        },
        pills: [
          {
            pill: pulseHealPillPlusMap.pillarCreation,
            condition: 'hp < 0.75 * maxhp',
          },
          {
            pill: ironskinPillPlusMap.pillarCreation,
            condition: '1',
          },
          {
            pill: innerFuryPillPlusMap.pillarCreation,
            condition: 'clouds >= 30',
          },
        ],
      },
    },
  ],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: [interaction5Late],
  shopInteraction: [lingxiGianShopV],
  sparInteraction: [sparInteraction],
  giftInteraction: [
    createGiftInteraction(condensedQiElixirMap.pillarCreation.name, 3, 6),
    ...gifts5,
    createGiftInteraction(condensedQiElixirMap.pillarCreation.name, 3, 6),
  ],
  customInteractions: [crafting5Interaction],
  encounters: [
    createResourceRequestEncounter(compressedZongshiIngot),
    createResourceRequestEncounter(eonGlass),
    createResourceRequestEncounter(aegisDistillation),
    createResourceRequestEncounter(furyDistillation),
    createResourceRequestEncounter(fleshweavingDistillation),
    createResourceRequestEncounter(witheringFiber),
    createResourceRequestEncounter(divineFuryLotus),
    createResourceRequestEncounter(shadowMote),
  ],
  locations: [
    {
      kind: 'wander',
      condition: `1`,
      route: [
        {
          location: shenHendaCityName,
          duration: { min: 2, max: 4 },
        },
        {
          location: shenTianCourtName,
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
        {
          location: shenHendaCityName,
          duration: { min: 1, max: 2 },
        },
        {
          location: shenTianCourtName,
          duration: { min: 1, max: 1 },
        },
        {
          location: lowerYanshiYunIsland.name,
          duration: { min: 1, max: 1 },
        },
        {
          location: shenTianCourtName,
          duration: { min: 1, max: 3 },
        },
      ],
    },
  ],
  mount: mobileMeditationFormation,
};
