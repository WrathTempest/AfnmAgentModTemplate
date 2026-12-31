import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/illusion/prismaticHost.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { shatteredReflectionVfx } from '../../../../vfx/actions/shattered-reflection';
import { attackingReflection } from '../../../summons/attackingReflection';
import { facetEchoes } from '../facetEchoes';
import { flag } from '../../../../../util/flag';

export const prismaticHost: BattleArt = {
  name: 'Prismatic Host',
  icon,
  school: 'illusion',
  type: 'special',
  role: 'summoner',
  vfx: [
    {
      ...illusionVfx,
      attack: [shatteredReflectionVfx],
      support: illusionVfx.support,
    },
  ],
  targetting: { target: 'ally', range: 'far', count: 1, selection: 'random' },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: facetEchoes.name,
      amount: { value: 1, stat: undefined },
      target: 'self',
    },
  ],
  condition: {
    kind: 'condition',
    condition: `owned.${flag(attackingReflection.name)} <= 2`,
  },
  effects: [
    {
      kind: 'summon',
      unit: attackingReflection,
      amount: { value: 2, stat: undefined },
      duration: { value: 8, stat: undefined },
      maxActive: 4,
      endsOnSourceDefeat: true,
      ignoreRebuild: true,
    },
  ],
};
