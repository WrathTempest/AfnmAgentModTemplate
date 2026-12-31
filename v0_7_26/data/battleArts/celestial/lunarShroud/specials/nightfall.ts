import { celestialVfx } from '../../../../vfx/techniques/celestial';
import { nightfallVfx } from '../../../../vfx/actions/nightfall';
import { moonIdentity } from '../../../../vfx/identities/moon';
import { moonAudio } from '../../../../audio/combat/moon';
import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/celestial/moonfall.png';
import { lunarShroud } from '../lunarShroud';

export const lunarWeight: BattleBuff = {
  name: 'Lunar Weight',
  icon,
  canStack: false,
  unique: true,
  duration: { value: 6, stat: undefined },
  stats: { actionSpeed: { value: -28.4, stat: undefined } },
};

export const nightfall: BattleArt = {
  name: 'Nightfall',
  icon,
  vfx: [
    {
      ...celestialVfx,
      audio: moonAudio,
      identity: moonIdentity,
      attack: [nightfallVfx],
      support: [],
    },
  ],
  type: 'special',
  school: 'celestial',
  role: 'controller',
  targetting: {
    target: 'enemy',
    range: 'far',
    count: 1,
    selection: { highest: 'power' },
    named: {
      nearbyEnemies: {
        target: 'enemy',
        type: 'circle',
        center: 'target',
        range: 'close',
      },
    },
  },
  castTime: 0.5,
  cooldown: 0,
  costs: [
    {
      resource: lunarShroud.name,
      amount: { value: 5, stat: undefined },
      target: 'self',
    },
  ],
  effects: [
    {
      kind: 'createBuff',
      targetting: 'nearbyEnemies',
      buff: lunarWeight,
      amount: { value: 1, stat: undefined },
    },
  ],
};
