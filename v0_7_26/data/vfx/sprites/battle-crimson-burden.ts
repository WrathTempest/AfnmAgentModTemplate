import type { VfxSprite } from '../../../types/vfx';

export const battleCrimsonBurdenSprite: VfxSprite = {
  name: 'battle-crimson-burden',
  image: new URL(
    '../../../assets/vfx/battle/blood/identity/blood-healer.png',
    import.meta.url,
  ).href,
  kind: 'aura',
  columns: 1,
  rows: 1,
  frames: 1,
};
