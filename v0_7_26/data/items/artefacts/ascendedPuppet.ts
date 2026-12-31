import { bloodVfx } from '../../vfx/techniques/blood';
import { fragrantVfx } from '../../vfx/techniques/fragrant';
import { weaponVfx } from '../../vfx/techniques/weapon';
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
import iconShadow from '../../../assets/item/artefact/attunedPuppetShadow.png';

const ascendedAttack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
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
        value: 10,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetBlood: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementBlood,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Blood)',
  description:
    "A masterwork puppet forged in the enhanced manufactory, its crimson-lacquered frame humming with refined power. Attuned with a pillar creation blood crystal, it channels the progenitor's mastery with terrifying efficiency.",
  icon: iconBlood,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 7,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetBlossom: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementBlossom,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Blossom)',
  description:
    'An elegant automaton wreathed in ethereal petals, its jade-inlaid circuits pulsing with life force. Enhanced beyond its original design, it embodies the gentle yet inexorable power of the blossom path.',
  icon: iconBlossom,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 6,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetFist: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementFist,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Fist)',
  description:
    'A bronze-bodied warrior puppet with fluid joints that move like liquid mercury. Its every motion speaks of a history of brutal violence, perfected through countless iterations.',
  icon: iconFist,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 6,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetCloud: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementCloud,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Cloud)',
  description:
    'A silvered automaton that seems to drift rather than walk, wisps of vapour trailing from its joints. Its cloud-attuned core channels the ephemeral nature of the misty skies.',
  icon: iconCloud,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 5,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetCelestial: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementCelestial,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Celestial)',
  description:
    'A radiant construct of gleaming white metal and gold inlay, its core blazing like a captured star. This pinnacle of puppet craftsmanship channels the very essence of the stellar arts into devastating destruction.',
  icon: iconCelestial,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 10,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetWeapon: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementWeapon,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Weapon)',
  description:
    "A steel-gray war machine bristling with retractable blades and hidden armaments. Every line of its form speaks to Te Jinshu's original vision, now elevated to devastating perfection.",
  icon: iconWeapon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 5,
        stat: undefined,
        upgradeKey: 'bloodStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'cloudStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'fistStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 5,
        stat: undefined,
        upgradeKey: 'weaponStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: fragrantBlossom,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'blossomStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'celestialStacks',
      },
    },
  ],
};

export const ascendedPuppetChromatic: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementChromatic,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Chromatic)',
  description:
    'A masterpiece of multifaceted construction, its iridescent frame shifting between different elemental aspects as it moves.',
  icon: iconChromatic,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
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
        value: 4,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'attunement',
      },
    },
  ],
};

export const ascendedPuppetShadow: ArtefactItem = {
  vfx: [shadowVfx],
  kind: 'artefact',
  techniques: [
    channelAttunementShadow,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
    ascendedAttack,
  ],
  name: 'Ascended Puppet (Shadow)',
  description:
    'A dark construct wreathed in whispers of corrupt energy, its obsidian frame seeming to drink in light itself. This forbidden creation channels the darker techniques that are sometimes extracted from the depths of the Yinying mine, a style that few ever manage to master.',
  icon: iconShadow,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    inscription: harmonyStacksStep('attunement', 'Shadow Attunement', 4, {
        tooltip:
          'Increase <name>Shadow Attunement</name> and <name>Shadow Sickness</name> stacks by <num>{change}</num> per <name>{threshold} ★</name>.',
      }),
  },
};

export const ascendedPuppets = [
  ascendedPuppetBlood,
  ascendedPuppetBlossom,
  ascendedPuppetFist,
  ascendedPuppetCloud,
  ascendedPuppetCelestial,
  ascendedPuppetWeapon,
  ascendedPuppetChromatic,
  ascendedPuppetShadow,
];
