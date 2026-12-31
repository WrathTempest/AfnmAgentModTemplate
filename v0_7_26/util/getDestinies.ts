import { destiniesMap } from '../data/destinies/destinies';
import { Destiny } from '../types/destiny';
import { PlayerEntity } from '../types/entity';

export const getDestinies = (player: PlayerEntity): Destiny[] => {
  const output: Destiny[] = [];

  if (!player.destiny) {
    return output;
  }

  for (const d of player.destiny) {
    const actual = destiniesMap[d];
    if (actual) {
      if (actual.upgradable) {
        let found = false;
        for (let i = 0; i < output.length; i++) {
          if (output[i].upgradable?.key === actual.upgradable.key) {
            if (actual.upgradable.rank > output[i].upgradable!.rank) {
              output[i] = actual;
            }

            found = true;
            break;
          }
        }

        if (!found) {
          output.push(actual);
        }
      } else {
        output.push(actual);
      }
    }
  }

  // Return in a stable, predictable order rather than the order the player
  // earned them. Tournament titles (e.g. "Tiang Chosen VI", "Meihua Chosen VI")
  // group naturally by name; non-tournament destinies are also alphabetical.
  return output.sort((a, b) => a.name.localeCompare(b.name));
};
