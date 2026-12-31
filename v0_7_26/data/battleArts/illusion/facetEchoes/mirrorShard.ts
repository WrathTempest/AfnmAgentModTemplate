import type { BattleArt } from '../../../../types/battleArt';
import icon from '../../../../assets/battleArts/illusion/mirrorShard.png';
import { illusionVfx } from '../../../vfx/techniques/illusion';
import { glassNeedleVfx } from '../../../vfx/actions/glass-needle';
import { facetEchoes } from './facetEchoes';
import { attackingReflection } from '../../summons/attackingReflection';

export const mirrorShard: BattleArt = {
  name: 'Mirror Shard',
  icon,
  school: 'illusion',
  type: 'martial',
  role: 'summoner',
  vfx: [{ ...illusionVfx, attack: [glassNeedleVfx], support: illusionVfx.support }],
  targetting: {
    target: 'enemy', range: 'far', count: 1, selection: 'closest',
    named: { reflection: { target: 'ally', range: 'far', count: 1, selection: 'random' } },
  },
  castTime: 0.25,
  cooldown: 0,
  effects: [
    { kind: 'damage', amount: { value: 0.25, stat: 'power' } },
    {
      kind: 'createBuff',
      targetting: 'self',
      buff: facetEchoes,
      amount: { value: 1, stat: undefined },
    },
    {
      kind: 'summon',
      targetting: 'reflection',
      unit: attackingReflection,
      amount: { value: 1, stat: undefined },
      maxActive: 1,
      duration: { value: 8, stat: undefined },
      rebuildDelay: 4,
      endsOnSourceDefeat: true,
    },
  ],
};
