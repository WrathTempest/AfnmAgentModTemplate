import { formationVfx } from '../../vfx/techniques/formation';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import forgeIcon from '../../../assets/monster/techniques/buff1.png';
import swordIcon from '../../../assets/monster/techniques/attack1.png';
import shieldIcon from '../../../assets/monster/techniques/block1.png';
import hammerIcon from '../../../assets/monster/techniques/attack2.png';
import overchargeIcon from '../../../assets/monster/techniques/buff2.png';
import repairIcon from '../../../assets/monster/techniques/buff3.png';
import { pressureEssenceCrystal } from '../../items/material/pressureEssenceCrystal';
import { zongshiIngot } from '../../items/material/zongshiIngot';

import image from '../../../assets/monster/azuriteOverseer.png';
import defensiveImage from '../../../assets/monster/azuriteOverseer-defensive.png';
import offensiveImage from '../../../assets/monster/azuriteOverseer-offensive.png';
import hitImage from '../../../assets/monster/azuriteOverseer-hit.png';
import forgeImage from '../../../assets/techniques/weapon/igniteFurnace.png';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';

const azuriteForgeBuff: Buff = {
  vfx: [formationVfx],
  name: 'Azurite Forge',
  icon: forgeIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
  combatImage: {
    image: forgeImage,
    position: 'arc',
  },
};

const azuriteWeaponBuff: Buff = {
  vfx: [formationVfx],
  name: 'Azurite Weapon',
  icon: swordIcon,
  canStack: true,
  stats: {},
  beforeTechniqueEffects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: forgeDancingSword.icon,
    position: 'arc',
  },
};

const azuriteShieldBuff: Buff = {
  vfx: [formationVfx],
  name: 'Azurite Shield',
  icon: shieldIcon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: {
    image: forgeFleetingShield.icon,
    position: 'arc',
  },
};

const overchargeBuff: Buff = {
  name: 'Overcharge',
  icon: overchargeIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.5,
      stat: 'power',
    },
    vulnerability: {
      value: 25,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.05,
        stat: 'maxhp',
      },
    },
  ],
  stacks: 1,
};

const igniteForge: Technique = {
  name: 'Ignite Azurite Forge',
  icon: forgeIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: azuriteForgeBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const forgeWeapon: Technique = {
  name: 'Forge Azurite Weapon',
  icon: swordIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: azuriteWeaponBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const forgeShield: Technique = {
  name: 'Forge Azurite Shield',
  icon: shieldIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: azuriteShieldBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const hammerStrike: Technique = {
  name: 'Hammer Strike',
  icon: hammerIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: azuriteForgeBuff.name,
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Shattered Defense',
        icon: hammerIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 10,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const overcharge: Technique = {
  name: 'Overcharge Core',
  icon: overchargeIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: overchargeBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const emergencyRepair: Technique = {
  name: 'Emergency Repair Protocol',
  icon: repairIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.15,
        stat: 'maxhp',
      },
    },
    {
      kind: 'buffSelf',
      buff: azuriteShieldBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const azuriteOverseer: EnemyEntity = {
  name: 'Azurite Overseer',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.5,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'long',
  spawnRoar: 'GrowlScreech',
  hideFromCompendium: true,
  stances: [
    {
      name: 'forging',
      techniques: [igniteForge, forgeWeapon, forgeShield, hammerStrike, igniteForge, forgeWeapon],
    },
    {
      name: 'assault',
      techniques: [
        hammerStrike,
        hammerStrike,
        forgeWeapon,
        hammerStrike,
        forgeShield,
        hammerStrike,
      ],
    },
    {
      name: 'overcharged',
      techniques: [
        overcharge,
        hammerStrike,
        hammerStrike,
        hammerStrike,
        forgeWeapon,
        emergencyRepair,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'forging',
    },
    {
      kind: 'single',
      stance: 'assault',
    },
    {
      kind: 'single',
      stance: 'assault',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.4',
      stance: 'overcharged',
    },
  ],
  drops: [
    {
      item: pressureEssenceCrystal,
      chance: 1,
      amount: 1,
    },
    {
      item: zongshiIngot,
      chance: 1,
      amount: 5,
    },
  ],
};
