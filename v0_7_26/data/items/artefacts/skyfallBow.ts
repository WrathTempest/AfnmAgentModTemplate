import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import drawIcon from '../../../assets/item/artefact/techniques/icon3.png';
import unleashIcon from '../../../assets/item/artefact/techniques/icon8.png';
import { Buff } from '../../../types/buff';

import icon from '../../../assets/item/artefact/skyfallBow.png';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

const storedPower: Buff = {
  name: 'Stored Power',
  icon: drawIcon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const draw: ArtefactTechnique = {
  icon: drawIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: storedPower,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const unleash: ArtefactTechnique = {
  icon: unleashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'artefactpower',
      },
    },
  ],
};

const unleashPlus: ArtefactTechnique = {
  icon: unleashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'artefactpower',
      },
    },
  ],
};

const unleashIV: ArtefactTechnique = {
  icon: unleashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.2,
        stat: 'artefactpower',
        upgradeKey: 'skyfallDamage',
      },
    },
  ],
};

export const skyfallBow: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [draw, draw, draw, draw, unleash],
  name: 'Skyfall Bow',
  description:
    "An artefact-bow that forms its arrows out of pure qi, before unleashing them on the wielder's foes to deadly effect. Developed by the fabled Captain Lin Gian, centuries ago, this has served as the backbone of the Shen Henda defence system, allowing it to easily fend off the yearly beast wave with a hail of death.",
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const skyfallBowPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [draw, draw, draw, draw, unleashPlus],
  name: 'Skyfall Bow+',
  description:
    "An artefact-bow that forms its arrows out of pure qi, before unleashing them on the wielder's foes to deadly effect. Developed by the fabled Captain Lin Gian, centuries ago, this has served as the backbone of the Shen Henda defence system, allowing it to easily fend off the yearly beast wave with a hail of death.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const skyfallBowIV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [draw, draw, draw, draw, draw, unleashIV],
  name: 'Skyfall Bow (IV)',
  description:
    "An artefact-bow that forms its arrows out of pure qi, before unleashing them on the wielder's foes to deadly effect. Developed by the fabled Captain Lin Gian, centuries ago, this has served as the backbone of the Shen Henda defence system, allowing it to easily fend off the yearly beast wave with a hail of death.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  upgradedFrom: skyfallBowPlus,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('skyfallDamage', 'Artefact Technique Damage', {
        tooltip:
          'Increase <name>Skyfall Bow</name> <name>Unleash</name> damage by <num>{change}%</num>',
      }),
  },
};

export const skyfallBows = [skyfallBow, skyfallBowPlus, skyfallBowIV];
