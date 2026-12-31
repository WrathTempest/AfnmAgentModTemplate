import { thunderAudio } from '../../audio/combat/thunder';
import { thunderIdentity } from '../identities/thunder';
import type { TechniqueVfx } from '../../../types/vfx';
import { meridianLightningVfx } from '../actions/meridian-lightning';
import { lightningPursuitVfx } from '../actions/lightning-pursuit';
import { stormBreakVfx } from '../actions/storm-break';
import { lightningSprite } from '../sprites/lightning';

export const thunderVfx: TechniqueVfx = {
  audio: thunderAudio,
  mappings: [{ type: 'cloud', resources: ['Thunder'] }],
  name: 'thunder',
  identity: thunderIdentity,
  attack: [
    { ...meridianLightningVfx, strength: 0 },
    { ...lightningPursuitVfx, strength: 0.5 },
    { ...stormBreakVfx, strength: 1 },
  ],
  support: [
    {
      name: 'Electric ward discharge',
      delivery: 'support',
      impact: lightningSprite,
      charge: 0,
      travel: 0,
      hold: 0.2,
      duration: 0.3,
      width: 0,
      count: 1,
      size: 24,
    },
  ],
};
