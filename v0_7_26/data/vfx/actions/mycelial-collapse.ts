import type { VfxAction } from '../../../types/vfx';
import { fungalEruption } from '../materials/fungal-eruption';
import { rotSprite } from '../sprites/rot';
import { blossomGrowthAudio } from '../../audio/combat/blossom-growth';

export const mycelialCollapseVfx: VfxAction = {
  audio: blossomGrowthAudio,
  name: 'Mycelial Collapse',
  delivery: 'ground-chain',
  charge: 0.1,
  travel: 0.18,
  hold: 0.65,
  duration: 1.85,
  count: 6,
  width: 21.944906358633396,
  strength: 0.5,
  size: 84,
  impactSize: 84,
  material: fungalEruption,
  impact: rotSprite,
  formation: 0.14,
};
