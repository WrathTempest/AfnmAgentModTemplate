import { backgroundMap } from '../data/newGame';
import { Background, PlayerEntity } from '../types';

export const getBackgrounds = (player: PlayerEntity): Background[] => {
  const output: Background[] = [];

  if (player.background) {
    for (const d of player.background) {
      const actual = backgroundMap[d];
      if (actual) {
        output.push(actual);
      }
    }
  }

  return output;
};
