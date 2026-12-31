import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/piLipAutomaton.png';
import offensiveImage from '../../../assets/monster/piLipAutomaton-offensive.png';
import hitImage from '../../../assets/monster/piLipAutomaton-hit.png';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { forgeDart } from '../../techniques/weapon/1/forgeDart';
import { bloodIron, coldIron, ironOre } from '../../items/material/iron';
import { oceanNephrite } from '../../items/material/nephrite';
import { resonatingSilver } from '../../items/material/resonatingSilver';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { dragoneyeGold } from '../../items/material/gold';
import { deepCopper, shimmeringCopperite } from '../../items/material/copper';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { compressedZongshiIngot, zongshiIngot } from '../../items/material/zongshiIngot';
import { resonanceQuartz } from '../../items/material/resonanceQuartz';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { jadeiteNugget } from '../../items/material/jadeiteNugget';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';

export const automatedCombatantI: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'bodyForging',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [igniteFurnace, hammerAnvil, hammerAnvil],
    },
    {
      name: 'attack',
      techniques: [hammerAnvil, hammerFoe, forgeDart],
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
  drops: [
    {
      item: spiritCoreMap.bodyForging,
      chance: 0.2,
      amount: 1,
    },
    {
      item: oceanNephrite,
      chance: 0.4,
      amount: 1,
    },
    {
      item: coldIron,
      chance: 1,
      amount: 1,
    },
    {
      item: ironOre,
      chance: 1,
      amount: 3,
    },
  ],
};

export const automatedCombatantII: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [igniteFurnace, hammerAnvil, hammerAnvil, hammerAnvil],
    },
    {
      name: 'attack',
      techniques: [hammerAnvil, hammerAnvil, hammerFoe, forgeDart],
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
  drops: [
    {
      item: spiritCoreMap.meridianOpening,
      chance: 0.2,
      amount: 1,
    },
    {
      item: oceanNephrite,
      chance: 1,
      amount: 2,
    },
    {
      item: resonatingSilver,
      chance: 0.5,
      amount: 1,
    },
    {
      item: coldIron,
      chance: 1,
      amount: 3,
    },
    {
      item: ironOre,
      chance: 1,
      amount: 9,
    },
  ],
};

export const automatedCombatantIII: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [igniteFurnace, spinGrinder, hammerAnvil, hammerAnvil, fracturingHammer],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        replicateMaterials,
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [endlessShattering, replicateMaterials, hammerAnvil, forgeDart, fracturingHammer],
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
      stance: 'setup',
    },
  ],
  drops: [
    {
      item: spiritCoreMap.qiCondensation,
      chance: 0.2,
      amount: 1,
    },
    {
      item: shimmeringCopperite,
      chance: 1,
      amount: 1,
    },
    {
      item: dragoneyeGold,
      chance: 0.5,
      amount: 1,
    },
    {
      item: deepCopper,
      chance: 1,
      amount: 3,
    },
    {
      item: bloodIron,
      chance: 1,
      amount: 3,
    },
  ],
};

export const automatedCombatantIV: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        igniteFurnace,
        spinGrinder,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        replicateMaterials,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        endlessShattering,
        replicateMaterials,
        hammerAnvil,
        hammerFoe,
        forgeDart,
        fracturingHammer,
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
      stance: 'setup',
    },
  ],
  drops: [
    {
      item: spiritCoreMap.coreFormation,
      chance: 0.2,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 0.5,
      amount: 1,
    },
    {
      item: resonanceQuartz,
      chance: 1,
      amount: 3,
    },
  ],
};

export const automatedCombatantV: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        igniteFurnace,
        spinGrinder,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        createWeakpoint,
        fracturingHammer,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        replicateMaterials,
        hammerAnvil,
        hammerAnvil,
        hammerAnvil,
        createWeakpoint,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        endlessShattering,
        replicateMaterials,
        hammerAnvil,
        hammerFoe,
        createWeakpoint,
        forgeDart,
        fracturingHammer,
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
      stance: 'setup',
    },
  ],
  drops: [
    {
      item: spiritCoreMap.pillarCreation,
      chance: 0.2,
      amount: 1,
    },
    {
      item: compressedZongshiIngot,
      chance: 1,
      amount: 1,
    },
    {
      item: compressedZongshiIngot,
      chance: 0.5,
      amount: 1,
    },
    {
      item: jadeiteNugget,
      chance: 1,
      amount: 2,
    },
  ],
};

export const automatedCombatants = [
  automatedCombatantI,
  automatedCombatantII,
  automatedCombatantIII,
  automatedCombatantIV,
  automatedCombatantV,
];
