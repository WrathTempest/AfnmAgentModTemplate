import { celestialVfx } from '../../../../vfx/techniques/celestial';
import { moonMirrorVfx, moonMirrorCrescentVfx } from '../../../../vfx/actions/moon-mirror';
import { moonIdentity } from '../../../../vfx/identities/moon';
import { moonAudio } from '../../../../audio/combat/moon';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/celestial/dawnMantle.png';
import { lunarShroud } from '../lunarShroud';

export const moonMirrorBuff: BattleBuff = {
  name: 'Moon Mirror',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 4, stat: undefined },
  tooltip:
    'Each time your Barrier absorbs a direct hit, deal {damage.amount.percent} of the damage absorbed back to the attacker. Removed when your Barrier breaks.',
  targetting: {
    target: 'self',
    named: { attacker: { target: 'attacker', range: 'far', count: 1 } },
  },
  triggeredEffects: [
    {
      trigger: 'damageTaken',
      effects: [
        {
          kind: 'damage',
          targetting: 'attacker',
          amount: { value: 0.5, stat: undefined, eqn: 'event.barrierLost' },
          condition: {
            kind: 'condition',
            condition: 'event.direct == 1 && event.barrierLost > 0',
          },
        },
        {
          kind: 'removeStatus',
          status: 'Moon Mirror',
          condition: { kind: 'condition', condition: 'target.barrier <= 0' },
        },
      ],
    },
  ],
};

export const moonMirror: BattleArt = {
  name: 'Moon Mirror',
  icon,
  vfx: [
    {
      ...celestialVfx,
      audio: moonAudio,
      identity: moonIdentity,
      attack: [moonMirrorCrescentVfx],
      support: [moonMirrorVfx],
    },
  ],
  type: 'special',
  school: 'celestial',
  role: 'protector',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: 1,
    selection: { lowest: 'healthPercent' },
    condition: {
      kind: 'condition',
      condition: 'target.barrier < target.maxbarrier',
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: lunarShroud.name,
      amount: { value: 4, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    { kind: 'barrier', amount: { value: 2.25, stat: 'power' } },
    {
      kind: 'createBuff',
      buff: moonMirrorBuff,
      amount: { value: 1, stat: undefined },
      condition: { kind: 'condition', condition: 'target.barrier > 0' },
    },
  ],
};
