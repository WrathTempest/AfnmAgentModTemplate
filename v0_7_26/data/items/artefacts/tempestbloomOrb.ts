import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import techniqueIcon from '../../../assets/item/artefact/techniques/icon11.png';
import { galeAspect, thunderAspect } from '../../techniques/cloud/cloud';
import { fragrantBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/artefact/TempestbloomOrb.png';

const perfectedTechnique: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain {[1].amount} of <name>${fragrantBlossom.name}</name> for every <num>10</num> stacks of <name>${galeAspect.name}</name> or <name>${thunderAspect.name}</name> (Maximum gain of <num>3</num> stacks each).`,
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
      condition: { kind: 'buff', buff: galeAspect, count: 10, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 20, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 30, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 10, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 20, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 30, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
  ],
};

const perfectedTechniquePlus: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain {[1].amount} of <name>${fragrantBlossom.name}</name> for every <num>10</num> stacks of <name>${galeAspect.name}</name> or <name>${thunderAspect.name}</name> (Maximum gain of <num>4</num> stacks each).`,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.35, stat: 'artefactpower' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 10, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 20, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 30, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: galeAspect, count: 40, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 10, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 20, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 30, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: { kind: 'buff', buff: thunderAspect, count: 40, mode: 'more' },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
  ],
};

const perfectedTechniqueS: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: `Deal {[0].amount} damage and gain {[1].amount} of <name>${fragrantBlossom.name}</name> for every <num>{[1].condition.count}</num> stacks of <name>${galeAspect.name}</name> or <name>${thunderAspect.name}</name> (Maximum gain of <num>5</num> stacks each).`,
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.4, stat: 'artefactpower', upgradeKey: 'damage' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 10,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 20,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 30,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 40,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 50,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 10,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 20,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 30,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 40,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 50,
        upgradeKey: 'aspectThreshold',
        mode: 'more',
      },
      buff: fragrantBlossom,
      amount: { value: 1, stat: undefined, upgradeKey: 'blossomStacks' },
    },
  ],
};

const description =
  "On command, this orb raises high into the sky above a cultivator. There it gathers the essence of the storm, absorbing countless strikes of lightning and repurposing that power to rain down deadly blossoms upon its wielder's foes. A beautiful display of power, often used in celebrations to dazzle crowds with a stunning floral show that belies its destructive potential.";

export const tempestbloomOrb: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
    perfectedTechnique,
  ],
  name: 'Tempestbloom Orb',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const tempestbloomOrbPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
    perfectedTechniquePlus,
  ],
  name: 'Tempestbloom Orb+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const tempestbloomOrbS: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
    perfectedTechniqueS,
  ],
  name: 'Tempestbloom Orb S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    forge: harmonyStacksStep('blossomStacks', fragrantBlossom.name, 13),
    // Each Blossom needs 10 Aspect stacks, so shaving one off is a tenth: the
    // shortest step on the scale.
    alchemical: harmonyStatStep('aspectThreshold', 'Aspect', 3, {
      step: -1,
      tooltip: `Reduce the <name>${galeAspect.name}</name> and <name>${thunderAspect.name}</name> needed per <name>${fragrantBlossom.name}</name> by <num>{change}</num>`,
    }),
    inscription: harmonyStatUpgrade('stats_overheal', 'Bulwark Overheal'),
    resonance: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    enhancingEcho: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
  },
};
