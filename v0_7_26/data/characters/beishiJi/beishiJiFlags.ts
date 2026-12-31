import { flag } from '../../../util/flag';

export const beishiJiName = 'Beishi Ji';
export const beishiJiCompanionFlag = 'beishiJiCompanionFlag';

export const beishiJiFriendsFlag = flag(beishiJiName) + '_' + flag('Friends');
export const beishiJiCloseFriendsFlag = flag(beishiJiName) + '_' + flag('Close Friends');

export const beishiJiAidFlag = 'beishiJiAid';
const advancement = `(month + ${beishiJiAidFlag}*2 + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const beishiJiAssistMonth = 'beishiJiAssistMonth';

export const beishiJi4MidMonth = `${yearToMonth(54)}`;
export const beishiJi4LateMonth = `${yearToMonth(60)}`;
export const beishiJi5EarlyMonth = `${yearToMonth(120)}`;
export const beishiJi5MidMonth = `${yearToMonth(130)}`;
export const beishiJi5LateMonth = `${yearToMonth(140)}`;

export const beishiJi4Early = `${beishiJiCompanionFlag} == 1`;
export const beishiJi4Mid = `${advancement} > ${beishiJi4MidMonth}`;
export const beishiJi4Late = `${advancement} > ${beishiJi4LateMonth}`;
export const beishiJi5Early = `${advancement} > ${beishiJi5EarlyMonth}`;
export const beishiJi5Mid = `${advancement} > ${beishiJi5MidMonth}`;
export const beishiJi5Late = `${advancement} > ${beishiJi5LateMonth}`;
