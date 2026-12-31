import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/enlightenment/grandScriptureRelease.png';
import inscriptionIcon from '../../../../assets/techniques/scholar/ApotheosisStrikeInscription.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import { inscriptionAttackVfx, inscriptionSupportVfx } from '../inscriptionEffects';

export const grandScriptureInscription: BattleBuff = {
  name: 'Grand Scripture Inscription',
  icon: inscriptionIcon,
  school: 'enlightenment',
  canStack: true,
  inscription: { path: 'offensive', icon: inscriptionIcon },
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  tooltip:
    'After each Special, fire {damage.hits} glyphs per inscription stack at the nearest <name>Far</name> enemy. Each glyph deals {damage.amount} damage.',
  triggeredEffects: [
    {
      trigger: 'specialsReleased',
      source: 'applier',
      vfx: [inscriptionAttackVfx],
      effects: [
        {
          kind: 'damage',
          amount: { value: 0.55, stat: 'power' },
          hits: { value: 2, stat: undefined, scaling: 'stacks' },
          interval: 0.12,
        },
      ],
    },
  ],
};

export const grandScriptureRelease: BattleArt = {
  name: 'Grand Scripture Release',
  icon,
  vfx: [inscriptionSupportVfx],
  type: 'finisher',
  school: 'enlightenment',
  role: 'enhancer',
  targetting: { target: 'ally', range: 'far', count: 3, selection: 'random' },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'createBuff', buff: grandScriptureInscription, amount: { value: 1, stat: undefined } },
  ],
};
