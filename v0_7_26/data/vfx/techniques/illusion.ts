import { illusionAudio } from '../../audio/combat/illusion';
import { illusionIdentity } from '../identities/illusion';
import type { TechniqueVfx } from '../../../types/vfx';
import { glassNeedleVfx } from '../actions/glass-needle';
import { falseOpeningVfx } from '../actions/false-opening';
import { stepBetweenMirrorsVfx } from '../actions/step-between-mirrors';
import { shatteredReflectionVfx } from '../actions/shattered-reflection';
import { mirroredReserveVfx } from '../actions/mirrored-reserve';

export const illusionVfx: TechniqueVfx = {
  audio: illusionAudio,
  mappings: [{ type: 'none', noneType: 'Illusion' }],
  name: 'illusion',
  identity: illusionIdentity,
  attack: [
    { ...glassNeedleVfx, strength: 0 },
    { ...falseOpeningVfx, strength: 0.3333333333333333 },
    { ...stepBetweenMirrorsVfx, strength: 0.6666666666666666 },
    { ...shatteredReflectionVfx, strength: 1 },
  ],
  support: [mirroredReserveVfx],
};
