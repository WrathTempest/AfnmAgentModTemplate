import { formationVfx } from '../../vfx/techniques/formation';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import atkIcon from '../../../assets/item/artefact/techniques/icon8.png';
import triggerIcon from '../../../assets/item/artefact/techniques/icon9.png';
import iconPC from '../../../assets/item/artefact/formationAnchor.png';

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
        upgradeKey: 'triggerCount',
      },
      triggerTooltip: formationTooltip,
    },
  ],
};

const dmgPC: ArtefactTechnique = {
  icon: atkIcon,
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

const dmgPCPlus: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.22,
        stat: 'artefactpower',
        customScaling: { multiplier: 0.1, scaling: formationPartFlag },
      },
    },
  ],
};

const dmgPCS: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        upgradeKey: 'damage',
        customScaling: { multiplier: 0.1, scaling: formationPartFlag },
      },
    },
  ],
};

const descriptionPC =
  'A driver node cast from orichalcum and pillar-stone, built to push qi through the formation channels as hard and fast as the circuit will take it. The inscriptions do not recirculate heat back into the body. They push it outward, cycling the formation twice per slot and converting the pressure into strike force. The binding on the socket holds parts back after battle as a secondary effect of the qi retention in the orichalcum itself.';

export const formationAnchorPC: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTriggerTechnique,
    dmgPC,
    formationTriggerTechnique,
    dmgPC,
    formationTriggerTechnique,
    dmgPC,
    dmgPC,
  ],
  combatStats: { formationPartRecovery: 1 },
  name: 'Tempered Formation Core Anchor',
  description: descriptionPC,
  icon: iconPC,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const formationAnchorPCPlus: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTriggerTechnique,
    dmgPCPlus,
    formationTriggerTechnique,
    dmgPCPlus,
    formationTriggerTechnique,
    dmgPCPlus,
    dmgPCPlus,
  ],
  combatStats: { formationPartRecovery: 1 },
  name: 'Tempered Formation Core Anchor+',
  description: descriptionPC,
  icon: iconPC,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const formationAnchorPCSublime: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTriggerTechnique,
    dmgPCS,
    formationTriggerTechnique,
    dmgPCS,
    formationTriggerTechnique,
    dmgPCS,
    dmgPCS,
  ],
  combatStats: { formationPartRecovery: 2 },
  name: 'Tempered Formation Core Anchor S',
  description: descriptionPC,
  icon: iconPC,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStatStep('stats_formationPartRecovery', 'Formation Part Recovery', 4, {
        step: 1,
      }),
    resonance: harmonyStatStep('triggerCount', 'Formation Activations', 13, {
        step: 1,
      }),
  },
};

export const formationAnchorUVI: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    formationTriggerTechnique,
    dmgPCS,
    formationTriggerTechnique,
    dmgPCS,
    formationTriggerTechnique,
    dmgPCS,
    dmgPCS,
    dmgPCS,
  ],
  combatStats: { formationPartRecovery: 2 },
  name: 'Tempered Formation Core Anchor U (VI)',
  description: descriptionPC,
  icon: iconPC,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: formationAnchorPCSublime,
  upgradeHarmonies: formationAnchorPCSublime.upgradeHarmonies,
};

export const formationAnchors = [
  formationAnchorPC,
  formationAnchorPCPlus,
  formationAnchorPCSublime,
  formationAnchorUVI,
];
