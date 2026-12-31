import type { BattleArt, BattleBuff } from '../../../../../types/battleArt';
import icon from '../../../../../assets/battleArts/illusion/resonantDouble.png';
import flowIcon from '../../../../../assets/techniques/illusion/WeaveDreams.png';
import { illusionVfx } from '../../../../vfx/techniques/illusion';
import { falseOpeningVfx } from '../../../../vfx/actions/false-opening';
import { resonantPrism } from '../resonantPrism';

export const resonantFlow: BattleBuff = {
  name: 'Resonant Flow',
  icon: flowIcon,
  canStack: false,
  unique: true,
  duration: { value: 4, stat: undefined },
  targetting: { target: 'self' },
  triggeredEffects: [{
    trigger: 'martialReleased',
    vfx: [illusionVfx],
    effects: [{ kind: 'martialResource', amount: { value: 1, stat: undefined } }],
  }],
};

export const resonantDouble: BattleArt = {
  name: 'Resonant Double',
  icon,
  school: 'illusion',
  type: 'special',
  role: 'enhancer',
  vfx: [{ ...illusionVfx, attack: [falseOpeningVfx], support: illusionVfx.support }],
  targetting: { target: 'ally', range: 'far', count: 1, selection: 'random' },
  castTime: 0.5,
  cooldown: 0,
  costs: [{ resource: resonantPrism.name, amount: { value: 3, stat: undefined }, target: 'self' }],
  effects: [
    {
      kind: 'createBuff',
      buff: resonantFlow,
      amount: { value: 1, stat: undefined },
    },
  ],
};
