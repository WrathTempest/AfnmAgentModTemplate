import { PillarShardItem } from '../../../../../types/item';

import { lfJadeMineSources } from './jadeMine/jadeMine';
import { lfFallenStarSources } from './fallenStar/fallenStar';

export const lfSources: PillarShardItem[] = [...lfJadeMineSources, ...lfFallenStarSources];
