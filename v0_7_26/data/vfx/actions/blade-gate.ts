import type { VfxAction } from '../../../types/vfx';
import { bladeGate } from '../materials/blade-gate';
import { swordFlight } from '../materials/sword-flight';
import { steelSprite } from '../sprites/steel';

export const bladeGateAction: VfxAction = {
  name: 'Gate of a Thousand Blades',
  delivery: 'spray',
  charge: 0.35,
  travel: 0.85,
  hold: 1,
  duration: 2.55,
  count: 24,
  width: 100,
  size: 90,
  impactSize: 24,
  material: swordFlight,
  impact: steelSprite,
  lighting: { colour: '#dce9f2', intensity: 0.8 },
  sequence: { kind: 'blade-gate', sprite: bladeGate },
};
