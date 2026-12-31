import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon2.png';
import barrierIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/shatterstrike.png';

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'artefactpower',
      },
      damageType: 'disruption',
    },
  ],
};

const barrier: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackPlus: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'artefactpower',
      },
      damageType: 'disruption',
    },
  ],
};

const barrierPlus: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackS: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
      damageType: 'disruption',
    },
  ],
};

const barrierS: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.6,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },
  ],
};

export const shatterstrike: ArtefactItem = {
  kind: 'artefact',
  techniques: [barrier, attack, barrier, attack, barrier, attack, barrier],
  name: 'Shatterstrike',
  description:
    "A cultivator's barrier is a manifestation of their qi that protects their body from harm. Normally, this is almost impossible to interact with save to weaken the cultivator themselves. The Whisperfrost embedded in the heart of this artefact breaks that rule, shattering barriers and channelling the qi within back to its wielder.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const shatterstrikePlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    barrierPlus,
    attackPlus,
    barrierPlus,
    attackPlus,
    barrierPlus,
    attackPlus,
    barrierPlus,
  ],
  name: 'Shatterstrike+',
  description:
    "A cultivator's barrier is a manifestation of their qi that protects their body from harm. Normally, this is almost impossible to interact with save to weaken the cultivator themselves. The Whisperfrost embedded in the heart of this artefact breaks that rule, shattering barriers and channelling the qi within back to its wielder.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const shatterstrikeS: ArtefactItem = {
  kind: 'artefact',
  techniques: [barrierS, attackS, barrierS, attackS, barrierS, attackS, barrierS],
  name: 'Shatterstrike S',
  description:
    "A cultivator's barrier is a manifestation of their qi that protects their body from harm. Normally, this is almost impossible to interact with save to weaken the cultivator themselves. The Whisperfrost embedded in the heart of this artefact breaks that rule, shattering barriers and channelling the qi within back to its wielder.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    forge: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
  },
};

export const shatterstrikeUVI: ArtefactItem = {
  kind: 'artefact',
  techniques: [barrierS, attackS, barrierS, attackS, barrierS, attackS, barrierS, attackS],
  name: 'Shatterstrike U (VI)',
  description:
    "A cultivator's barrier is a manifestation of their qi that protects their body from harm. Normally, this is almost impossible to interact with save to weaken the cultivator themselves. The Whisperfrost embedded in the heart of this artefact breaks that rule, shattering barriers and channelling the qi within back to its wielder.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: shatterstrikeS,
  upgradeHarmonies: shatterstrikeS.upgradeHarmonies,
};

export const shatterstrikes = [shatterstrike, shatterstrikePlus, shatterstrikeS, shatterstrikeUVI];
