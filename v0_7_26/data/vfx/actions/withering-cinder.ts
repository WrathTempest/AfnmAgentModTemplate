import type { VfxAction } from '../../../types/vfx';
import { emberFan } from '../materials/ember-fan';
import { cinderHitSprite } from '../sprites/cinder-hit';

export const witheringCinderVfx: VfxAction = {
  name: 'Withering Cinder',
  lighting: { colour: '#ff8c43' },
  delivery: 'spray',
  charge: 0.035,
  travel: 0.24,
  hold: 0.35,
  duration: 1.25,
  count: 23,
  width: 15.5,
  strength: 0.5,
  size: 65,
  material: emberFan,
  impact: cinderHitSprite,
  formation: 0.08,
};
