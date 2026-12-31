import { formationVfx } from '../../vfx/techniques/formation';
import {
  ArtefactItem,
  ArtefactTechnique,
  expectedPowerPerMuscle,
  realmToTier,
} from '../../../types';
import { getScaledStat } from '../../../util/entityUtils';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import atkIcon from '../../../assets/item/artefact/techniques/icon4.png';
import triggerIcon from '../../../assets/item/artefact/techniques/icon9.png';
import iconII from '../../../assets/item/artefact/formationCoreII.png';
import iconIII from '../../../assets/item/artefact/formationCoreIII.png';
import iconIV from '../../../assets/item/artefact/formationCoreIV.png';
import iconV from '../../../assets/item/artefact/formationCoreV.png';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';

const formationTriggerTechnique: ArtefactTechnique = {
  icon: triggerIcon,
  tooltip: `Activates your <name>Formation</name> {trigger.amount} time.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      amount: {
        value: 1,
        stat: undefined,
      },
      triggerTooltip: formationTooltip,
    },
  ],
};

const formationTechniqueII: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.23,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const formationTechniqueIII: ArtefactTechnique = {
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

const formationTechniqueIV: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.26,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const formationTechniqueV: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.275,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const formationCoreII: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTechniqueII,
    formationTriggerTechnique,
    formationTechniqueII,
    formationTechniqueII,
  ],
  name: `Formation Core (${realmToTier['meridianOpening']})`,
  combatStats: {
    artefactpower: Math.floor(
      getScaledStat('meridianOpening', 'Early', expectedPowerPerMuscle) / 2,
    ),
  },
  description:
    'A formation core, designed to manipulate the flow of energies far more precisely than by simple qi manipulation alone. The core is inscribed with control programs that pair with many formation derivatives, allowing for devastating effects to be rendered in the correct hands.',
  icon: iconII,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const formationCoreIII: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTechniqueIII,
    formationTechniqueIII,
    formationTriggerTechnique,
    formationTechniqueIII,
    formationTechniqueIII,
  ],
  name: `Formation Core (${realmToTier['qiCondensation']})`,
  combatStats: {
    artefactpower: Math.floor(getScaledStat('qiCondensation', 'Early', expectedPowerPerMuscle) / 2),
  },
  description:
    'A formation core, designed to manipulate the flow of energies far more precisely than by simple qi manipulation alone. The core is inscribed with control programs that pair with many formation derivatives, allowing for devastating effects to be rendered in the correct hands.',
  icon: iconIII,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const formationCoreIV: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTechniqueIV,
    formationTechniqueIV,
    formationTriggerTechnique,
    formationTechniqueIV,
    formationTechniqueIV,
    formationTriggerTechnique,
  ],
  name: `Formation Core (${realmToTier['coreFormation']})`,
  combatStats: {
    artefactpower: Math.floor(getScaledStat('coreFormation', 'Early', expectedPowerPerMuscle) / 3),
  },
  description:
    'A formation core, designed to manipulate the flow of energies far more precisely than by simple qi manipulation alone. The core is inscribed with control programs that pair with many formation derivatives, allowing for devastating effects to be rendered in the correct hands.',
  icon: iconIV,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const formationCoreV: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTechniqueV,
    formationTechniqueV,
    formationTriggerTechnique,
    formationTechniqueV,
    formationTechniqueV,
    formationTriggerTechnique,
    formationTechniqueV,
  ],
  name: `Formation Core (${realmToTier['pillarCreation']})`,
  combatStats: {
    artefactpower: Math.floor(getScaledStat('pillarCreation', 'Early', expectedPowerPerMuscle) / 4),
  },
  description:
    'A formation core, designed to manipulate the flow of energies far more precisely than by simple qi manipulation alone. The core is inscribed with control programs that pair with many formation derivatives, allowing for devastating effects to be rendered in the correct hands.',
  icon: iconV,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const formationCores = [formationCoreII, formationCoreIII, formationCoreIV, formationCoreV];
