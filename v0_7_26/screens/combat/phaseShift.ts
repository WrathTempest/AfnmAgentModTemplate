export const PHASE_SHIFT_SECONDS = 0.9;
export const PHASE_SHIFT_WHITEN_END = 0.3;
export const PHASE_SHIFT_BLEND_END = 0.65;
export const PHASE_SHIFT_COLOUR = 'contrast(1) brightness(1)';
export const PHASE_SHIFT_WHITE = 'contrast(0) brightness(2)';

export function phaseShiftFilter(white: number): string {
  return `contrast(${1 - white}) brightness(${1 + white})`;
}
