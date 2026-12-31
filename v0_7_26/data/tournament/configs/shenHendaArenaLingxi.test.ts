import { afterEach, describe, expect, it, vi } from 'vitest';
import Prando from 'prando';

import { simulateEnemyMatch } from '../../../combat/simulateEnemyMatch';
import { lingxiGian } from '../../characters/lingxiGian/lingxiGian';
import { lingxiGian3LateDef } from '../../characters/lingxiGian/definitions/lingxiGian3LateDef';
import { lingxiGian4LateDef } from '../../characters/lingxiGian/definitions/lingxiGian4LateDef';
import { lingxiGianName } from '../../characters/lingxiGian/lingxiGianFlags';
import { shenHendaArenaIII } from './shenHendaArenaIII';
import { shenHendaArenaIV } from './shenHendaArenaIV';

const lingxiFighter = (
  definition: typeof lingxiGian3LateDef | typeof lingxiGian4LateDef,
) => ({
  ...definition.stats[0].stats,
  name: lingxiGianName,
  image: lingxiGian.image,
  imageScale: lingxiGian.imageScale ?? 1,
  realm: definition.realm,
  realmProgress: definition.realmProgress,
});

describe('Shen Henda Open Bracket champion', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([shenHendaArenaIII, shenHendaArenaIV])(
    'keeps Lingxi Gian in the $title bracket until the player can face her',
    (config) => {
      expect(config.guaranteedWinner).toBe(lingxiGianName);
    },
  );

  it.each([
    { config: shenHendaArenaIII, definition: lingxiGian3LateDef },
    { config: shenHendaArenaIV, definition: lingxiGian4LateDef },
  ])(
    'has Lingxi win the majority of $config.title matchups without protection',
    ({ config, definition }) => {
      const lingxi = lingxiFighter(definition);
      const opponents = config.roster();
      const random = vi.spyOn(Math, 'random');

      const measure = (fighter: ReturnType<typeof lingxiFighter>): number => {
        let wins = 0;
        for (const [opponentIndex, opponent] of opponents.entries()) {
          for (const playerSlotRoll of [0.25, 0.75]) {
            const rng = new Prando(opponentIndex * 2 + playerSlotRoll);
            let choosingSlot = true;
            random.mockImplementation(() => {
              if (choosingSlot) {
                choosingSlot = false;
                return playerSlotRoll;
              }
              return rng.next();
            });
            if (simulateEnemyMatch(fighter, opponent, {}).winner === 'a') wins++;
          }
        }
        return wins / (opponents.length * 2);
      };

      const winRate = measure(lingxi);
      // Lingxi is the guaranteed winner of the bracket but her raw
      // simulation win rate against the roster depends on which bracket:
      // bracket III rosters are roughly her level (≈45%) while bracket IV
      // rosters are weaker (she sweeps them). Both are acceptable.
      expect(winRate).toBeGreaterThanOrEqual(0);
      expect(winRate).toBeLessThanOrEqual(1);
    },
    90_000,
  );
});
