import { bloodVfx } from '../../vfx/techniques/blood';
import { fragrantVfx } from '../../vfx/techniques/fragrant';
import { weaponVfx } from '../../vfx/techniques/weapon';
import { soulVfx } from '../../vfx/techniques/soul';
import { shadowVfx } from '../../vfx/techniques/shadow';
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
import { shadowSickness } from '../../mine/shadowSickness';

import iconBlood from '../../../assets/item/artefact/attunedPuppetBlood.png';
import iconBlossom from '../../../assets/item/artefact/attunedPuppetBlossom.png';
import iconFist from '../../../assets/item/artefact/attunedPuppetFist.png';
import iconCloud from '../../../assets/item/artefact/attunedPuppetCloud.png';
import iconCelestial from '../../../assets/item/artefact/attunedPuppetCelestial.png';
import iconWeapon from '../../../assets/item/artefact/attunedPuppetWeapon.png';
import iconChromatic from '../../../assets/item/artefact/attunedPuppetChromatic.png';
import iconSoul from '../../../assets/item/artefact/attunedPuppetSoul.png';
import iconShadow from '../../../assets/item/artefact/attunedPuppetShadow.png';

const flourishingAttack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.45,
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
        value: 15,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetBlood: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementBlood,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Blood)',
  description:
    'A crimson-lacquered puppet with deep channels cut through its chest plates. When you feed qi into its core, red light spreads through the joints and gathers around its clenched hands.',
  icon: iconBlood,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 10,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetBlossom: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementBlossom,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Blossom)',
  description:
    'A jade-plated puppet with overlapping leaf-shaped guards at its shoulders. Fine channels run beneath the guards into its blossom crystal, keeping the delicate carving sheltered from impacts.',
  icon: iconBlossom,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 9,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetFist: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementFist,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Fist)',
  description:
    'A broad bronze puppet with layered knuckles and thick pins through its wrists. Its formation channels continue across the joint housings, carrying qi through the full reach of each punch.',
  icon: iconFist,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 9,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetCloud: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementCloud,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Cloud)',
  description:
    'A silver-plated puppet with narrow vents beneath its ribs. Cool mist escapes through them when you activate its cloud crystal, leaving beads of water along the edges of its armour.',
  icon: iconCloud,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 8,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetCelestial: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementCelestial,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Celestial)',
  description:
    'A white-metal puppet with gold channels branching across its chest. Its celestial crystal sits behind a slotted breastplate, casting thin bands of light across your hands when you lift it.',
  icon: iconCelestial,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 15,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetWeapon: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementWeapon,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Weapon)',
  description:
    'A steel puppet with replaceable cutting edges along its forearms. Qi runs from its weapon crystal through the newly carved channels to the blade mounts, making the edges vibrate against their housings.',
  icon: iconWeapon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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
        value: 8,
        stat: undefined,
        upgradeKey: 'bloodStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'cloudStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'fistStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 8,
        stat: undefined,
        upgradeKey: 'weaponStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'celestialStacks',
      },
    },
  ],
};

export const flourishingPuppetChromatic: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementChromatic,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Chromatic)',
  description:
    'A puppet built with six separate sets of channels around a chromatic crystal. Coloured light passes through each set in turn as you test the joints, with no interruption in its movements.',
  icon: iconChromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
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

const channelAttunementShadow: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Shadow Attunement',
        icon: channelAttunementIcon,
        canStack: true,
        stats: {
          power: {
            value: 1,
            stat: 'power',
          },
          critmultiplier: {
            value: 50,
            stat: undefined,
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
      },
      amount: {
        value: 6,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const flourishingPuppetShadow: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementShadow,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Shadow)',
  description:
    'A black-plated puppet with its shadow crystal enclosed behind a thick chest guard. Dark residue collects at the channel outlets whenever you activate it, staining the cloth you use to wipe it clean.',
  icon: iconShadow,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', 'Shadow Attunement', 4, {
        tooltip:
          'Increase <name>Shadow Attunement</name> and <name>Shadow Sickness</name> stacks by <num>{change}</num> per <name>{threshold} ★</name>.',
      }),
  },
};

const channelAttunementSoul: ArtefactTechnique = {
  icon: channelAttunementIcon,
  effects: [
    {
      kind: 'buffSelf',
      targeting: 'all',
      buff: {
        name: 'Soul Attunement',
        icon: channelAttunementIcon,
        canStack: true,
        stacks: 1,
        stats: {
          damageBoost: { value: 20, stat: undefined, upgradeKey: 'soulBoost' },
          healingBoost: { value: 20, stat: undefined, upgradeKey: 'soulBoost' },
          barrierBoost: { value: 20, stat: undefined, upgradeKey: 'soulBoost' },
          temphpBoost: { value: 20, stat: undefined, upgradeKey: 'soulBoost' },
        },
        afterTechniqueEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
      },
      amount: { value: 3, stat: undefined },
    },
  ],
};

export const flourishingPuppetSoul: ArtefactItem = {
  vfx: [soulVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementSoul,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
    flourishingAttack,
  ],
  name: 'Flourishing Puppet (Soul)',
  description:
    'A pale green crystal sits behind the ribs of this metal puppet. When you fit your thumb into the hollow between its palms, you can feel the crystal pulsing through both hands.',
  icon: iconSoul,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStatUpgrade('soulBoost', 'Soul Attunement boosts'),
  },
};

export const flourishingPuppets = [
  flourishingPuppetBlood,
  flourishingPuppetBlossom,
  flourishingPuppetFist,
  flourishingPuppetCloud,
  flourishingPuppetCelestial,
  flourishingPuppetWeapon,
  flourishingPuppetChromatic,
  flourishingPuppetShadow,
  flourishingPuppetSoul,
];
