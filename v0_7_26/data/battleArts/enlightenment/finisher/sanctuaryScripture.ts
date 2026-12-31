import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/enlightenment/sanctuaryScripture.png';
import inscriptionIcon from '../../../../assets/techniques/scholar/ApotheosisWardInscription.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import { inscriptionSupportVfx } from '../inscriptionEffects';

export const sanctuaryInscription: BattleBuff = {
  name: 'Sanctuary Inscription',
  icon: inscriptionIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'protective', icon: inscriptionIcon },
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
  tooltip:
    'Every <num>2</num> hits taken, restore {barrier.amount} Barrier to yourself and {heal.amount} health to the friendly unit with the lowest <name>health</name> within <name>Close</name> range, per inscription stack.',
  triggeredEffects: [
    {
      trigger: 'directHitTaken',
      every: 2,
      source: 'applier',
      vfx: [inscriptionSupportVfx],
      effects: [
        {
          kind: 'barrier',
          amount: { value: 0.226, stat: 'power', scaling: 'stacks' },
        },
        {
          kind: 'heal',
          targetting: 'wounded',
          amount: { value: 0.226, stat: 'power', scaling: 'stacks' },
        },
      ],
    },
  ],
};

export const sanctuaryScripture: BattleArt = {
  name: 'Sanctuary Scripture',
  icon,
  vfx: [inscriptionSupportVfx],
  type: 'finisher',
  school: 'enlightenment',
  role: 'protector',
  targetting: { target: 'ally', range: 'far', count: 3, selection: 'random' },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.679, stat: 'power' },
    },
    {
      kind: 'createBuff',
      buff: sanctuaryInscription,
      amount: { value: 1, stat: undefined },
    },
  ],
};
