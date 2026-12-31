import type { BattleArt } from '../../../../../types/battleArt';
import { flyingSword } from '../../../summons/flyingSword';
import { greatSword } from '../../../summons/greatSword';
import { weaponVfx } from '../../../../vfx/techniques/weapon';
import { thousandBladeAssemblyVfx } from '../../../../vfx/actions/thousand-blade-assembly';
import { temperedEdgeArrayVfx } from '../../../../vfx/actions/tempered-edge-array';
import { edgeDirectives } from '../edgeDirectives';
import { flag } from '../../../../../util/flag';
import icon from '../../../../../assets/battleArts/weapon/swordProcession.png';

export const swordConvergence: BattleArt = {
  name: 'Sword Convergence',
  icon,
  vfx: [
    {
      ...weaponVfx,
      attack: [thousandBladeAssemblyVfx],
      support: [temperedEdgeArrayVfx],
    },
  ],
  type: 'special',
  school: 'weapon',
  role: 'summoner',
  targetting: {
    target: 'owned',
    range: 'far',
    count: 3,
    selection: 'furthest',
    creation: flyingSword,
    familyLabel: 'Flying Swords',
  },
  castTime: 0.5,
  cooldown: 0,
  condition: {
    kind: 'condition',
    condition: `owned.${flag(flyingSword.name)} >= 3 && owned.${flag(greatSword.name)} < 2`,
  },
  costs: [
    {
      resource: edgeDirectives.name,
      amount: { value: 7, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'consumeSummon',
      minimum: 3,
      replacement: { unit: greatSword, maxActive: 2, endsOnSourceDefeat: true },
    },
  ],
};
