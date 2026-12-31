import type { BattleTreasureItem } from '../../../types/item';
import { tr } from '../../../util/translation';

import { formationVfx } from '../../vfx/techniques/formation';
import jar from '../../../assets/item/battleTreasures/wayfarersRainJar.png';
const triageTargets = 3;

export const wayfarersRainJar: BattleTreasureItem = {
  kind: 'battle_treasure',
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  vfx: [formationVfx],
  name: "Wayfarer's Rain Jar",
  description:
    'A narrow jade jar rests in a plaited rope cradle. Cool droplets gather around the stopper and wet your thumb when you loosen it.',
  icon: jar,
  colour: '#73d2c4',
  targetting: {
    target: 'selfOrAlly',
    range: 'far',
    count: triageTargets,
    selection: { lowest: 'healthPercent' },
    condition: { kind: 'condition', condition: 'target.hp < target.maxhp' },
  },
  intervalEffects: [
    {
      interval: 8,
      effects: [
        {
          kind: 'heal',
          amount: { value: 0.08, stat: undefined, scaling: 'target.maxhp' },
          tooltip: tr(
      'Heal up to <num>{count}</num> allies with the lowest health percentage for {heal.amount.percent} of their maximum health.',
            { count: triageTargets },
          ),
        },
      ],
    },
  ],
};
