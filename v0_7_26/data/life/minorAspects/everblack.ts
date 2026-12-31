import type { WorldHex } from '../../../types/worldShaping';
import { outlaw } from '../worldAspects/scenes/shared/callings';
import { WorldAspect } from '../../../types/worldAspect';
import { domainOfTheWound } from '../../locations/soulShard/domainOfTheWound';
import { marrowEssence } from '../essence/marrowEssence';
import { prideEssence } from '../essence/prideEssence';
import { everblackLandscape } from '../worldAspects/terrain/everblack';
import { everblackScenes } from '../worldAspects/scenes/everblack';

export const everblack: WorldAspect = {
  id: 'everblack',
  displayName: 'Everblack',
  description:
    'Blackness, thick and all encompassing, stretches in all directions, broken only by shining pillars of ruby or gold that pierce its all-encompassing darkness.',
  location: domainOfTheWound.name,
  essenceGeneration: [
    { essence: marrowEssence.name, perMonth: 0.2 },
    { essence: prideEssence.name, perMonth: 0.2 },
  ],
  minor: true,
  developmentThresholds: { sect: [], workshop: [], city: [], shrine: [], altar: [] },
  rendering: {
    sceneTerrain: { plain: 'plain', ridge: 'ridge', forest: pillarColour, lake: 'channel' },
    affinity: outlaw,
    ...everblackLandscape,
    scenes: everblackScenes,
  },
};

// Same axial hash and salt used by the material painter.
function pillarColour({ q, r }: WorldHex) {
  let n = Math.imul(q + 119, 73856093) ^ Math.imul(r - 73, 19349663) ^ Math.imul(30, 374761393);
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296 > 0.69 ? 'goldPillar' : 'rubyPillar';
}
