import type { TechniqueVfx, VfxAction } from '../../../types/vfx';
import { shadowVfx } from '../techniques/shadow';
import { blackCovenantSprite, worldDevouringShadowSprite } from '../sprites/woundShadow';
import { signatureProfile } from './profile';

export const worldDevouringShadowAction: VfxAction = {
  name: 'World-devouring shadow',
  delivery: 'impact',
  impact: worldDevouringShadowSprite,
  charge: 0.4,
  travel: 0.45,
  hold: 0.4,
  duration: 1.25,
  count: 1,
  width: { base: 18, perStrength: 12 },
  size: { base: 108, perStrength: 50 },
  impactSize: { base: 150, perStrength: 90 },
  punch: { launchPower: 3.5, recoil: 1.2, impactDuration: 0.5 },
  sequence: { kind: 'engulf' },
};

export const worldDevouringShadowVfx = signatureProfile(
  'world-devouring-shadow',
  shadowVfx,
  worldDevouringShadowAction,
  'signature',
);

export const blackCovenantVfx: TechniqueVfx = {
  ...shadowVfx,
  name: 'black-covenant',
  mappings: undefined,
  priority: 'featured',
  support: [
    {
      name: 'Black Covenant mantle',
      delivery: 'support',
      impact: blackCovenantSprite,
      sequence: { kind: 'sprite-sequence' },
      charge: 0,
      travel: 0,
      hold: 1.4,
      duration: 1.6,
      width: 0,
      count: 1,
      size: 170,
    },
  ],
};
