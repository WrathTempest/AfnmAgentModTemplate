import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { sunlight, moonlight } from '../../techniques/celestial/celestial';

import attackIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/dualitySphere.png';
import { solunarSphere, solunarSpherePlus, solunarSphereS } from './solunarSphere';

const attack: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {damage.amount} damage, if there is <name>Moonlight</name> then gain {barrier.amount} barrier.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: sunlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: moonlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackPlus: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {damage.amount} damage, if there is <name>Moonlight</name> then gain {barrier.amount} barrier.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: sunlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: moonlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackS: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If there is <name>Sunlight</name> then deal {damage.amount} damage, if there is <name>Moonlight</name> then gain {barrier.amount} barrier.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: sunlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'buff',
        buff: moonlight,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },
  ],
};

export const dualitySphere: ArtefactItem = {
  kind: 'artefact',
  techniques: [attack, attack, attack, attack, attack, attack],
  name: 'Duality Sphere',
  description:
    'Where the Eclipse Lord comes from is unknown. Whether it be terrestrial beast or firmament descender, its link to the heavens above is undeniable. This artefact, crafted with its remnants, resonates with the celestial bodies, channelling their power to devastating effect.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const dualitySpherePlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [attackPlus, attackPlus, attackPlus, attackPlus, attackPlus, attackPlus],
  name: 'Duality Sphere+',
  description:
    'Where the Eclipse Lord comes from is unknown. Whether it be terrestrial beast or firmament descender, its link to the heavens above is undeniable. This artefact, crafted with its remnants, resonates with the celestial bodies, channelling their power to devastating effect.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const dualitySphereS: ArtefactItem = {
  kind: 'artefact',
  techniques: [attackS, attackS, attackS, attackS, attackS, attackS],
  name: 'Duality Sphere S',
  description:
    'Where the Eclipse Lord comes from is unknown. Whether it be terrestrial beast or firmament descender, its link to the heavens above is undeniable. This artefact, crafted with its remnants, resonates with the celestial bodies, channelling their power to devastating effect.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier', { threshold: 3 }),
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage', { threshold: 3 }),
  },
};

export const dualitySphereUV: ArtefactItem = {
  kind: 'artefact',
  techniques: [attackS, attackS, attackS, attackS, attackS, attackS, attackS],
  name: 'Duality Sphere U (V)',
  description:
    'Where the Eclipse Lord comes from is unknown. Whether it be terrestrial beast or firmament descender, its link to the heavens above is undeniable. This artefact, crafted with its remnants, resonates with the celestial bodies, channelling their power to devastating effect.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: dualitySphereS,
  upgradeHarmonies: dualitySphereS.upgradeHarmonies,
};

export const dualitySpheres = [
  dualitySphere,
  dualitySpherePlus,
  dualitySphereS,
  dualitySphereUV,
  solunarSphere,
  solunarSpherePlus,
  solunarSphereS,
];
