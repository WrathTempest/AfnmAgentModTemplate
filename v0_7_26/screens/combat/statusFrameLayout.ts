export const HP_SLOT = { left: 4, top: 21.7, width: 91.5, height: 20.1 };
export const BARRIER_SLOT = { left: 8.0, top: 46.5, width: 83.5, height: 9.8 };
export const BUFF_SLOT = { left: 6.0, top: 58.8, width: 93.0, height: 32.7 };

// Slot rect, mirrored about the frame centre for the enemy.
export const frameSlotPosition = (
  left: boolean,
  s: {
    left: number;
    top: number;
    width: number;
    height: number;
  },
): {
  position: 'absolute';
  left: string;
  top: string;
  width: string;
  height: string;
} => ({
  position: 'absolute',
  left: `${left ? s.left : 100 - s.left - s.width}%`,
  top: `${s.top}%`,
  width: `${s.width}%`,
  height: `${s.height}%`,
});
