import { fragrantVfx } from '../../vfx/techniques/fragrant';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import techniqueIcon from '../../../assets/item/artefact/techniques/icon11.png';
import { galeAspect } from '../../techniques/cloud/cloud';
import { fragrantBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/artefact/floralTempestOrb.png';
import { tempestbloomOrb, tempestbloomOrbPlus, tempestbloomOrbS } from './tempestbloomOrb';

const technique: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain <num>1</num> stack of <name>${fragrantBlossom.name}</name> for every <num>10</num> stacks of <name>${galeAspect.name}</name> (Up to <num>3</num> times).`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 10,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 20,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 30,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const techniquePlus: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain <num>1</num> stack of <name>${fragrantBlossom.name}</name> for every <num>10</num> stacks of <name>${galeAspect.name}</name> (Up to <num>4</num> times).`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 10,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 20,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 30,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 40,
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const techniqueS: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain {[1].amount} of <name>${fragrantBlossom.name}</name> for every <num>{[1].condition.count}</num> stacks of <name>${galeAspect.name}</name> (Up to <num>5</num> times).`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 10,
        mode: 'more',
        upgradeKey: 'galeReq',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 20,
        mode: 'more',
        upgradeKey: 'galeReq',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 30,
        mode: 'more',
        upgradeKey: 'galeReq',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 40,
        mode: 'more',
        upgradeKey: 'galeReq',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 50,
        mode: 'more',
        upgradeKey: 'galeReq',
      },
      buff: fragrantBlossom,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
  ],
};

export const floralTempestOrb: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [technique, technique, technique, technique, technique, technique],
  name: 'Floral Tempest Orb',
  description:
    "On command, this orb raises high into the sky above a cultivator. There it gathers the essence of the gale, absorbing countless strikes of lightning and repurposing that power to rain down deadly blossoms upon its wielder's foes.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const floralTempestOrbPlus: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [
    techniquePlus,
    techniquePlus,
    techniquePlus,
    techniquePlus,
    techniquePlus,
    techniquePlus,
  ],
  name: 'Floral Tempest Orb+',
  description:
    "On command, this orb raises high into the sky above a cultivator. There it gathers the essence of the gale, absorbing countless strikes of lightning and repurposing that power to rain down deadly blossoms upon its wielder's foes.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const floralTempestOrbS: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [techniqueS, techniqueS, techniqueS, techniqueS, techniqueS, techniqueS],
  name: 'Floral Tempest Orb S',
  description:
    "On command, this orb raises high into the sky above a cultivator. There it gathers the essence of the gale, absorbing countless strikes of lightning and repurposing that power to rain down deadly blossoms upon its wielder's foes.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage', { threshold: 3 }),
    alchemical: harmonyStacksStep('blossomStacks', 'Fragrant Blossom', 13),
    inscription: harmonyStatUpgrade('galeReq', 'Gale', {
        threshold: 8,
        percent: -50,
        tooltip: 'Reduce required <name>Gale</name> by <num>50%</num>',
      }),
  },
};

export const floralTempestOrbUV: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [techniqueS, techniqueS, techniqueS, techniqueS, techniqueS, techniqueS, techniqueS],
  name: 'Floral Tempest Orb U (V)',
  description:
    "On command, this orb raises high into the sky above a cultivator. There it gathers the essence of the gale, absorbing countless strikes of lightning and repurposing that power to rain down deadly blossoms upon its wielder's foes.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: floralTempestOrbS,
  upgradeHarmonies: floralTempestOrbS.upgradeHarmonies,
};

export const floralTempestOrbs = [
  floralTempestOrb,
  floralTempestOrbPlus,
  floralTempestOrbS,
  floralTempestOrbUV,
  tempestbloomOrb,
  tempestbloomOrbPlus,
  tempestbloomOrbS,
];
