import { bifangFlame } from './bifangFlame';
import { fallenSoulflames } from './fallenSoulflame';
import { flamesOfTheAzureDepths } from './flameOfTheAzureDepths';
import { flamesOfDiscordance } from './flameOfDiscordance';
import { sectCraftingFlame } from './sectCraftingFlame';
import { purityFlames } from './purityFlame';
import { stellarFlame } from './stellarFlame';
import { trueBifangFlames } from './trueBifangFlame';
import { vowFlame } from './vowFlame';
import { flickeringCeladonFlame } from './flickeringCeladonFlame';
import { nineFatesFlames } from './nineFatesFlame';
import { lanternheartFlames } from './lanternheartFlame';

export const flames = [
  ...lanternheartFlames,
  bifangFlame,
  ...fallenSoulflames,
  stellarFlame,
  ...trueBifangFlames,
  ...flamesOfDiscordance,
  ...purityFlames,
  vowFlame,
  sectCraftingFlame,
  ...flamesOfTheAzureDepths,
  flickeringCeladonFlame,
  ...nineFatesFlames,
];
