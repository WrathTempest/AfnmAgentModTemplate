export const moHaolangName = 'Mo Haolang';
export const moHaolangChibiName = 'Chibi Haolang';

export const moHaolangAidFlag = 'moHaolangAid';
const advancement = `(month + ${moHaolangAidFlag} + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const moHaolang5MidMonth = `${yearToMonth(15)}`;
export const moHaolang5LateMonth = `${yearToMonth(25)}`;

export const moHaolang5Mid = `${advancement} > ${moHaolang5MidMonth}`;
export const moHaolang5Late = `${advancement} > ${moHaolang5LateMonth}`;

export const moHaolangMet = 'moHaolangMet';
export const moHaolangTransformationSeen = 'moHaolangTransformationSeen';
export const formationRepairMonth = 'formationRepairMonth';
export const currentlyActive = 'currentlyActive';
export const puzzleMonthSelector = 'puzzleMonthSelector';
