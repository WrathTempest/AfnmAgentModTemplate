import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/artefact/qitherDagger.png';
import trueDMG from '../../../assets/item/artefact/techniques/icon5.png';
import buffIcon from '../../../assets/item/artefact/techniques/icon14.png';
import atkIcon from '../../../assets/item/artefact/techniques/icon10.png';

const qitherDensityBuff: Buff = {
  name: 'Accumulated Qither',
  icon,
  canStack: true,
  stats: {
    artefactpower: {
      stat: 'artefactpower',
      value: 0.05,
      scaling: 'stacks',
      upgradeKey: 'qitherPower',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const stackBuildTechnique: ArtefactTechnique = {
  icon: buffIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: qitherDensityBuff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'qitherStacks',
      },
    },
  ],
};

const normalAttackTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'artefactpower',
      },
    },
  ],
};

const plusAttackTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
      },
    },
  ],
};

const sAttackTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      buff: qitherDensityBuff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'qitherStacks',
      },
    },
  ],
};

const trueDamageTechnique: ArtefactTechnique = {
  icon: trueDMG,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
        upgradeKey: 'trueDamage',
      },
      damageType: 'corrupt',
    },
  ],
};

export const qitherDagger: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    stackBuildTechnique,
    stackBuildTechnique,
    normalAttackTechnique,
    normalAttackTechnique,
    stackBuildTechnique,
    normalAttackTechnique,
    trueDamageTechnique,
  ],
  name: 'Qither Dagger',
  description:
    'The remains of beasts infused with an influx of pure qither continue to gather that energy for years to come. By utilizing that gathered energy, this dagger can form a qither dense blade on its hilt. The energies are so focused, that when utilized correctly, nothing can stop the blade from reaching its target. Forming the blade is the major roadblock research has halted at. Due to the vast expenditure of energy, any attempt at creating other varied weapons in this manner result in significantly faster dissipation, leaving the dagger the only successful recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const qitherDaggerPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    stackBuildTechnique,
    stackBuildTechnique,
    plusAttackTechnique,
    plusAttackTechnique,
    stackBuildTechnique,
    plusAttackTechnique,
    trueDamageTechnique,
  ],
  name: 'Qither Dagger+',
  description:
    'The remains of beasts infused with an influx of pure qither continue to gather that energy for years to come. By utilizing that gathered energy, this dagger can form a qither dense blade on its hilt. The energies are so focused, that when utilized correctly, nothing can stop the blade from reaching its target. Forming the blade is the major roadblock research has halted at. Due to the vast expenditure of energy, any attempt at creating other varied weapons in this manner result in significantly faster dissipation, leaving the dagger the only successful recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const qitherDaggerS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    stackBuildTechnique,
    stackBuildTechnique,
    sAttackTechnique,
    sAttackTechnique,
    stackBuildTechnique,
    sAttackTechnique,
    trueDamageTechnique,
  ],
  name: 'Qither Dagger S',
  description:
    'The remains of beasts infused with an influx of pure qither continue to gather that energy for years to come. By utilizing that gathered energy, this dagger can form a qither dense blade on its hilt. The energies are so focused, that when utilized correctly, nothing can stop the blade from reaching its target. Forming the blade is the major roadblock research has halted at. Due to the vast expenditure of energy, any attempt at creating other varied weapons in this manner result in significantly faster dissipation, leaving the dagger the only successful recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('trueDamage', 'Artefact Technique Corrupt Damage'),
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStatUpgrade('qitherPower', 'Artefact Power', {
      tooltip: `Increase <name>Artefact Power</name> granted per stack of <name>${qitherDensityBuff.name}</name> by <num>{change}%</num>`,
    }),
    forge: harmonyStacksStep('qitherStacks', qitherDensityBuff.name, 13),
  },
};

export const qitherDaggerUVI: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    stackBuildTechnique,
    stackBuildTechnique,
    sAttackTechnique,
    sAttackTechnique,
    stackBuildTechnique,
    sAttackTechnique,
    sAttackTechnique,
    trueDamageTechnique,
  ],
  name: 'Qither Dagger U (VI)',
  description:
    'The remains of beasts infused with an influx of pure qither continue to gather that energy for years to come. By utilizing that gathered energy, this dagger can form a qither dense blade on its hilt. The energies are so focused, that when utilized correctly, nothing can stop the blade from reaching its target. Forming the blade is the major roadblock research has halted at. Due to the vast expenditure of energy, any attempt at creating other varied weapons in this manner result in significantly faster dissipation, leaving the dagger the only successful recipe.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: qitherDaggerS,
  upgradeHarmonies: qitherDaggerS.upgradeHarmonies,
};

export const qitherDaggers = [qitherDagger, qitherDaggerPlus, qitherDaggerS, qitherDaggerUVI];
