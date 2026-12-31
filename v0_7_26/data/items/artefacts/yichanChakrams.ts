import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import star1Icon from '../../../assets/item/artefact/techniques/icon4.png';
import star2Icon from '../../../assets/item/artefact/techniques/icon15.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon7.png';

import icon from '../../../assets/item/artefact/yichanChakrams.png';
import { Buff } from '../../../types/buff';

const starShine: Buff = {
  name: 'Starshine',
  icon: star1Icon,
  canStack: true,
  stats: {
    critchance: {
      value: 15,
      stat: undefined,
      upgradeKey: 'critChance',
    },
    critmultiplier: {
      value: 50,
      stat: undefined,
      upgradeKey: 'critMult',
    },
  },
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const starBurn: Buff = {
  name: 'Starburn',
  icon: star2Icon,
  canStack: true,
  maxStacks: 30,
  stats: undefined,
  afterTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.1,
        stat: 'artefactpower',
        scaling: 'stacks',
        upgradeKey: 'debuffDamage',
      },
    },
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const attack: ArtefactTechnique = {
  icon: attackIcon,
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

const starBuff: ArtefactTechnique = {
  icon: star1Icon,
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
      buff: starShine,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const starBuffPlus: ArtefactTechnique = {
  icon: star1Icon,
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
      buff: starShine,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const starBuffS: ArtefactTechnique = {
  icon: star1Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      buff: starShine,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

const starDebuff: ArtefactTechnique = {
  icon: star2Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: starBurn,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const starDebuffPlus: ArtefactTechnique = {
  icon: star2Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: starBurn,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const starDebuffS: ArtefactTechnique = {
  icon: star2Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffTarget',
      buff: starBurn,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'debuffStacks',
      },
    },
  ],
};

export const yichanChakrams: ArtefactItem = {
  kind: 'artefact',
  techniques: [starBuff, attack, attack, starDebuff, attack, attack],
  name: 'Yichan Chakrams',
  description: `Flying circular blades popularised by the dancers ever-present within the Yichan Court. The women that always attended the Emperor received the best training, and the best of weaponry, to ensure that any who might insult the Celestial Progenitor would be swiftly dealt with.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const yichanChakramsPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [starBuffPlus, attack, attack, starDebuffPlus, attack, attack],
  name: 'Yichan Chakrams+',
  description: `Flying circular blades popularised by the dancers ever-present within the Yichan Court. The women that always attended the Emperor received the best training, and the best of weaponry, to ensure that any who might insult the Celestial Progenitor would be swiftly dealt with.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const yichanChakramsS: ArtefactItem = {
  kind: 'artefact',
  techniques: [starBuffS, attack, attack, starDebuffS, attack, attack],
  name: 'Yichan Chakrams S',
  description: `Flying circular blades popularised by the dancers ever-present within the Yichan Court. The women that always attended the Emperor received the best training, and the best of weaponry, to ensure that any who might insult the Celestial Progenitor would be swiftly dealt with.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('stacks', starShine.name, 8, { step: 2 }),
    alchemical: harmonyStacksStep('debuffStacks', starBurn.name, 8, { step: 2 }),
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage', { threshold: 3 }),
    inscription: harmonyStatUpgrade('debuffDamage', starBurn.name, { threshold: 13, percent: 100 }),
    enhancingEcho: harmonyStatUpgrade('critChance', 'Crit Chance', { percent: 10 }),
    eccentricDecree: harmonyStatUpgrade('critMult', 'Crit Multiplier'),
  },
};

export const yichanChakramsUV: ArtefactItem = {
  kind: 'artefact',
  techniques: [starBuffS, attack, attack, starDebuffS, attack, attack, attack],
  name: 'Yichan Chakrams U (V)',
  description: `Flying circular blades popularised by the dancers ever-present within the Yichan Court. The women that always attended the Emperor received the best training, and the best of weaponry, to ensure that any who might insult the Celestial Progenitor would be swiftly dealt with.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: yichanChakramsS,
  upgradeHarmonies: yichanChakramsS.upgradeHarmonies,
};

export const yichanChakramss = [
  yichanChakrams,
  yichanChakramsPlus,
  yichanChakramsS,
  yichanChakramsUV,
];
