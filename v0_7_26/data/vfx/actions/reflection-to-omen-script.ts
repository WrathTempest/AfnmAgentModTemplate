import { fateNeedle } from '../materials/fate-needle';
import type { VfxAction } from '../../../types/vfx';
import { mirrorSprite } from '../sprites/mirror';

export const reflectionToOmenScriptVfx: VfxAction = {
  name: 'Reflection-to-Omen Script',
  delivery: 'converge',
  material: fateNeedle,
  charge: 0.1,
  travel: 0.4,
  hold: 0.65,
  duration: 1.85,
  count: 5,
  width: 14,
  strength: 0.5,
  size: 51,
  impact: mirrorSprite,
  formation: 0.14,
};
