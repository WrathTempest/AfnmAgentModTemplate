import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import {
  beserkSuffering, //lose defense, deal maxhp damage AND take maxhp damage on each technique --- CAN STACK
  burrowingContamination,
  cyclicCorruption, //big power, health, defense debuff -- likely tie into conditionals to allow
  twistedEmpowerment, //big power, small barrier per technique, damageSelf true damage per technique
} from '../../techniques/none/starObservers/starBuffs';
import atkicon from '../../../assets/item/artefact/techniques/icon11.png';
import burrowIcon from '../../../assets/item/artefact/techniques/burrowingInfestation.png';
import beserkIcon from '../../../assets/item/artefact/techniques/beserkSuffering.png';
import twistedIcon from '../../../assets/item/artefact/techniques/twistedEmpowerment.png';
import icon from '../../../assets/item/artefact/remnantSaber.png';

const bigDebuffTechnique: ArtefactTechnique = {
  icon: burrowIcon,
  tooltip: `If <name>${cyclicCorruption.name}</name> is at least <num>1</num> then inflict {buffTarget.amount} of {buffTarget.buff}.`,
  effects: [
    {
      kind: 'buffTarget',
      buff: burrowingContamination,
      condition: {
        kind: 'buff',
        buff: cyclicCorruption,
        mode: 'more',
        count: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'burrowStacks',
      },
    },
  ],
};

const debuffTechnique: ArtefactTechnique = {
  icon: beserkIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: beserkSuffering,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const debuffTechniquePlus: ArtefactTechnique = {
  icon: beserkIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: beserkSuffering,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'beserkStacks',
      },
    },
  ],
};

const debuffTechniqueS: ArtefactTechnique = {
  icon: beserkIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: beserkSuffering,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'beserkStacks',
      },
    },
  ],
};

const buffTechnique: ArtefactTechnique = {
  icon: twistedIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: twistedEmpowerment,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const atkTechniqueII: ArtefactTechnique = {
  icon: atkicon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
  ],
};

const atkTechniqueIII: ArtefactTechnique = {
  icon: atkicon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
  ],
};

const atkTechniqueIV: ArtefactTechnique = {
  icon: atkicon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.45,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const atkTechniqueV: ArtefactTechnique = {
  icon: atkicon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

export const remnantSaber: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [bigDebuffTechnique, debuffTechnique, buffTechnique, atkTechniqueII],
  name: 'Remnant Saber',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const remnantSaberPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [bigDebuffTechnique, debuffTechniquePlus, buffTechnique, atkTechniqueII],
  name: 'Remnant Saber+',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const remnantSaberIII: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechnique,
    buffTechnique,
    atkTechniqueIII,
    atkTechniqueIII,
  ],
  name: 'Remnant Saber (III)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const remnantSaberIIIPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechniquePlus,
    buffTechnique,
    atkTechniqueIII,
    atkTechniqueIII,
  ],
  name: 'Remnant Saber+ (III)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const remnantSaberIV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechnique,
    buffTechnique,
    atkTechniqueIV,
    atkTechniqueIV,
    atkTechniqueIV,
  ],
  name: 'Remnant Saber (IV)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const remnantSaberIVPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechniquePlus,
    buffTechnique,
    atkTechniqueIV,
    atkTechniqueIV,
    atkTechniqueIV,
  ],
  name: 'Remnant Saber+ (IV)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const remnantSaberIVS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechniqueS,
    buffTechnique,
    atkTechniqueIV,
    atkTechniqueIV,
    atkTechniqueIV,
  ],
  name: 'Remnant Saber S (IV)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('beserkStacks', beserkSuffering.name, 6),
    alchemical: harmonyStacksStep('burrowStacks', burrowingContamination.name, 13),
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage', { threshold: 3 }),
    inscription: harmonyStatUpgrade('trueDamage', 'True Damage', {
        percent: -20,
        tooltip: `Reduce <name>True Damage</name> penalty on <name>${twistedEmpowerment.name}</name> by <num>{change}%</num>`,
      }),
    eccentricDecree: harmonyStatUpgrade('barrier', 'Barrier', {
        tooltip: `Increase <name>Barrier</name> gained from <name>${twistedEmpowerment.name}</name> by <num>{change}%</num>`,
      }),
    enhancingEcho: harmonyStatUpgrade('power', 'Power', {
        tooltip: `Increase <name>Power</name> gained from <name>${twistedEmpowerment.name}</name> by <num>{change}%</num>`,
      }),
  },
};

export const remnantSaberUV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    bigDebuffTechnique,
    debuffTechniquePlus,
    buffTechnique,
    atkTechniqueV,
    atkTechniqueV,
    atkTechniqueV,
    atkTechniqueV,
  ],
  name: 'Remnant Saber U (IV)',
  description:
    'An ominous blade forged using the remains of invaders beyond the limits of the skies. Attacks on your enemies with this saber will slowly contaminate their energies, weakening them and potentially even throwing them into a berserk frenzy. Simply wielding this saber proves challenging, as isolating the self immolating effects proves impossible, though its effectiveness against enemies does tempt some to toughen up and use it anyway.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: remnantSaberIVS,
  upgradeHarmonies: remnantSaberIVS.upgradeHarmonies,
};

export const remnantSabers = [
  remnantSaber,
  remnantSaberIII,
  remnantSaberIV,
  remnantSaberUV,
  remnantSaberIIIPlus,
  remnantSaberIVPlus,
  remnantSaberIVS,
  remnantSaberPlus,
];
