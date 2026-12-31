export const snapEnhanceAmount = (current: number, delta: number): number => {
  const step = Math.abs(delta);
  const result =
    step === 1
      ? current + delta
      : delta > 0
        ? (Math.floor(current / step) + 1) * step
        : (Math.ceil(current / step) - 1) * step;
  return Math.max(1, result);
};
