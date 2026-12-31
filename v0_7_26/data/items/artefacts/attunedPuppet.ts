import { bloodVfx } from '../../vfx/techniques/blood';
import { fragrantVfx } from '../../vfx/techniques/fragrant';
import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactTechnique, ArtefactItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon2.png';
import channelAttunementIcon from '../../../assets/item/artefact/techniques/icon14.png';
import { bloodReinforcement } from '../../techniques/blood/blood';
import { fragrantBlossom } from '../../techniques/blossom/blossom';
import { flow } from '../../techniques/fist/flow';
import { clouds } from '../../techniques/cloud/cloud';
import { sunlight } from '../../techniques/celestial/celestial';
import { metalShard } from '../../techniques/weapon/weapon';

import iconBlood from '../../../assets/item/artefact/attunedPuppetBlood.png';
import iconBlossom from '../../../assets/item/artefact/attunedPuppetBlossom.png';
import iconFist from '../../../assets/item/artefact/attunedPuppetFist.png';
import iconCloud from '../../../assets/item/artefact/attunedPuppetCloud.png';
import iconCelestial from '../../../assets/item/artefact/attunedPuppetCelestial.png';
import iconWeapon from '../../../assets/item/artefact/attunedPuppetWeapon.png';
import iconChromatic from '../../../assets/item/artefact/attunedPuppetChromatic.png';

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const channelAttunementBlood: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetBlood: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [channelAttunementBlood, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Blood)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of blood.',
  icon: iconBlood,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', bloodReinforcement.name, 4),
  },
};

const channelAttunementBlossom: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetBlossom: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [channelAttunementBlossom, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Blossom)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of blossom.',
  icon: iconBlossom,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', fragrantBlossom.name, 4),
  },
};

const channelAttunementFist: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetFist: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [channelAttunementFist, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Fist)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of fist.',
  icon: iconFist,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', flow.name, 4),
  },
};

const channelAttunementCloud: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetCloud: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [channelAttunementCloud, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Cloud)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of cloud.',
  icon: iconCloud,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', clouds.name, 4),
  },
};

const channelAttunementCelestial: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetCelestial: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [channelAttunementCelestial, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Celestial)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of celestial.',
  icon: iconCelestial,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', sunlight.name, 4),
  },
};

const channelAttunementWeapon: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const attunedPuppetWeapon: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [channelAttunementWeapon, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Weapon)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a crystal of weapon.',
  icon: iconWeapon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', metalShard.name, 4),
  },
};

const channelAttunementChromatic: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'bloodStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'cloudStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'fistStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'weaponStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'celestialStacks',
      },
    },
  ],
};

export const attunedPuppetChromatic: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [channelAttunementChromatic, attack, attack, attack, attack, attack],
  name: 'Attuned Puppet (Chromatic)',
  description:
    'An artefact-puppet fashioned in the great puppet manufactory within the Northern Wastes. Attuned with a chromatic crystal.',
  icon: iconChromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStacksStep('bloodStacks', bloodReinforcement.name, 3),
    inscription: harmonyStacksStep('cloudStacks', clouds.name, 5),
    resonance: harmonyStacksStep('fistStacks', flow.name, 5),
    formless: harmonyStacksStep('weaponStacks', metalShard.name, 3),
    enhancingEcho: harmonyStacksStep('blossomStacks', fragrantBlossom.name, 5),
    eccentricDecree: harmonyStacksStep('celestialStacks', sunlight.name, 8),
  },
};

export const attunedPuppets = [
  attunedPuppetBlood,
  attunedPuppetBlossom,
  attunedPuppetFist,
  attunedPuppetCloud,
  attunedPuppetCelestial,
  attunedPuppetWeapon,
  attunedPuppetChromatic,
];
