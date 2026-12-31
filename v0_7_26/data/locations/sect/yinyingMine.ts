import { GameLocation, buildingTypeToName } from '../../../types/location';

import bg from '../../../assets/locations/bg/spiritMine.png';
import qitherVein from '../../../assets/locations/bg/qitherVein.png';
import qitherVeinCliff from '../../../assets/locations/bg/qitherVeinCliff.png';

export const yinyingMine: GameLocation = {
  name: buildingTypeToName.mine,
  battleArena: 'mine',
  description:
    'The great mine owned by the Nine Mountain Sect. Powerful qi rages through it, constantly transforming the ores within into powerful treasures that disciples greedily extract to aid in their breakthroughs. However, this place is also filled with a malevolent shadow that consumes all but the most wary, making delving its depths a deadly affair.',
  image: bg,
  icon: 'none',
  screenEffect: 'smoke',
  music: 'Mine',
  ambience: 'MineShaft',
  size: 'small',
  unlocks: [],
  position: { x: 0, y: 0 },
};

export const yinyingQitherVein: GameLocation = {
  ...yinyingMine,
  name: 'Yinying Mine - Qither Vein',
  displayName: yinyingMine.name,
  image: qitherVein,
  worldMap: { generation: 'ignore' },
};

export const yinyingQitherCliff: GameLocation = {
  ...yinyingQitherVein,
  name: 'Yinying Mine - Qither Cliff',
  image: qitherVeinCliff,
};
