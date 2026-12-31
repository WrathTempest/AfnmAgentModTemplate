import { CharacterDefinition } from '../../../../types/character';
import { yichanChakrams } from '../../../items/artefacts/yichanChakrams';
import { coreDemonPill } from '../../../items/breakthrough/coreDemonPill';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { arcaneLilly } from '../../../items/material/arcaneLilly';
import { moonmeldDistillation } from '../../../items/material/moonmeldDistillation';
import { nebulaFern } from '../../../items/material/nebulaFern';
import { resonanceQuartz } from '../../../items/material/resonanceQuartz';
import { shadowMote } from '../../../items/material/shadowMote';
import { zongshiIngot } from '../../../items/material/zongshiIngot';
import { brilliantPalanquin } from '../../../items/mount/brilliantPalanquin';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { pulseHealPillPlusMap } from '../../../items/pills/combatPills/pulseHealPill';
import { greaterCloudTalismanIII } from '../../../items/talisman/cloudTalisman';
import {
  mausoleumGateName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { bottledStorm } from '../../../techniques/cloud/4/bottledStorm';
import { crafting4Interaction } from '../interactions/crafting4Interaction';
import { gifts4 } from '../interactions/gifts4';
import { interaction4Breakthrough } from '../interactions/interaction4Breakthrough';
import { interaction4Late } from '../interactions/interaction4Late';
import { lingxiGianShopIV } from '../interactions/shop';
import { sparInteraction } from '../interactions/sparInteraction';
import { lingxiGian4Late, lingxiGian5LateMonth } from '../lingxiGianFlags';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { createGiftInteraction } from '../utils/createGiftInteraction';
import { createResourceRequestEncounter } from '../utils/createResourceRequestEncounter';

export const lingxiGian4LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: lingxiGian4Late,
  realm: 'coreFormation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        statMultipliers: { hp: 3, power: 2 },
        stances: [
          {
            name: 'attack1',
            techniques: [
              flashStorm,
              chokingFog,
              emboldeningShroud,
              controlledTempest,
              chokingFog,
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
            ],
          },
          {
            name: 'setup2',
            techniques: [
              flashStorm,
              gatherClouds,
              lingeringSpiritDew,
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
        talismans: [{ name: greaterCloudTalismanIII.name }],
        artefacts: [{ name: yichanChakrams.name }],
        affinities: {
          cloud: 350,
        },
        pills: [
          {
            pill: pulseHealPillPlusMap.coreFormation,
            condition: 'hp < 0.75 * maxhp',
          },
          {
            pill: ironskinPillPlusMap.coreFormation,
            condition: '1',
          },
          {
            pill: innerFuryPillPlusMap.coreFormation,
            condition: 'clouds >= 30',
          },
        ],
      },
    },
  ],
  breakthroughInteraction: interaction4Breakthrough,
  talkInteraction: [interaction4Late],
  shopInteraction: [lingxiGianShopIV],
  sparInteraction: [sparInteraction],
  giftInteraction: [
    createGiftInteraction(condensedQiElixirMap.coreFormation.name, 3, 6),
    ...gifts4,
    createGiftInteraction(condensedQiElixirMap.coreFormation.name, 3, 6),
  ],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      lingxiGian5LateMonth,
      `"You wish to aid my breakthrough? I do need a few ${coreDemonPill.name}s. It is a constant fight for resources in our family, and there are never enough for everyone."`,
      [
        {
          item: {
            name: coreDemonPill.name,
          },
          amount: 2,
        },
      ],
    ),
  ],
  customInteractions: [crafting4Interaction],
  encounters: [
    createResourceRequestEncounter(zongshiIngot),
    createResourceRequestEncounter(resonanceQuartz),
    createResourceRequestEncounter(moonmeldDistillation),
    createResourceRequestEncounter(arcaneLilly),
    createResourceRequestEncounter(nebulaFern),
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
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 2 },
        },
        {
          location: shenHendaCityName,
          duration: { min: 1, max: 2 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: shenHendaCityName,
          duration: { min: 1, max: 2 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 3 },
        },
      ],
    },
  ],
  mount: brilliantPalanquin,
};
