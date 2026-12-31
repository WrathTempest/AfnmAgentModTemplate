import type { VfxAction } from '../../../types/vfx';
import { stoneEruption } from '../materials/stone-eruption';
import { machineHitSprite } from '../sprites/machine-hit';

export const puppetHammerVfx: VfxAction = {
  name: 'Puppet Hammer',
  delivery: 'ground-chain',
  material: stoneEruption,
  impact: machineHitSprite,
  charge: 0.1,
  travel: 0.16,
  hold: 0.2,
  duration: 0.75,
  count: 1,
  width: 0,
  size: 38,
  impactSize: 54,
};
