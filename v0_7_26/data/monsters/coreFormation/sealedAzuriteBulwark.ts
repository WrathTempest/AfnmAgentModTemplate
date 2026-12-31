import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import fortifyIcon from '../../../assets/monster/techniques/block1.png';
import sealingIcon from '../../../assets/monster/techniques/buff2.png';
import pulseIcon from '../../../assets/monster/techniques/attack1.png';
import shieldIcon from '../../../assets/monster/techniques/block2.png';
import overdriveIcon from '../../../assets/monster/techniques/buff3.png';
import repairIcon from '../../../assets/monster/techniques/buff4.png';
import { zongshiIngot } from '../../items/material/zongshiIngot';

import image from '../../../assets/monster/sealedAzuriteBulwark.png';
import utilityImage from '../../../assets/monster/sealedAzuriteBulwark-utility.png';
import aggressiveImage from '../../../assets/monster/sealedAzuriteBulwark-aggressive.png';
import hitImage from '../../../assets/monster/sealedAzuriteBulwark-hit.png';

const fortification: Buff = {
  name: 'Fortification',
  icon: fortifyIcon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const sealingProtocol: Buff = {
  name: 'Sealing Protocol',
  icon: sealingIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.1,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const overdrive: Buff = {
  name: 'Overdrive',
  icon: overdriveIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
    },
    vulnerability: {
      value: 15,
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

const fortify: Technique = {
  name: 'Fortify',
  icon: fortifyIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: fortification,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const activateSealingProtocol: Technique = {
  name: 'Activate Sealing Protocol',
  icon: sealingIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: sealingProtocol,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const azuritePulse: Technique = {
  name: 'Azurite Pulse',
  icon: pulseIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        scaling: sealingProtocol.name,
      },
    },
  ],
};

const energyShield: Technique = {
  name: 'Energy Shield',
  icon: shieldIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.2,
        stat: 'power',
        scaling: fortification.name,
      },
    },
  ],
};

const azuriteOverdrive: Technique = {
  name: 'Azurite Overdrive',
  icon: overdriveIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: overdrive,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const emergencyRepair: Technique = {
  name: 'Emergency Repair',
  icon: repairIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.3,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: fortification,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const sealedAzuriteBulwark: EnemyEntity = {
  name: 'Sealed Azurite Bulwark',
  stationary: true,
  image,
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'long',
  hideFromCompendium: true,
  stances: [
    {
      name: 'initializing',
      techniques: [fortify, fortify, activateSealingProtocol, azuritePulse, energyShield, fortify],
    },
    {
      name: 'defending',
      techniques: [
        fortify,
        energyShield,
        activateSealingProtocol,
        azuritePulse,
        energyShield,
        azuritePulse,
      ],
    },
    {
      name: 'counterattack',
      techniques: [
        activateSealingProtocol,
        azuritePulse,
        azuriteOverdrive,
        emergencyRepair,
        energyShield,
        emergencyRepair,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'initializing',
    },
    {
      kind: 'single',
      stance: 'defending',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp < maxhp * 0.3',
      stance: 'counterattack',
    },
  ],
  drops: [
    {
      item: zongshiIngot,
      chance: 1,
      amount: 5,
    },
  ],
};
