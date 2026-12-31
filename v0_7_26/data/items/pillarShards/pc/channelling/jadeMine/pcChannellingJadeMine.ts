import { mergeShard } from './mergeShard';
import { redirectLeft } from './redirectLeft';
import { redirectRight } from './redirectRight';
import { separatorLeft } from './separatorLeft';
import { separatorRight } from './separatorRight';
import { splitLeft } from './splitLeft';
import { splitRight } from './splitRight';
import { spreadOut } from './spreadOut';
import { tSplitter } from './tSplitter';

export const pcChannellingJadeMine = [
  mergeShard,
  redirectLeft,
  redirectRight,
  separatorLeft,
  separatorRight,
  splitLeft,
  splitRight,
  spreadOut,
  tSplitter,
];
