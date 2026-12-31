import { PillarShardItem } from '../../../../../types/item';

import { lfJadeMineChannelling } from './jadeMine/jadeMine';
import { lfFallenStarChannelling } from './fallenStar/fallenStar';
import { lfDelveChannelling } from './delve/delve';

export const lfChannelling: PillarShardItem[] = [
  ...lfJadeMineChannelling,
  ...lfFallenStarChannelling,
  ...lfDelveChannelling,
];
