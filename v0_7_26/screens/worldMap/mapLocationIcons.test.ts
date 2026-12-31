import { expect, it } from 'vitest';
import icon from '../../assets/locations/icon/jingdiRoost.png';
import monster from '../../assets/monster/shujingOscillator.png';
import fallenStar from '../../assets/locations/icon/TwistedFallenStar.png';
import { canUseMapIconThumbnail, getMapLocationIcon } from './mapLocationIcons';

it('uses a smaller built-in image while zoomed out and restores the original for detailed views', () => {
  expect(getMapLocationIcon(icon, true)).not.toBe(icon);
  expect(getMapLocationIcon(icon, false)).toBe(icon);
  expect(canUseMapIconThumbnail(375, 0.4, 1)).toBe(true);
  expect(canUseMapIconThumbnail(375, 0.8, 1)).toBe(false);
  expect(canUseMapIconThumbnail(375, 0.4, 2)).toBe(false);
  expect(canUseMapIconThumbnail(220, 1, 1)).toBe(true);
});

it('preserves custom and mod icons at every zoom', () => {
  for (const source of [
    'mod://icons/location.webp',
    'data:image/png;base64,custom',
    'custom.webp',
  ]) {
    expect(getMapLocationIcon(source, true)).toBe(source);
    expect(getMapLocationIcon(source, false)).toBe(source);
  }
});

it('avoids full-size monster decoding for small map event markers', () => {
  expect(getMapLocationIcon(monster, true)).not.toBe(monster);
  expect(getMapLocationIcon(monster, false)).toBe(monster);
  expect(canUseMapIconThumbnail(200, 0.5, 2)).toBe(true);
  expect(canUseMapIconThumbnail(200, 1.5, 2)).toBe(false);
});

it('has a generated thumbnail for fallen-star overlays even at maximum map zoom', () => {
  expect(canUseMapIconThumbnail(80, 1.5, 2)).toBe(true);
  expect(getMapLocationIcon(fallenStar, true)).not.toBe(fallenStar);
});
