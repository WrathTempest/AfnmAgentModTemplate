import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon1 from '../../../assets/item/artefact/RustyStick.png';
import icon2 from '../../../assets/item/artefact/MonkeyFightingStaff.png';
import icon3 from '../../../assets/item/artefact/MonkeyKingsStaffVI.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import stunIcon from '../../../assets/item/artefact/techniques/icon7.png';

const createStunningBlow = (chance: number, reduction: number): ArtefactTechnique => {
  const staffReeling: Buff = {
    name: `Reeling`,
    icon: stunIcon,
    canStack: false,
    stacks: 1,
    stats: {},
    techniqueAmplifierEffects: [
      { amplifier: { value: 1 - reduction / 100, stat: undefined }, appliesTo: ['damage'] },
    ],
    afterTechniqueEffects: [{ kind: 'negate' }],
  };

  return {
    icon: stunIcon,
    effects: [
      { kind: 'damage', amount: { value: 0.2, stat: 'artefactpower' } },
      {
        kind: 'buffTarget',
        buff: staffReeling,
        amount: { value: 1, stat: undefined },
        condition: { kind: 'chance', percentage: chance },
      },
    ],
  };
};

const blow: ArtefactTechnique = {
  icon: attackIcon,
  effects: [{ kind: 'damage', amount: { value: 0.2, stat: 'artefactpower' } }],
};

export const rustedMonkeyKingsStaff: ArtefactItem = {
  kind: 'artefact',
  name: 'Rusty Stick',
  description:
    'Rust packs the channels of this thick iron staff, and both brass end caps have seized against the shaft. Beneath the flaking metal you can make out a crowned monkey gripping a much smaller version of the same staff.',
  icon: icon1,
  stacks: 1,
  rarity: 'mundane',
  realm: 'bodyForging',
  techniques: [blow, blow, blow],
  valueTier: 0,
};

export const rustedMonkeyKingsStaffII: ArtefactItem = {
  kind: 'artefact',
  name: 'Rusted Monkey Staff',
  description:
    'Rust packs the channels of this thick iron staff, and both brass end caps have seized against the shaft. Beneath the flaking metal you can make out a crowned monkey gripping a much smaller version of the same staff.',
  icon: icon1,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  upgradedFrom: rustedMonkeyKingsStaff,
  minimumPotential: 3,
  techniques: [blow, blow, blow, blow],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_power', 'Power'),
  },
  valueTier: 0,
};

const stunIII = createStunningBlow(30, 30);
export const monkeyKingsStaffIII: ArtefactItem = {
  kind: 'artefact',
  name: 'Monkey Fighting Staff',
  description:
    'Brass bands frame a polished black shaft. At your touch it shrinks to the length of a hairpin, its crowned monkey carving still sharp enough to catch beneath your fingernail.',
  icon: icon2,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  upgradedFrom: rustedMonkeyKingsStaffII,
  minimumPotential: 4,
  extraArtefactSlots: 1,
  combatStats: {
    pillsPerRound: -1,
  },
  techniques: [stunIII, blow, stunIII, blow, stunIII],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_power', 'Power'),
  },
  valueTier: 0,
};

const stunIV = createStunningBlow(40, 30);
export const monkeyKingsStaffIV: ArtefactItem = {
  kind: 'artefact',
  name: "Monkey King's Staff",
  description:
    'Brass bands frame a polished black shaft. At your touch it shrinks to the length of a hairpin, its crowned monkey carving still sharp enough to catch beneath your fingernail.',
  icon: icon2,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: monkeyKingsStaffIII,
  minimumPotential: 5,
  extraArtefactSlots: 1,
  combatStats: {
    pillsPerRound: -1,
  },
  techniques: [stunIV, blow, stunIV, blow, stunIV, blow],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_power', 'Power'),
  },
  valueTier: 0,
};

const stunV = createStunningBlow(50, 30);
export const monkeyKingsStaffV: ArtefactItem = {
  kind: 'artefact',
  name: "Monkey King's Staff (V)",
  description:
    'Brass bands frame a polished black shaft. At your touch it shrinks to the length of a hairpin, its crowned monkey carving still sharp enough to catch beneath your fingernail.',
  icon: icon3,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: monkeyKingsStaffIV,
  minimumPotential: 6,
  extraArtefactSlots: 1,
  combatStats: {
    pillsPerRound: -1,
  },
  techniques: [stunV, blow, stunV, blow, stunV, blow, stunV],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_power', 'Power'),
  },
  valueTier: 0,
};

const stunVI = createStunningBlow(50, 40);
export const monkeyKingsStaffVI: ArtefactItem = {
  kind: 'artefact',
  name: "Monkey King's Staff (VI)",
  description:
    'Brass bands frame a polished black shaft. At your touch it shrinks to the length of a hairpin, its crowned monkey carving still sharp enough to catch beneath your fingernail.',
  icon: icon3,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: monkeyKingsStaffV,
  minimumPotential: 7,
  extraArtefactSlots: 1,
  combatStats: {
    pillsPerRound: -1,
  },
  techniques: [stunVI, blow, stunVI, blow, stunVI, blow, stunVI, blow],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_power', 'Power'),
  },
  valueTier: 0,
};

export const monkeyKingsStaffItems = [
  rustedMonkeyKingsStaff,
  rustedMonkeyKingsStaffII,
  monkeyKingsStaffIII,
  monkeyKingsStaffIV,
  monkeyKingsStaffV,
  monkeyKingsStaffVI,
];
