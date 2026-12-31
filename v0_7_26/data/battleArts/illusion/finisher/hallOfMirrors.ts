import { attackingReflection } from '../../summons/attackingReflection';
import { illusionVfx } from '../../../vfx/techniques/illusion';
import { shatteredReflectionVfx } from '../../../vfx/actions/shattered-reflection';
import { mirroredReserveVfx } from '../../../vfx/actions/mirrored-reserve';
import type { BattleArt } from '../../../../types/battleArt';
import type { BattleCreation } from '../../../../types/battle';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
import icon from '../../../../assets/battleArts/illusion/hallOfMirrors.png';

export const hallReflection: BattleCreation = {
  ...attackingReflection,
  reflection: {
    source: 'target',
    hits: 1,
    copyMartial: true,
    resourceGain: { trigger: 'martialReleased', every: 1, amount: 1 },
  },
  stats: { ...attackingReflection.stats, power: { value: 0.3, stat: 'power' } },
};

export const hallOfMirrors: BattleArt = {
  name: 'Hall of Mirrors',
  icon,
  vfx: [
    {
      ...illusionVfx,
      attack: [shatteredReflectionVfx],
      support: [mirroredReserveVfx],
    },
  ],
  type: 'finisher',
  school: 'illusion',
  role: 'summoner',
  targetting: {
    target: 'ally',
    range: 'far',
    count: 3,
    selection: 'random',
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    {
      kind: 'summon',
      unit: hallReflection,
      amount: { value: 1, stat: undefined },
      duration: { value: 8, stat: undefined },
      maxActive: 4,
      endsOnSourceDefeat: true,
    },
    {
      kind: 'martialResource',
      amount: { value: 2, stat: undefined },
    },
  ],
};
