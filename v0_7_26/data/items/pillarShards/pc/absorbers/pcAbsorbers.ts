import { pcAbsorbersCraftable } from './craftable/pcAbsorbersCraftable';
import { pcAbsorbersExpedition } from './expedition/pcAbsorbersExpedition';
import { pcAbsorbersFallenStar } from './fallenStar/pcAbsorbersFallenStar';
import { pcAbsorbersJadeMine } from './jadeMine/pcAbsorbersJadeMine';
import { pcAbsorbersTrader } from './trader/pcAbsorbersTrader';

export const pcAbsorbers = [
  ...pcAbsorbersCraftable,
  ...pcAbsorbersFallenStar,
  ...pcAbsorbersJadeMine,
  ...pcAbsorbersTrader,
  ...pcAbsorbersExpedition,
];
