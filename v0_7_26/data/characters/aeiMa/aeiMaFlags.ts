export const aeiMaName = 'Aei Ma';

export const aeiMaUnlocked = 'aeiMaUnlocked';

export const aeiMaAidFlag = 'aeiMaAid';
const advancement = `(month + ${aeiMaAidFlag} + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const aeiMa1MidMonth = `${yearToMonth(4)}`;
export const aeiMa1LateMonth = `${yearToMonth(6)}`;
export const aeiMa2EarlyMonth = `${yearToMonth(8)}`;
export const aeiMa2MidMonth = `${yearToMonth(10)}`;
export const aeiMa2LateMonth = `${yearToMonth(12)}`;
export const aeiMa3EarlyMonth = `${yearToMonth(16)}`;
export const aeiMa3MidMonth = `${yearToMonth(20)}`;
export const aeiMa3LateMonth = `${yearToMonth(24)}`;
export const aeiMa4EarlyMonth = `${yearToMonth(30)}`;
export const aeiMa4MidMonth = `${yearToMonth(35)}`;
export const aeiMa4LateMonth = `${yearToMonth(40)}`;
export const aeiMa5EarlyMonth = `${yearToMonth(100)}`;
export const aeiMa5MidMonth = `${yearToMonth(110)}`;
export const aeiMa5LateMonth = `${yearToMonth(120)}`;

export const aeiMa1Mid = `${advancement} > ${aeiMa1MidMonth}`;
export const aeiMa1Late = `${advancement} > ${aeiMa1LateMonth}`;
export const aeiMa2Early = `${advancement} > ${aeiMa2EarlyMonth}`;
export const aeiMa2Mid = `${advancement} > ${aeiMa2MidMonth}`;
export const aeiMa2Late = `${advancement} > ${aeiMa2LateMonth}`;
export const aeiMa3Early = `${advancement} > ${aeiMa3EarlyMonth}`;
export const aeiMa3Mid = `${advancement} > ${aeiMa3MidMonth}`;
export const aeiMa3Late = `${advancement} > ${aeiMa3LateMonth}`;
export const aeiMa4Early = `${advancement} > ${aeiMa4EarlyMonth}`;
export const aeiMa4Mid = `${advancement} > ${aeiMa4MidMonth}`;
export const aeiMa4Late = `${advancement} > ${aeiMa4LateMonth}`;
export const aeiMa5Early = `${advancement} > ${aeiMa5EarlyMonth}`;
export const aeiMa5Mid = `${advancement} > ${aeiMa5MidMonth}`;
export const aeiMa5Late = `${advancement} > ${aeiMa5LateMonth}`;
