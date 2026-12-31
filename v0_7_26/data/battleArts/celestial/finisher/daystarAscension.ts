import { celestialVfx } from '../../../vfx/techniques/celestial';
import { whiteHeavenRayVfx } from '../../../vfx/actions/white-heaven-ray';
import { whiteHeavenDescentVfx } from '../../../vfx/actions/white-heaven-descent';
import { sunIdentity } from '../../../vfx/identities/sun';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/celestial/sunweavingRay.png';
import { sunbrand } from '../buffs/sunbrand';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const daystarAscensionBuff: BattleBuff = {
  name: 'Daystar Ascension',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 8, stat: undefined },
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: 'closest',
    named: {
      beam: {
        target: 'enemy',
        type: 'line',
        center: 'source',
        range: 'far',
        width: 'touch',
      },
    },
  },
  triggeredEffects: [
    {
      trigger: 'martialReleased',
      effects: [
        {
          kind: 'damage',
          targetting: 'beam',
          amount: { value: 0.194, stat: 'power' },
        },
        {
          kind: 'createBuff',
          targetting: 'beam',
          buff: sunbrand,
          amount: { value: 4, stat: undefined },
        },
      ],
    },
  ],
};
export const daystarAscension: BattleArt = {
  name: 'Daystar Ascension',
  icon,
  vfx: [
    {
      ...celestialVfx,
      identity: sunIdentity,
      attack: [
        {
          ...whiteHeavenRayVfx,
          name: 'Daystar Beam',
          count: 1,
          width: 28,
          hold: 0.4,
          size: 90,
        },
      ],
      support: [{ ...whiteHeavenDescentVfx, size: 85 }],
    },
  ],
  type: 'finisher',
  school: 'celestial',
  role: 'striker',
  targetting: { target: 'enemy', range: 'far', count: 1, selection: 'closest' },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'damage', amount: { value: 0.528, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: daystarAscensionBuff,
      amount: { value: 1, stat: undefined },
      tooltip: 'Gain <name>Daystar Ascension</name> for {createBuff.duration.seconds}.',
    },
  ],
};
