import type { VfxSprite } from '../../../types/vfx';

export const lightningOrbSprite: VfxSprite = {
  name: 'lightning-orb',
  image: new URL('../../../assets/vfx/persistent/cloud/lightning-orb.png', import.meta.url).href,
  kind: 'aura',
  blend: 'screen',
  columns: 4,
  rows: 2,
  frames: 8,
  framesPerSecond: 10,
  clock: 'real',
};
