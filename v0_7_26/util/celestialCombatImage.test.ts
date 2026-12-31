import { describe, expect, it } from 'vitest';
import type { Buff } from '../types/buff';
import { getBuffCombatImage } from './buffCombatImage';
import { celestialCombatImages } from './celestialCombatImage';
import { sunlight, moonlight } from '../data/techniques/celestial/celestial';

const names = ['Sunlight', 'Moonlight', 'Eternal Sunlight', 'Eternal Moonlight'];
function buffsFor(mask: number, stacks = 1): Buff[] {
  return names.map((name, index) => ({
    name,
    icon: `${name}.png`,
    type: 'celestial',
    canStack: true,
    stats: undefined,
    stacks: mask & (1 << index) ? stacks : 0,
    // Deliberately use the old saved visuals, including the retired halos.
    combatImage: { position: index < 2 ? 'floating' : 'halo', image: `${name}-old.png` },
  }));
}

describe('celestial overhead combinations', () => {
  it('uses the new sky artwork consistently in buff definitions and saved-state resolution', () => {
    if (
      sunlight.combatImage?.position !== 'floating' ||
      moonlight.combatImage?.position !== 'floating'
    )
      throw new Error('Missing overhead celestial artwork');
    expect(celestialCombatImages.sun[0]).toBe(sunlight.combatImage.image);
    expect(celestialCombatImages.moon[0]).toBe(moonlight.combatImage.image);
    expect(celestialCombatImages.eclipse[0]).toBe(moonlight.combatImage.mergedImage?.image);
  });

  const expected = [
    undefined,
    celestialCombatImages.sun[0],
    celestialCombatImages.moon[0],
    celestialCombatImages.eclipse[0],
    celestialCombatImages.sun[1],
    celestialCombatImages.sun[1],
    celestialCombatImages.moon[1],
    celestialCombatImages.eclipse[1],
    celestialCombatImages.moon[2],
    celestialCombatImages.sun[2],
    celestialCombatImages.moon[2],
    celestialCombatImages.eclipse[2],
    celestialCombatImages.eclipse[3],
    celestialCombatImages.sun[3],
    celestialCombatImages.moon[3],
    celestialCombatImages.eclipse[3],
  ];
  it.each(expected.map((image, mask) => ({ image, mask })))(
    'renders one correctly decorated body for presence mask $mask',
    ({ image, mask }) => {
      const buffs = buffsFor(mask, 108);
      const visuals = buffs.map((buff) => getBuffCombatImage(buff, buffs)).filter(Boolean);
      expect(visuals).toHaveLength(image ? 1 : 0);
      if (image) expect(visuals[0]).toMatchObject({ position: 'floating', image });
      expect(buffs[2].combatImage?.position).toBe('halo');
    },
  );

  it('updates the same owner through conversion, expiry and Eternal-only states', () => {
    const buffs = buffsFor(13);
    const images = () => buffs.map((buff) => getBuffCombatImage(buff, buffs)).filter(Boolean);
    expect(images()[0]).toMatchObject({ image: celestialCombatImages.sun[3] });
    buffs[0].stacks = 0;
    buffs[1].stacks = 1;
    expect(images()).toHaveLength(1);
    expect(images()[0]).toMatchObject({ image: celestialCombatImages.moon[3] });
    buffs[1].stacks = 0;
    expect(images()[0]).toMatchObject({ image: celestialCombatImages.eclipse[3] });
    buffs[2].stacks = 0;
    expect(images()[0]).toMatchObject({ image: celestialCombatImages.moon[2] });
    buffs[3].stacks = 0;
    expect(images()).toHaveLength(0);
  });

  it('does not borrow modifiers from another owner or modify unrelated floating buffs', () => {
    const buffs = buffsFor(1);
    expect(getBuffCombatImage(buffs[0], buffs)).toMatchObject({
      image: celestialCombatImages.sun[0],
    });
    const unrelated: Buff = { ...buffs[0], name: 'Cloud' };
    expect(getBuffCombatImage(unrelated, buffsFor(15))).toBe(unrelated.combatImage);
  });
});
