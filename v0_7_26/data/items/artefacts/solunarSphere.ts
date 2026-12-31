import { moonVfx } from '../../vfx/techniques/moon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';
import { flag } from '../../../util/flag';

import attackIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/SolunarSphere.png';

const eclipseCondition = `${flag(sunlight.name)} > 0 && ${flag(moonlight.name)} > 0`;

const perfectedAttack: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {[0].amount} damage, if there is <name>Moonlight</name> then gain {[1].amount} barrier. If both are present, also heal for {[2].amount}.',
  effects: [
    {
      kind: 'damage',
      condition: { kind: 'buff', buff: sunlight, count: 1, mode: 'more' },
      amount: { value: 0.3, stat: 'artefactpower' },
    },
    {
      kind: 'barrier',
      condition: { kind: 'buff', buff: moonlight, count: 1, mode: 'more' },
      amount: { value: 0.3, stat: 'artefactpower' },
    },
    {
      kind: 'heal',
      condition: { kind: 'condition', condition: eclipseCondition },
      amount: { value: 0.3, stat: 'artefactpower' },
    },
  ],
};

const perfectedAttackPlus: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {[0].amount} damage, if there is <name>Moonlight</name> then gain {[1].amount} barrier. If both are present, also heal for {[2].amount}.',
  effects: [
    {
      kind: 'damage',
      condition: { kind: 'buff', buff: sunlight, count: 1, mode: 'more' },
      amount: { value: 0.35, stat: 'artefactpower' },
    },
    {
      kind: 'barrier',
      condition: { kind: 'buff', buff: moonlight, count: 1, mode: 'more' },
      amount: { value: 0.35, stat: 'artefactpower' },
    },
    {
      kind: 'heal',
      condition: { kind: 'condition', condition: eclipseCondition },
      amount: { value: 0.35, stat: 'artefactpower' },
    },
  ],
};

const perfectedAttackS: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {[0].amount} damage, if there is <name>Moonlight</name> then gain {[1].amount} barrier. If both are present, also heal for {[2].amount}.',
  effects: [
    {
      kind: 'damage',
      condition: { kind: 'buff', buff: sunlight, count: 1, mode: 'more' },
      amount: { value: 0.4, stat: 'artefactpower', upgradeKey: 'damage' },
    },
    {
      kind: 'barrier',
      condition: { kind: 'buff', buff: moonlight, count: 1, mode: 'more' },
      amount: { value: 0.4, stat: 'artefactpower', upgradeKey: 'barrier' },
    },
    {
      kind: 'heal',
      condition: { kind: 'condition', condition: eclipseCondition },
      amount: { value: 0.4, stat: 'artefactpower', upgradeKey: 'heal' },
    },
  ],
};

const perfectedDescription =
  'Many think beasts are all of a single origin, but scholars have long known this to be false. The current thinking posits three distinct sources. The first are spirit beasts, those that form inexplicably throughout the world. Though strange, they are otherwise natural to our lands. The second are firmament beasts, those who ride down from the heavens aboard falling stars. Twisted abominations that corrupt and destroy all they touch. But it is the third that is most fascinating. Primordial beasts, the creatures that came from <i>before</i>. Woe be to any encountering one of these walking calamities, as their strength eclipses all who have come since.';

export const solunarSphere: ArtefactItem = {
  vfx: [moonVfx],
  kind: 'artefact',
  techniques: [
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
    perfectedAttack,
  ],
  name: 'Solunar Sphere',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const solunarSpherePlus: ArtefactItem = {
  vfx: [moonVfx],
  kind: 'artefact',
  techniques: [
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
    perfectedAttackPlus,
  ],
  name: 'Solunar Sphere+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const solunarSphereS: ArtefactItem = {
  vfx: [moonVfx],
  kind: 'artefact',
  techniques: [
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
    perfectedAttackS,
  ],
  name: 'Solunar Sphere S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
    inscription: harmonyStatUpgrade('heal', 'Artefact Technique Healing'),
  },
};
