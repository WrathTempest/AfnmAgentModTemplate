import type { ArtefactItem, ArtefactTechnique, Buff, Realm } from '../../../types';
import { realms } from '../../../types/realm';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/artefact/suspendedBell.png';

export const suspendedResonance: Buff = {
  name: 'Suspended Resonance',
  icon,
  stacks: 1,
  canStack: true,
  maxStacks: 9,
  stats: undefined,
  tooltip: 'Increases the damage dealt by <name>Suspended Bell</name> per stack.',
};

const bellListener: Buff = {
  name: 'Suspended Bell',
  icon,
  stacks: 1,
  canStack: false,
  stats: undefined,
  tooltip:
    'When you use a technique with no damage effects, gain {triggered.buffSelf.amount} of {triggered.buffSelf.buff}. Otherwise, lose {triggered.consumeSelf.amount} of {triggered.consumeSelf.buff}.',
  triggeredBuffEffects: [
    {
      trigger: 'technique.schools',
      effects: [
        {
          kind: 'buffSelf',
          buff: suspendedResonance,
          amount: { value: 1, stat: undefined, cantUpgrade: true },
          condition: { kind: 'condition', condition: 'damagingTechnique == 0' },
        },
        {
          kind: 'consumeSelf',
          buff: suspendedResonance,
          amount: { value: 1, stat: undefined, cantUpgrade: true },
          condition: { kind: 'condition', condition: 'damagingTechnique > 0' },
        },
      ],
    },
  ],
};

const makeBell = (name: string, realm: Realm, bonus: number): ArtefactItem => {
  const strike: ArtefactTechnique = {
    icon,
    effects: [
      {
        kind: 'damage',
        amount: {
          value: 0.4,
          stat: 'artefactpower',
          upgradeKey: 'strike',
          customScaling: { multiplier: bonus / 0.4, scaling: suspendedResonance.name },
        },
      },
    ],
  };
  return {
    kind: 'artefact',
    name,
    realm,
    icon,
    stacks: 1,
    rarity: 'incandescent',
    description:
      'A narrow bronze bell hangs inside a square frame, suspended by fine chains at its four corners. When you hold the frame still, a low note rises from the metal and vibrates through your fingers.',
    hiddenPotential: realms.indexOf(realm) * 2,
    techniques: Array.from({ length: getTechniqueSlots(realm) }, () => strike),
    buffs: [{ buff: bellListener, buffStacks: { value: 1, stat: undefined } }],
    upgradeHarmonies: {
      forge: harmonyStatUpgrade('strike', 'Bell Damage'),
    },
  };
};

export const suspendedBell = makeBell('Suspended Bell', 'coreFormation', 0.2);
export const suspendedBellV = makeBell('Suspended Bell (V)', 'pillarCreation', 0.23);
export const suspendedBellVI = makeBell('Suspended Bell (VI)', 'lifeFlourishing', 0.26);
export const suspendedBells = [suspendedBell, suspendedBellV, suspendedBellVI];
