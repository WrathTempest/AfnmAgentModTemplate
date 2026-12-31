import { celestialVfx } from '../../../vfx/techniques/celestial';
import { nightfallVfx } from '../../../vfx/actions/nightfall';
import { moonMirrorVfx } from '../../../vfx/actions/moon-mirror';
import { moonIdentity } from '../../../vfx/identities/moon';
import { moonAudio } from '../../../audio/combat/moon';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/eclipseDominion.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const eclipseDominionBuff: BattleBuff = {
  name: 'Eclipsed',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 6, stat: undefined },
  stats: { weakness: { value: 40, stat: undefined } },
  tooltip:
    'Each time this enemy deals damage, grant the victim Barrier equal to {barrier.amount.percent} of the damage dealt.',
  targetting: { target: 'self', named: { victim: { target: 'victim', range: 'far', count: 1 } } },
  triggeredEffects: [
    {
      trigger: 'damageDealt',
      effects: [
        {
          kind: 'barrier',
          targetting: 'victim',
          amount: { value: 0.5, stat: undefined, eqn: 'event.amount' },
        },
      ],
    },
  ],
};
export const eclipseDominion: BattleArt = {
  name: 'Eclipse Dominion',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: moonIdentity,
      audio: moonAudio,
      attack: [{ ...nightfallVfx, name: 'Total Eclipse', size: 100, hold: 0.5 }],
      support: [moonMirrorVfx],
    },
  ],
  type: 'finisher',
  school: 'celestial',
  role: 'controller',
  targetting: { target: 'enemy', type: 'circle', center: 'self', range: 'far' },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'cleanse', amount: { value: 2, stat: undefined } },
    { kind: 'createBuff', buff: eclipseDominionBuff, amount: { value: 1, stat: undefined } },
  ],
};
