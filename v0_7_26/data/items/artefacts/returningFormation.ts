import { formationVfx } from '../../vfx/techniques/formation';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import coreIcon from '../../../assets/item/artefact/ReturningFormationCore.png';
import bladeIcon from '../../../assets/item/combatConsumable/formationBlade.png';

const cycle: ArtefactTechnique = {
  icon: coreIcon,
  effects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      amount: { value: 1, stat: undefined },
      triggerTooltip: formationTooltip,
    },
  ],
};

const strike: ArtefactTechnique = {
  icon: bladeIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
        customScaling: { multiplier: 0.1, scaling: formationPartFlag },
      },
    },
  ],
};

export const returningFormationCore: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  name: "Xuanzang's Formation Core",
  description:
    'Two copper channels curl around a jade hub and return to a pair of recessed sockets. When you feed qi into the hub, the socket rims close tightly around the inserted nodes.',
  icon: coreIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  combatStats: { formationPartRecovery: 1 },
  techniques: [cycle, strike, cycle],
  valueTier: 0,
};

export const returningFormationItems = [returningFormationCore];
