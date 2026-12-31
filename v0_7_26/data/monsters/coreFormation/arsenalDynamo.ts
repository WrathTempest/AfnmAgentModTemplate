import { formationVfx } from '../../vfx/techniques/formation';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buffIcon from '../../../assets/monster/techniques/buff1.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import blockIcon from '../../../assets/monster/techniques/block1.png';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { flag } from '../../../util/flag';
import { hardScale } from '../../items/material/scale';
import { coreFragment } from '../../items/treasure/coreFragment';

import image from '../../../assets/monster/arsenalDynamo.png';
import defensiveImage from '../../../assets/monster/arsenalDynamo-defensive.png';
import offensiveImage from '../../../assets/monster/arsenalDynamo-offensive.png';
import hitImage from '../../../assets/monster/arsenalDynamo-hit.png';
import { fluxForgedEssence } from '../../items/material/fluxForgedEssence';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { acknowledgementOfWeapon } from '../../items/trophies/acknowledgementOfWeapon';

const floatingWeapons: Buff = {
  vfx: [formationVfx],
  name: 'Floating Weapons',
  icon: buffIcon,
  canStack: true,
  stats: undefined,
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: { value: 0.15, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
  combatImage: {
    image: forgeDancingSpear.icon,
    position: 'arc',
  },
};

const forgeSpear: Technique = {
  name: 'Forge Spear',
  icon: buff3Icon,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: floatingWeapons,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const weaponBarrage: Technique = {
  name: 'Weapon Barrage',
  icon: attackIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.5, stat: 'power', scaling: floatingWeapons.name },
    },
  ],
};

const arsenalGuard: Technique = {
  name: 'Arsenal Guard',
  icon: blockIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.2, stat: 'power', scaling: floatingWeapons.name },
    },
  ],
};

const weaponMastery: Technique = {
  name: 'Weapon Mastery',
  icon: buffIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Weapon Mastery',
        icon: buffIcon,
        stats: { power: { value: 0.05, stat: 'power', scaling: floatingWeapons.name } },
        onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
        canStack: true,
        stacks: 1,
      },
      amount: { value: 5, stat: undefined },
    },
  ],
};

const arsenalOverdrive: Technique = {
  name: 'Arsenal Overdrive',
  icon: attackBigIcon,
  type: 'weapon',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power', scaling: floatingWeapons.name },
    },
    {
      kind: 'consumeSelf',
      buff: floatingWeapons,
      amount: { value: 1, stat: undefined, scaling: floatingWeapons.name },
    },
  ],
};

export const arsenalDynamo: EnemyEntity = {
  name: 'Arsenal Dynamo',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  statMultipliers: { hp: 1.8, power: 1.1 },
  stances: [
    {
      name: 'Weapon Forging',
      techniques: [forgeSpear, forgeSpear, weaponBarrage, arsenalGuard, forgeSpear, forgeSpear],
    },
    {
      name: 'Arsenal Assault',
      techniques: [
        weaponBarrage,
        weaponBarrage,
        arsenalGuard,
        weaponMastery,
        forgeSpear,
        weaponBarrage,
      ],
    },
    {
      name: 'Dynamo Overdrive',
      techniques: [
        arsenalGuard,
        forgeSpear,
        forgeSpear,
        weaponMastery,
        weaponBarrage,
        arsenalOverdrive,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Weapon Forging' },
    { kind: 'single', stance: 'Arsenal Assault' },
    { kind: 'single', stance: 'Dynamo Overdrive' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(floatingWeapons.name)} >= 5`,
      stance: 'Arsenal Assault',
    },
    {
      kind: 'single',
      condition: `${flag(floatingWeapons.name)} >= 10`,
      stance: 'Dynamo Overdrive',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: acknowledgementOfWeapon,
      condition: `equipped_${flag('Vow of Weapon')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: fluxForgedEssence,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: hardScale,
      chance: 1,
      amount: 5,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
  ],
};
