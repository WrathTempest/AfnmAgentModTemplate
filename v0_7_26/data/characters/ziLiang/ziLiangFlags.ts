export const ziLiangName = 'Zi Liang';

export const ziLiangUnlocked = 'ziLiangUnlocked';
export const ziLiangRefuseCleared = 'ziLiangRefuseCleared';
export const ziLiangRefuseClearedMonth = 'ziLiangRefuseClearedMonth';

export const ziLiangAidFlag = 'ziLiangAid';
const advancement = `(month + ${ziLiangAidFlag}*2 + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const ziLiang2EarlyMonth = `${yearToMonth(20)}`;
export const ziLiang2MidMonth = `${yearToMonth(24)}`;
export const ziLiang2LateMonth = `${yearToMonth(28)}`;
export const ziLiang3EarlyMonth = `${yearToMonth(34)}`;
export const ziLiang3MidMonth = `${yearToMonth(38)}`;
export const ziLiang3LateMonth = `${yearToMonth(46)}`;
export const ziLiang4EarlyMonth = `${yearToMonth(50)}`;
export const ziLiang4MidMonth = `${yearToMonth(54)}`;
export const ziLiang4LateMonth = `${yearToMonth(60)}`;
export const ziLiang5EarlyMonth = `${yearToMonth(120)}`;
export const ziLiang5MidMonth = `${yearToMonth(135)}`;
export const ziLiang5LateMonth = `${yearToMonth(150)}`;

export const ziLiang2Early = `${advancement} > ${ziLiang2EarlyMonth}`;
export const ziLiang2Mid = `${advancement} > ${ziLiang2MidMonth}`;
export const ziLiang2Late = `${advancement} > ${ziLiang2LateMonth}`;
export const ziLiang3Early = `${advancement} > ${ziLiang3EarlyMonth}`;
export const ziLiang3Mid = `${advancement} > ${ziLiang3MidMonth}`;
export const ziLiang3Late = `${advancement} > ${ziLiang3LateMonth}`;
export const ziLiang4Early = `${advancement} > ${ziLiang4EarlyMonth}`;
export const ziLiang4Mid = `${advancement} > ${ziLiang4MidMonth}`;
export const ziLiang4Late = `${advancement} > ${ziLiang4LateMonth}`;
export const ziLiang5Early = `${advancement} > ${ziLiang5EarlyMonth}`;
export const ziLiang5Mid = `${advancement} > ${ziLiang5MidMonth}`;
export const ziLiang5Late = `${advancement} > ${ziLiang5LateMonth}`;
