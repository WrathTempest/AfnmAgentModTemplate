import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { genericMan3 } from '../../characters/generic/genericMan3';
import { EnemyEntity } from '../../../types/entity';

import { healingPillPlusMap } from '../../items/pills/combatPills/healingPill';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { changingTidesPlus } from '../../items/artefacts/changingTides';
import { shieldTalismanMap } from '../../items/talisman/shieldTalisman';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { floweringSurge } from '../../techniques/blossom/3/floweringSurge';
import { thornShot } from '../../techniques/blossom/1/thornShot';
import { seedRazorRose } from '../../techniques/blossom/2/seedRazorRose';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';

export const angryGenericMaleCultivator: EnemyEntity = {
  ...genericMan3,
  name: 'Angry Male Cultivator',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  talismans: [shieldTalismanMap.qiCondensation],
  artefacts: [changingTidesPlus],
  pillsPerRound: 1,
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillPlusMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillPlusMap.qiCondensation,
    },
  ],
  stances: [
    {
      name: 'setup',
      techniques: [ironRose, fungalMycelium, ironRose, razorRose, seedRazorRose],
    },
    {
      name: 'attack1',
      techniques: [floweringSurge, radiantRose, razorRose, razorRose, seedRazorRose],
    },
    {
      name: 'attack2',
      techniques: [floweringSurge, razorRose, razorRose, thornShot, thornShot],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
};
