import { celadonFlameVfx } from '../../vfx/techniques/celadon-flame';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import triggerIcon from '../../../assets/item/artefact/techniques/icon9.png';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import healIcon from '../../../assets/item/artefact/techniques/icon1.png';
import atkIcon from '../../../assets/item/artefact/techniques/icon8.png';
import icon from '../../../assets/item/artefact/infusedCauldron.png';

const formationTriggerTechnique: ArtefactTechnique = {
  icon: triggerIcon,
  tooltip: `Activates your <name>Formation</name> {trigger.amount} times.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'triggerCount',
      },
      triggerTooltip: formationTooltip,
    },
  ],
};

const healTechnique: ArtefactTechnique = {
  icon: healIcon,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.015,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const atkTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.225,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const healTechniquePlus: ArtefactTechnique = {
  icon: healIcon,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.03,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const atkTechniquePlus: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const healTechniqueS: ArtefactTechnique = {
  icon: healIcon,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.05,
        stat: 'artefactpower',
        upgradeKey: 'heal',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const atkTechniqueS: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.275,
        stat: 'artefactpower',
        upgradeKey: 'damage',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const infusedCauldron: ArtefactItem = {
  vfx: [celadonFlameVfx],
  kind: 'artefact',
  techniques: [
    atkTechnique,
    healTechnique,
    formationTriggerTechnique,
    atkTechnique,
    healTechnique,
    formationTriggerTechnique,
    atkTechnique,
  ],
  name: `Infused Cauldron`,
  combatStats: {
    itemEffectiveness: 5,
  },
  description:
    "An ancient and aged cauldron, infused with the energies of the countless ingredients used in refining. Repurposed now to utilize it's intricate carvings and medicinal remnants as a nourishing artefact, that doubles as a core to a user's formation. The embedded ingredients caked to the inner walls of the cauldron have infused so deeply within the cauldron that just being near the cauldron for an extended period of time nourishes and incites the body's natural healing to accelerate.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const infusedCauldronPlus: ArtefactItem = {
  vfx: [celadonFlameVfx],
  kind: 'artefact',
  techniques: [
    atkTechniquePlus,
    healTechniquePlus,
    formationTriggerTechnique,
    atkTechniquePlus,
    healTechniquePlus,
    formationTriggerTechnique,
    atkTechniquePlus,
  ],
  name: `Infused Cauldron+`,
  combatStats: {
    itemEffectiveness: 7,
  },
  description:
    "An ancient and aged cauldron, infused with the energies of the countless ingredients used in refining. Repurposed now to utilize it's intricate carvings and medicinal remnants as a nourishing artefact, that doubles as a core to a user's formation. The embedded ingredients caked to the inner walls of the cauldron have infused so deeply within the cauldron that just being near the cauldron for an extended period of time nourishes and incites the body's natural healing to accelerate.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const infusedCauldronSublime: ArtefactItem = {
  vfx: [celadonFlameVfx],
  kind: 'artefact',
  techniques: [
    atkTechniqueS,
    healTechniqueS,
    formationTriggerTechnique,
    formationTriggerTechnique,
    healTechniqueS,
    formationTriggerTechnique,
    atkTechniqueS,
  ],
  name: `Infused Cauldron S`,
  combatStats: {
    itemEffectiveness: 9,
  },
  description:
    "An ancient and aged cauldron, infused with the energies of the countless ingredients used in refining. Repurposed now to utilize it's intricate carvings and medicinal remnants as a nourishing artefact, that doubles as a core to a user's formation. The embedded ingredients caked to the inner walls of the cauldron have infused so deeply within the cauldron that just being near the cauldron for an extended period of time nourishes and incites the body's natural healing to accelerate.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    forge: harmonyStatUpgrade('heal', 'Artefact Technique Healing'),
    alchemical: harmonyStatUpgrade('stats_itemEffectiveness', 'Item Effectiveness'),
    resonance: harmonyStatStep('triggerCount', 'Formation Activations', 8, {
        step: 1,
      }),
  },
};

export const infusedCauldronUVI: ArtefactItem = {
  vfx: [celadonFlameVfx],
  kind: 'artefact',
  techniques: [
    atkTechniqueS,
    healTechniqueS,
    formationTriggerTechnique,
    formationTriggerTechnique,
    healTechniqueS,
    formationTriggerTechnique,
    atkTechniqueS,
    atkTechniqueS,
  ],
  name: `Infused Cauldron U (VI)`,
  combatStats: {
    itemEffectiveness: 9,
  },
  description:
    "An ancient and aged cauldron, infused with the energies of the countless ingredients used in refining. Repurposed now to utilize it's intricate carvings and medicinal remnants as a nourishing artefact, that doubles as a core to a user's formation. The embedded ingredients caked to the inner walls of the cauldron have infused so deeply within the cauldron that just being near the cauldron for an extended period of time nourishes and incites the body's natural healing to accelerate.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: infusedCauldronSublime,
  upgradeHarmonies: infusedCauldronSublime.upgradeHarmonies,
};

export const infusedCauldrons = [
  infusedCauldron,
  infusedCauldronPlus,
  infusedCauldronSublime,
  infusedCauldronUVI,
];
