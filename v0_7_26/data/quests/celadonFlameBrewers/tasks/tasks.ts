import { rank3 } from './rank3';
import { rank1 } from './rank1';
import { rank2 } from './rank2';
import { rank4 } from './rank4';

export const tasks = [...rank1, ...rank2, ...rank3, ...rank4.map(({ quest }) => quest)];
