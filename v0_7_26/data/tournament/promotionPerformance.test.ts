import '../../harmony';
import { describe, expect, it } from 'vitest';
import { promotionCraftBonus } from './promotionPerformance';
import { maxCraftQuality, rollCrafterSide, starsMade } from './tournamentCraftRound';

const disciple = { name: 'disciple-1', realm: 'qiCondensation', realmProgress: 'Early' } as const;
const piLip = { name: 'character:Pi Lip', realm: 'pillarCreation', realmProgress: 'Late' } as const;
const aeiMa = { ...piLip, name: 'character:Aei Ma' };

describe('Nine Mountain promotion matches', () => {
  it('reflects the two-realm lead in the opening craft for both companions', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const stars = (fighter: typeof disciple | typeof piLip | typeof aeiMa) =>
        starsMade(
          rollCrafterSide(
            seed,
            0,
            fighter.name,
            maxCraftQuality('qiCondensation', fighter.realm),
            5,
            0,
            'qiCondensation',
            promotionCraftBonus(fighter, 'qiCondensation'),
          ),
        );
      expect(stars(piLip)).toBeGreaterThan(stars(disciple));
      expect(stars(aeiMa)).toBeGreaterThan(stars(disciple));
    }
  });
});
