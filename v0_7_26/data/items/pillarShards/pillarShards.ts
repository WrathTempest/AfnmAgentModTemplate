import { pillarStabilizer } from './pc/absorbers/jadeMine/pillarStabilizer';
import { redirectLeft } from './pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from './pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from './pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from './pc/channelling/jadeMine/separatorRight';
import { soulReinforcer } from './pc/absorbers/jadeMine/soulReinforcer';
import { spreadOut } from './pc/channelling/jadeMine/spreadOut';
import { stableSpread } from './pc/channelling/heavenlySword/stableSpread';
import { tCombine } from './pc/channelling/craftable/tCombine';
import { tEnhance } from './pc/channelling/event/tEnhance';
import { lfShards } from './lf/lfShards';
import { pcShards } from './pc/pcShards';

export const pillarShards = [...lfShards, ...pcShards];

export const eventViableShards = [
  { item: { name: redirectRight.name }, amount: '1' },
  { item: { name: redirectLeft.name }, amount: '1' },
  { item: { name: pillarStabilizer.name }, amount: '1' },
  { item: { name: soulReinforcer.name }, amount: '1' },
  { item: { name: separatorLeft.name }, amount: '1' },
  { item: { name: separatorRight.name }, amount: '1' },
  { item: { name: spreadOut.name }, amount: '1' },
  { item: { name: tEnhance.name }, amount: '1' },
  { item: { name: tCombine.name }, amount: '1' },
  { item: { name: stableSpread.name }, amount: '1' },
];
