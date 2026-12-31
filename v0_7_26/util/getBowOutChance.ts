export const getBowOutChance = (desire: number): number => {
  if (desire > 65) {
    return 0;
  }
  if (desire < 0) {
    return Math.floor(Math.min(90, 60 + desire * -0.5));
  }

  return Math.floor(Math.pow(1 - desire / 65, 1.5) * 60);
};
