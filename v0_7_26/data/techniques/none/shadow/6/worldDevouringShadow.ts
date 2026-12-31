import type { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/blackUndertow.png';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { worldDevouringShadowVfx } from '../../../../vfx/signatures/woundShadow';

export const worldDevouringShadow: Technique = {
  // Keep the saved technique identity so existing unlocks and stances survive.
  name: 'Black Undertow',
  displayName: 'The World-Devouring Shadow',
  icon,
  vfx: [worldDevouringShadowVfx],
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  stanceRestriction: 'finisher',
  maxInstances: 1,
  disableCrystalDrop: true,
  effects: [{
    kind: 'damage',
    amount: { value: 1.5, stat: 'power', scaling: shadowSickness.name },
    damageType: 'corrupt',
  }],
};
