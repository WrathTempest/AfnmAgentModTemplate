import { PillarShardItem } from '../../../../../types/item';

import { lfJadeMineAbsorbers } from './jadeMine/jadeMine';
import { lfFallenStarAbsorbers } from './fallenStar/fallenStar';
import { lfDelveAbsorbers } from './delve/delve';

export const lfAbsorbers: PillarShardItem[] = [
  ...lfJadeMineAbsorbers,
  ...lfFallenStarAbsorbers,
  ...lfDelveAbsorbers,
];
