import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import { Buff } from '../../../types/buff';
import icon from '../../../assets/item/artefact/skypiercer.png';
import icon2 from '../../../assets/item/artefact/skypiercerRestored.png';

import buff1Icon from '../../../assets/item/artefact/techniques/icon2.png';
import buff2Icon from '../../../assets/item/artefact/techniques/icon3.png';
import buff3Icon from '../../../assets/item/artefact/techniques/icon5.png';
import buff4Icon from '../../../assets/item/artefact/techniques/icon10.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';

const pierceTheSky: Buff = {
  name: 'Pierce the Sky',
  icon: icon2,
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

const pierceTheSky2: Buff = {
  name: 'Pierce the Sky',
  icon: icon2,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
      upgradeKey: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const cadence3: Buff = {
  name: 'Third Skyfall Cadence',
  icon: buff1Icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const cadence5: Buff = {
  name: 'Fifth Skyfall Cadence',
  icon: buff2Icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const cadence7: Buff = {
  name: 'Seventh Skyfall Cadence',
  icon: buff3Icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const cadence9: Buff = {
  name: 'Ninth Skyfall Cadence',
  icon: buff4Icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const buff: ArtefactTechnique = {
  icon: icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: pierceTheSky,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const buff2: ArtefactTechnique = {
  icon: icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: pierceTheSky2,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const attackI: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const attackIII: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: `Deal {[0].amount} damage.
    <br/>
    If you have <num>3</num> stacks of <n>Third Skyfall Cadence</n>, deal {[1].amount} damage and consume them all.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: 2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence3.name,
      },
    },
  ],
};

const attackIV: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: `Deal {[0].amount} damage.
    <br/>
    If you have <num>3</num> stacks of <n>Third Skyfall Cadence</n>, deal {[1].amount} damage and consume them all.
    <br/>
    If you have <num>5</num> stacks of <n>Fifth Skyfall Cadence</n>, deal {[2].amount} damage and consume them all.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: 2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      amount: {
        value: 3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },

    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence3.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence5.name,
      },
    },
  ],
};

const attackV: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: `Deal {[0].amount} damage.
    <br/>
    If you have <num>3</num> stacks of <n>Third Skyfall Cadence</n>, deal {[1].amount} damage and consume them all.
    <br/>
    If you have <num>5</num> stacks of <n>Fifth Skyfall Cadence</n>, deal {[2].amount} damage and consume them all.
    <br/>
    If you have <num>7</num> stacks of <n>Seventh Skyfall Cadence</n>, deal {[3].amount} damage and consume them all.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: 2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      amount: {
        value: 3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence7,
        mode: 'equal',
        count: 7,
      },
      amount: {
        value: 4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },

    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence3.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence5.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence7,
        mode: 'equal',
        count: 7,
      },
      buff: cadence7,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence7.name,
      },
    },
  ],
};

const attackVI: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: `Deal {[0].amount} damage.
    <br/>
    If you have <num>3</num> stacks of <n>Third Skyfall Cadence</n>, deal {[1].amount} damage and consume them all.
    <br/>
    If you have <num>5</num> stacks of <n>Fifth Skyfall Cadence</n>, deal {[2].amount} damage and consume them all.
    <br/>
    If you have <num>7</num> stacks of <n>Seventh Skyfall Cadence</n>, deal {[3].amount} damage and consume them all.
    <br/>
    If you have <num>9</num> stacks of <n>Ninth Skyfall Cadence</n>, deal {[4].amount} damage and consume them all.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      amount: {
        value: 2,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      amount: {
        value: 3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence7,
        mode: 'equal',
        count: 7,
      },
      amount: {
        value: 4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: cadence9,
        mode: 'equal',
        count: 9,
      },
      amount: {
        value: 5,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },

    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence3,
        mode: 'equal',
        count: 3,
      },
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence3.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence5,
        mode: 'equal',
        count: 5,
      },
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence5.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence7,
        mode: 'equal',
        count: 7,
      },
      buff: cadence7,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence7.name,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: cadence9,
        mode: 'equal',
        count: 9,
      },
      buff: cadence9,
      amount: {
        value: 1,
        stat: undefined,
        scaling: cadence9.name,
      },
    },
  ],
};

