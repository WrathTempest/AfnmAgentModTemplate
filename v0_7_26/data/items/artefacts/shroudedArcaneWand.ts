import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import buffIcon from '../../../assets/item/artefact/techniques/icon1.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';

import icon from '../../../assets/item/artefact/shroudedArcaneWand.png';
import { Buff } from '../../../types/buff';
import { getToxicity } from '../../../util/getToxicity';

const arcaneAura: Buff = {
  name: 'Aura of the Arcane',
  icon: buffIcon,
  canStack: true,
  stats: {
    maxtoxicity: {
      value: getToxicity('bodyForging', 0.05),
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'toxic',
    },
  },
  stacks: 1,
};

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

const arcaneBuff: ArtefactTechnique = {
  icon: buffIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.05,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      buff: arcaneAura,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const shroudedArcaneWand: ArtefactItem = {
  kind: 'artefact',
  techniques: [arcaneBuff, attack, attack, attack, attack, attack],
  name: 'Shrouded Arcane Wand',
  description: `A wand forged from a melding of powerful natural treasures. When contacting the skin of the wielder, it draws out the toxins that linger within them, allowing flagrant consumption of even the most potent of pills.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const shroudedArcaneWandPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [arcaneBuff, attack, arcaneBuff, attack, attack, attack],
  name: 'Shrouded Arcane Wand+',
  description: `A wand forged from a melding of powerful natural treasures. When contacting the skin of the wielder, it draws out the toxins that linger within them, allowing flagrant consumption of even the most potent of pills.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const shroudedArcaneWandS: ArtefactItem = {
  kind: 'artefact',
  techniques: [arcaneBuff, attack, arcaneBuff, attack, arcaneBuff, attack],
  name: 'Shrouded Arcane Wand S',
  description: `A wand forged from a melding of powerful natural treasures. When contacting the skin of the wielder, it draws out the toxins that linger within them, allowing flagrant consumption of even the most potent of pills.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatStep('toxic', 'Max Toxicity', 13, {
        step: 10,
        tooltip:
          'Increase the <name>Max Toxicity</name> each <name>Aura of the Arcane</name> grants by <num>{change}</num>',
      }),
    alchemical: harmonyStacksStep('stacks', arcaneAura.name, 13, { step: 2 }),
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  },
};

export const shroudedArcaneWandUV: ArtefactItem = {
  kind: 'artefact',
  techniques: [arcaneBuff, attack, arcaneBuff, attack, arcaneBuff, attack, arcaneBuff],
  name: 'Shrouded Arcane Wand U (V)',
  description: `A wand forged from a melding of powerful natural treasures. When contacting the skin of the wielder, it draws out the toxins that linger within them, allowing flagrant consumption of even the most potent of pills.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: shroudedArcaneWandS,
  upgradeHarmonies: shroudedArcaneWandS.upgradeHarmonies,
};

export const shroudedArcaneWands = [
  shroudedArcaneWand,
  shroudedArcaneWandPlus,
  shroudedArcaneWandS,
  shroudedArcaneWandUV,
];
