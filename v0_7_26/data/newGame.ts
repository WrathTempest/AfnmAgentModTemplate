import { Background, StartingTreasure } from '../types/background';
import { statBirthBackgrounds } from './statBirthBackgrounds';
import { childBackgrounds } from './childBackgrounds';

import { decayedDagger } from './items/artefacts/decayedDagger';

import { wornCauldron } from './items/cauldron/wornCauldron';
import { rustedTalisman } from './items/talisman/rustedTalisman';
import { tatteredPlateMail } from './items/clothing/tatteredPlateMail';
import { fadingCloud } from './items/mount/fadingCloud';
import { fadedSilkRobes } from './items/clothing/fadedSilkRobes';

export const startingTreasures: StartingTreasure[] = [
  wornCauldron,
  decayedDagger,
  rustedTalisman,
  tatteredPlateMail,
  fadingCloud,
  fadedSilkRobes,
].map((item) => ({ name: item.name, description: item.description, items: [item] }));

export const backgrounds = [...startingTreasures, ...childBackgrounds, ...statBirthBackgrounds];

export const backgroundMap: { [key: string]: Background } = backgrounds.reduce(function (map, obj) {
  map[obj.name] = obj;
  return map;
}, {});

export const registerStartingTreasure = (reward: Background): StartingTreasure => {
  const treasure: StartingTreasure = { ...reward, items: [...(reward.items ?? [])] };
  startingTreasures.push(treasure);
  backgrounds.push(treasure);
  backgroundMap[treasure.name] = treasure;
  return treasure;
};
