import { EnemyEntity } from '../../../types/entity';
import image from '../../../assets/monster/copperPuppet.png';
import defensiveImage from '../../../assets/monster/copperPuppet-defensive.png';
import offensiveImage from '../../../assets/monster/copperPuppet-offensive.png';
import hitImage from '../../../assets/monster/copperPuppet-hit.png';
import { endlessShattering } from '../../techniques/weapon/3/endlessShattering';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../../techniques/weapon/3/replicateMaterials';
import { armourUp } from '../../techniques/weapon/2/armourUp';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import {
  metalShardTalismanIII,
  metalShardTalismanV,
} from '../../items/talisman/metalShardTalisman';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { unleashArsenal } from '../../techniques/weapon/3/unleashArsenal';
import { armouryBlessingTalismanUV } from '../../items/talisman/armouryBlessingTalisman';
import { talismanmetallicEnchantmentMap } from '../../enchantment/talisman/metalEnchant';
import { enchantEdge } from '../../techniques/weapon/3/enchantEdge';

export const copperPuppet: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        endlessShattering,
        hammerAnvil,
        spinGrinder,
        forgeDancingSpear,
        fracturingHammer,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        createWeakpoint,
        replicateMaterials,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [endlessShattering, replicateMaterials, hammerAnvil, armourUp, fracturingHammer],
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
  drops: [],
};

export const copperPuppetIV: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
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
        endlessShattering,
        hammerAnvil,
        spinGrinder,
        forgeDancingSpear,
        forgeUnstableAutomaton,
        fracturingHammer,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        createWeakpoint,
        createWeakpoint,
        replicateMaterials,
        fracturingHammer,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        endlessShattering,
        replicateMaterials,
        createWeakpoint,
        hammerAnvil,
        armourUp,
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
  drops: [],
  talismans: [metalShardTalismanIII],
};

export const copperPuppetV: EnemyEntity = {
  name: 'Automated Combatant',
  image: image,
  imageScale: 1,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  hideFromCompendium: true,
  isCharacter: true,
  stances: [
    {
      name: 'setup',
      techniques: [
        hammerAnvil,
        forgeFleetingShield,
        replicateMaterials,
        forgeDancingSpear,
        forgeFleetingShield,
        forgeFleetingShield,
        forgeUnstableGuardian,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        replicateMaterials,
        spinGrinder,
        forgeFleetingShield,
        forgeUnstableAutomaton,
        unleashArsenal,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        endlessShattering,
        forgeFleetingShield,
        replicateMaterials,
        armourUp,
        forgeFleetingShield,
        armourUp,
        armourUp,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        endlessShattering,
        replicateMaterials,
        createWeakpoint,
        createWeakpoint,
        createWeakpoint,
        enchantEdge,
        unleashArsenal,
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
    {
      kind: 'single',
      condition: `1`,
      stance: `setup2`,
    },
  ],
  drops: [],
  talismans: [
    {
      name: metalShardTalismanV.name,
      enchantment: talismanmetallicEnchantmentMap.pillarCreation.transcendent,
    },
    {
      name: armouryBlessingTalismanUV.name,
      enchantment: talismanmetallicEnchantmentMap.pillarCreation.transcendent,
    },
  ],
};