const cadenceBuffIII: Buff = {
  name: 'Skypiercer (III)',
  icon: icon,
  canStack: false,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stats: undefined,
  stacks: 1,
};

const cadenceBuffIV: Buff = {
  name: 'Skypiercer (IV)',
  icon: icon,
  canStack: false,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stats: undefined,
  stacks: 1,
};

const cadenceBuffV: Buff = {
  name: 'Skypiercer (V)',
  icon: icon,
  canStack: false,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence7,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stats: undefined,
  stacks: 1,
};

const cadenceBuffVI: Buff = {
  name: 'Skypiercer (VI)',
  icon: icon,
  canStack: false,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: cadence3,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence5,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence7,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: cadence9,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stats: undefined,
  stacks: 1,
};

const skypiercerHarmonies = {
  forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  resonance: harmonyStatUpgrade('power', 'Pierce the Sky Power'),
};

export const skypiercer: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer',
  description:
    'A powerful artefact left behind by an unknown cultivator long long ago. Ever since, it has been wielded by the Elders of Liang Tiao Village, protecting the village from the ravages of spirit beasts.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  techniques: [buff, buff, attackI],
};

export const skypiercerII: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer (II)',
  description:
    'A powerful artefact left behind by an unknown cultivator long long ago. The Elders of Liang Tiao Village have long held the belief that it was designed to strike down beasts far beyond those found in such a remote region, as design has it flying high into the sky before descending like a bolt from the heavens.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  techniques: [buff2, buff2, buff2, attackI],
  upgradedFrom: skypiercer,
  minimumPotential: 2,
  upgradeHarmonies: skypiercerHarmonies,
};

export const skypiercerIII: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer (III)',
  description:
    'A powerful artefact left behind by an unknown cultivator long long ago. It is said the long-lost wanderer wielded a dazzling array of weaponry that would appear and disappear in the blink of an eye from their spatial ring, surrounding them in a storm of steel.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  buffs: [
    {
      buff: cadenceBuffIII,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  techniques: [buff2, buff2, buff2, buff2, attackIII],
  upgradedFrom: skypiercerII,
  minimumPotential: 4,
  upgradeHarmonies: skypiercerHarmonies,
};

export const skypiercerIV: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer (IV)',
  description:
    'A powerful artefact left behind by an unknown cultivator long long ago. Ancient inscriptions along its length tell a story of its creation in the days of the Azurite, a weapon to be wielded to destroy the tyrannical overlord beasts that once ruled the sky.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  buffs: [
    {
      buff: cadenceBuffIV,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  techniques: [buff2, buff2, buff2, buff2, buff2, attackIV],
  upgradedFrom: skypiercerIII,
  minimumPotential: 5,
  upgradeHarmonies: skypiercerHarmonies,
};

export const skypiercerV: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer (V)',
  description:
    'Stories are told in Liang Tiao Village of the history of this weapon, passed down through generations of elders and before, when it was passed down through a succession of worthy wielders. It is said that it once pierced a spirit beast so powerful that it tore through the sky itself, leaving a permanent scar in the clouds that can still be seen to this day.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: cadenceBuffV,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  techniques: [buff2, buff2, buff2, buff2, buff2, buff2, attackV],
  upgradedFrom: skypiercerIV,
  minimumPotential: 6,
  upgradeHarmonies: skypiercerHarmonies,
};

export const skypiercerVI: ArtefactItem = {
  kind: 'artefact',
  name: 'Skypiercer (VI)',
  description:
    'Enhanced almost back to its former glory, this flying spear shines with a brilliance that rivals the sun itself. When unleashed, the strikes of this weapon pierce the heavens and shake the earth, a testament to the power of the long-lost one who forged it and the legacy they left behind in this world.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  buffs: [
    {
      buff: cadenceBuffVI,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  techniques: [buff2, buff2, buff2, buff2, buff2, buff2, buff2, attackVI],
  upgradedFrom: skypiercerV,
  minimumPotential: 7,
  upgradeHarmonies: skypiercerHarmonies,
};

export const skypiercers = [
  skypiercer,
  skypiercerII,
  skypiercerIII,
  skypiercerIV,
  skypiercerV,
  skypiercerVI,
];
