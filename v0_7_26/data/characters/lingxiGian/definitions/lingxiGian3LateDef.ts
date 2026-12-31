import { CharacterDefinition } from '../../../../types/character';
import { yichanCenserPlus } from '../../../items/artefacts/yichanCenser';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';
import { shimmeringCopperite } from '../../../items/material/copper';
import { dragoneyeGold } from '../../../items/material/gold';
import { bloodIron } from '../../../items/material/iron';
import { pureDragonJade } from '../../../items/material/jade';
import { jiankangDistillation } from '../../../items/material/jiankang';
import { qiteraFiber } from '../../../items/material/qiteraFiber';
import { trueflameOrchid } from '../../../items/material/trueflameOrchid';
import { brilliantPalanquin } from '../../../items/mount/brilliantPalanquin';
import { innerFuryPillPlusMap } from '../../../items/pills/combatPills/innerFuryPill';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { pulseHealPillPlusMap } from '../../../items/pills/combatPills/pulseHealPill';
import { basicCloudTalismanIII } from '../../../items/talisman/cloudTalisman';
import {
  mausoleumGateName,
  shenHendaCityName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { soothingMist } from '../../../techniques/cloud/1/soothingMist';
import { thunderClap } from '../../../techniques/cloud/1/thunderClap';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { controlledTempest } from '../../../techniques/cloud/2/controlledTempest';
import { emboldeningShroud } from '../../../techniques/cloud/2/emboldeningShroud';
import { lingeringSpiritDew } from '../../../techniques/cloud/2/lingeringSpiritDew';
import { chokingFog } from '../../../techniques/cloud/3/chokingFog';
import { crushingDownpour } from '../../../techniques/cloud/3/crushingDownpour';
import { flashStorm } from '../../../techniques/cloud/3/flashStorm';
import { supercellCyclone } from '../../../techniques/cloud/3/supercellCyclone';
import { crafting3Interaction } from '../interactions/crafting3Interaction';
import { gifts3 } from '../interactions/gifts3';
import { interaction3Late } from '../interactions/interaction3Late';
import { lingxiGianShopIII } from '../interactions/shop';
import { sparInteraction } from '../interactions/sparInteraction';
import { lingxiGian3Late, lingxiGian4LateMonth } from '../lingxiGianFlags';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { createResourceRequestEncounter } from '../utils/createResourceRequestEncounter';

export const lingxiGian3LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: lingxiGian3Late,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        statMultipliers: { hp: 1.5, power: 1.2 },
        stances: [
          {
            name: 'attack1',
            techniques: [flashStorm, chokingFog, emboldeningShroud, controlledTempest, chokingFog],
          },
          {
            name: 'attack2',
            techniques: [
              flashStorm,
              lingeringSpiritDew,
              chokingFog,
              gatherClouds,
              supercellCyclone,
            ],
          },
          {
            name: 'setup1',
            techniques: [gatherClouds, thunderClap, windCutter, soothingMist, soothingMist],
          },
          {
            name: 'setup2',
            techniques: [flashStorm, controlledTempest, gatherClouds, crushingDownpour, chokingFog],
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
        talismans: [{ name: basicCloudTalismanIII.name }],
        artefacts: [{ name: yichanCenserPlus.name }],
        affinities: {
          cloud: 100,
        },
        pills: [
          {
            pill: pulseHealPillPlusMap.qiCondensation,
            condition: 'hp < 0.75 * maxhp',
          },
          {
            pill: ironskinPillPlusMap.qiCondensation,
            condition: '1',
          },
          {
            pill: innerFuryPillPlusMap.qiCondensation,
            condition: 'clouds >= 30',
          },
        ],
      },
    },
  ],
  talkInteraction: [interaction3Late],
  shopInteraction: [lingxiGianShopIII],
  sparInteraction: [sparInteraction],
  giftInteraction: gifts3,
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      lingxiGian4LateMonth,
      `"You wish to aid my breakthrough? I do not require much, just enough qi to condense my last few droplets."`,
      [
        {
          item: {
            name: condensedQiElixirMap.qiCondensation.name,
          },
          amount: 12,
        },
      ],
    ),
  ],
  customInteractions: [crafting3Interaction],
  encounters: [
    createResourceRequestEncounter(bloodIron),
    createResourceRequestEncounter(dragoneyeGold),
    createResourceRequestEncounter(shimmeringCopperite),
    createResourceRequestEncounter(pureDragonJade),
    createResourceRequestEncounter(qiteraFiber),
    createResourceRequestEncounter(trueflameOrchid),
    createResourceRequestEncounter(jiankangDistillation),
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
