import type { BattleBuff } from '../../../types/battleArt';
import volleyIcon from '../../../assets/techniques/scholar/StrikeInscription.png';
import ruptureIcon from '../../../assets/techniques/scholar/ForbiddenStrikeInscription.png';
import wardIcon from '../../../assets/techniques/scholar/WardInscription.png';
import mendIcon from '../../../assets/techniques/scholar/MendInscription.png';
import empowerIcon from '../../../assets/techniques/scholar/InscriptionAmplification.png';
import flourishIcon from '../../../assets/techniques/scholar/EchoInscription.png';
import {
  inscriptionAttackVfx,
  inscriptionSupportVfx,
} from './inscriptionEffects';

export const volleyInscription: BattleBuff = {
  name: 'Volley Inscription',
  icon: volleyIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'offensive', icon: volleyIcon },
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  tooltip:
    'Every <num>3</num> Martial attacks, fire <num>1</num> additional glyph per stack at the nearest <name>Far</name> enemy. Each glyph deals {damage.amount} damage.',
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 3,
      source: 'applier',
      vfx: [inscriptionAttackVfx],
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.3, stat: 'power' },
          hits: { value: 1, stat: undefined, scaling: 'stacks' },
          interval: 0.08,
        },
      ],
    },
  ],
};

export const ruptureInscription: BattleBuff = {
  name: 'Rupture Inscription',
  icon: ruptureIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'offensive', icon: ruptureIcon },
  tooltip:
    'Every <num>4s</num>, deal {damage.amount} disruption damage per stack to all enemies within <name>Close</name> range of the nearest <name>Far</name> enemy.',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      enemies: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  intervalEffects: [
    {
      interval: 4,
      source: 'applier',
      vfx: [inscriptionAttackVfx],
      effects: [
        {
          kind: 'damage',
          targetting: 'enemies',
          damageType: 'disruption',
          amount: { value: 0.35, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};

export const wardingInscription: BattleBuff = {
  name: 'Warding Inscription',
  icon: wardIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'protective', icon: wardIcon },
  targetting: { target: 'self' },
  intervalEffects: [
    {
      interval: 3,
      source: 'applier',
      vfx: [inscriptionSupportVfx],
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.475, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};

export const mendingInscription: BattleBuff = {
  name: 'Mending Inscription',
  icon: mendIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'protective', icon: mendIcon },
  tooltip:
    'Every <num>4s</num>, restore {heal.amount} health per stack to the friendly unit with the lowest <name>health</name> within <name>Close</name> range.',
  targetting: {
    target: 'self',
    named: {
      wounded: {
        target: 'selfOrAlly',
        range: 'close',
        count: 1,
        selection: { lowest: 'healthPercent' },
        condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
      },
    },
  },
  intervalEffects: [
    {
      interval: 4,
      source: 'applier',
      vfx: [inscriptionSupportVfx],
      effects: [
        {
          kind: 'heal',
          targetting: 'wounded',
          amount: { value: 0.611, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};

export const empowermentInscription: BattleBuff = {
  name: 'Empowerment Inscription',
  icon: empowerIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'empowering', icon: empowerIcon },
  targetting: { target: 'self' },
  tooltip:
    'Every <num>4s</num>, empower your next attack or restoration by {amplify.amount.percentage} per stack, up to {amplify.budget} extra damage, healing, or Barrier per stack.',
  intervalEffects: [
    {
      interval: 4,
      source: 'applier',
      vfx: [inscriptionSupportVfx],
      effects: [
        {
          kind: 'amplify',
          amount: { value: 60, stat: undefined, scaling: 'stacks' },
          budget: { value: 0.4, stat: 'power', scaling: 'stacks' },
          uses: { value: 1, stat: undefined },
          duration: { value: 4, stat: undefined },
        },
      ],
    },
  ],
};

export const flourishingInscription: BattleBuff = {
  name: 'Flourishing Inscription',
  icon: flourishIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'empowering', icon: flourishIcon },
  targetting: { target: 'self' },
  tooltip:
    'Every <num>3</num> Martial attacks, gain {martialResource.amount} additional martial resource [[{martialResource.amount} | 1 : stack | stacks]] per inscription stack.',
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      every: 3,
      vfx: [inscriptionSupportVfx],
      effects: [
        {
          kind: 'martialResource',
          amount: { value: 1, stat: undefined, scaling: 'stacks' },
        },
      ],
    },
  ],
};

export const inscriptionBuffs: BattleBuff[] = [
  volleyInscription,
  ruptureInscription,
  wardingInscription,
  mendingInscription,
  empowermentInscription,
  flourishingInscription,
];
