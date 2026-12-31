import type { BattleArt } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/illusion/brokenImage.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { shatteredReflectionVfx } from '../../../../vfx/actions/shattered-reflection';
import { attackingReflection } from '../../../summons/attackingReflection';
import { facetEchoes } from '../facetEchoes';

export const shatteringChorus: BattleArt = {
  name: 'Shattering Chorus',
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
  targetting: {
    target: 'owned',
    range: 'far',
    count: 4,
    creation: attackingReflection,
    selection: 'furthest',
    named: {
      blast: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
      original: { target: 'reflected', range: 'far', count: 1 },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: facetEchoes.name,
      amount: { value: 2, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'consumeSummon',
      tooltip:
        'Shatter the selected <name>Mirror Images</name>. Each grants {martialResource.amount} Martial resource [[{martialResource.amount} | 1 : stack | stacks]] to its copied ally and deals {damage.amount} damage to enemies within <name>Close</name> range of the image.',
      minimum: 1,
      effects: [
        {
          kind: 'martialResource',
          targetting: 'original',
          amount: { value: 2, stat: undefined },
        },
        {
          kind: 'damage',
          targetting: 'blast',
          amount: { value: 0.525, stat: 'power' },
        },
      ],
    },
  ],
};
