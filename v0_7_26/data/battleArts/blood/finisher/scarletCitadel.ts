import { bloodVfx } from '../../../vfx/techniques/blood';
import { bloodTemperingVfx } from '../../../vfx/actions/blood-tempering';
import { battleBloodforgeMantleVfx } from '../../../vfx/actions/battle-bloodforge-mantle';
import type { BattleArt, BattleBuff } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/blood/scarletCitadel.png';
import { finisherQiCost, finisherCooldown } from '../../../../battle/finisher';
export const scarletCitadelBuff: BattleBuff = {
  name: 'Scarlet Citadel',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 9, stat: undefined },
  stats: { damageBoost: { value: 25, stat: undefined } },
};
export const scarletCitadel: BattleArt = {
  name: 'Scarlet Citadel',
  icon,
  vfx: [
    {
      ...bloodVfx,
      attack: [bloodTemperingVfx],
      support: [{ ...battleBloodforgeMantleVfx, size: 70 }],
    },
  ],
  type: 'finisher',
  school: 'blood',
  role: 'enhancer',
  targetting: {
    target: 'self',
    named: { allies: { target: 'selfOrAlly', type: 'circle', center: 'self', range: 'far' } },
  },
  castTime: 0.75,
  cooldown: finisherCooldown,
  finisher: { requiredQi: finisherQiCost },
  effects: [
    { kind: 'damageSelf', amount: { value: 0.15, stat: 'maxhp' }, damageType: 'true' },
    { kind: 'barrier', targetting: 'allies', amount: { value: 2, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'allies',
      buff: scarletCitadelBuff,
      amount: { value: 1, stat: undefined },
    },
  ],
};
