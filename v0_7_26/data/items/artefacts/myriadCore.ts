import { formationVfx } from '../../vfx/techniques/formation';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import atkIcon from '../../../assets/item/artefact/techniques/icon4.png';
import triggerIcon from '../../../assets/item/artefact/techniques/icon9.png';
import triggerAssistIcon from '../../../assets/item/artefact/techniques/icon13.png';
import icon from '../../../assets/item/artefact/myriadCore.png';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';

const formationAssistedTriggerTechnique: ArtefactTechnique = {
  icon: triggerAssistIcon,
  tooltip: `Gain {barrier.amount} barrier, increased by <num>+10%</num> per <name>Formation Part</name>, then activates your <name>Formation</name> {trigger.amount} times.`,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.15,
        stat: `artefactpower`,
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const formationTriggerTechnique: ArtefactTechnique = {
  icon: triggerIcon,
  tooltip: `Deal {damage.amount} damage, increased by <num>+10%</num> per <name>Formation Part</name>, then activates your <name>Formation</name> {trigger.amount} time.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const formationTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.22,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

const formationTechniquePlus: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.27,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const myriadCore: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  name: 'Myriad Core',
  description:
    "A formation core that is the culmination of the Forgelord's knowledge, before he abandoned what he viewed as a 'limited' path. The core perfectly manipulates the delicate flow of energy, pairing perfectly with a user's formation parts. The Forgelord sought to create a core that might assist him in his pursuit of <name><i>life</i></name>, so he designed inscriptions and control programs that would assist the user in activating the core's power. This hastens activation of the core, almost as if the core is responding and helping by its own will.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  techniques: [
    formationAssistedTriggerTechnique,
    formationTechnique,
    formationTechnique,
    formationTriggerTechnique,
    formationTechnique,
  ],
};

export const myriadCorePlus: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  name: 'Myriad Core+',
  description:
    "A formation core that is the culmination of the Forgelord's knowledge, before he abandoned what he viewed as a 'limited' path. The core perfectly manipulates the delicate flow of energy, pairing perfectly with a user's formation parts. The Forgelord sought to create a core that might assist him in his pursuit of <name><i>life</i></name>, so he designed inscriptions and control programs that would assist the user in activating the core's power. This hastens activation of the core, almost as if the core is responding and helping by its own will.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  techniques: [
    formationAssistedTriggerTechnique,
    formationTechniquePlus,
    formationTechniquePlus,
    formationAssistedTriggerTechnique,
    formationTechniquePlus,
  ],
};

export const myriadCores = [myriadCore, myriadCorePlus];
