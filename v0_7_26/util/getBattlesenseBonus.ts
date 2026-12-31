export const getBattlesenseBonus = (battlesense: number): number => {
  return Math.ceil(battlesense / 5);
};
