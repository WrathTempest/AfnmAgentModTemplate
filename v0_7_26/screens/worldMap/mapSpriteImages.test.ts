import { expect, it } from 'vitest';
import yanPao from '../../assets/npc/yanPao.png';
import aeiMa from '../../assets/npc/aeiMa.png';
import yanPaoWeary from '../../assets/npc/yanPao-weary.png';
import idle from '../../assets/player/current/male/variants/JadeAspirant/idle.png';
import legacy from '../../assets/player/male/01.png';
import mount from '../../assets/item/mount/starflash.png';
import { canUseSmallMapSprite, getMapSpriteImage } from './mapSpriteImages';

it('resolves distinct map variants for the currently selected NPC artwork', () => {
  expect(getMapSpriteImage(yanPao)).not.toBe(yanPao);
  expect(getMapSpriteImage(aeiMa)).not.toBe(aeiMa);
  expect(getMapSpriteImage(yanPao)).not.toBe(getMapSpriteImage(aeiMa));
});

it('leaves event poses out of both map thumbnail sets', () => {
  expect(getMapSpriteImage(yanPaoWeary)).toBe(yanPaoWeary);
  expect(getMapSpriteImage(yanPaoWeary, true)).toBe(yanPaoWeary);
});

it('uses map-sized player artwork for both current and legacy appearances', () => {
  expect(getMapSpriteImage(idle)).not.toBe(idle);
  expect(getMapSpriteImage(legacy)).not.toBe(legacy);
  expect(getMapSpriteImage(idle)).not.toBe(getMapSpriteImage(legacy));
});

it('preserves custom, mod and non-NPC image URLs', () => {
  for (const source of [
    'data:image/png;base64,custom',
    'mod://characters/custom.webp',
    'player.webp',
    '',
  ]) {
    expect(getMapSpriteImage(source)).toBe(source);
    expect(getMapSpriteImage(source, true)).toBe(source);
  }
});

it('uses 128px variants only while they cover every displayed physical pixel', () => {
  for (const source of [yanPao, aeiMa, idle, legacy, mount]) {
    expect(getMapSpriteImage(source, true)).not.toBe(source);
    expect(getMapSpriteImage(source, true)).not.toBe(getMapSpriteImage(source));
    expect(getMapSpriteImage(source)).not.toBe(source);
  }
  expect(canUseSmallMapSprite(128 / 117, 1)).toBe(true);
  expect(canUseSmallMapSprite(129 / 117, 1)).toBe(false);
  expect(canUseSmallMapSprite(0.5, 2)).toBe(true);
  expect(canUseSmallMapSprite(0.6, 2)).toBe(false);
});
