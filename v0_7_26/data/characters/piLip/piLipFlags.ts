export const piLipName = 'Pi Lip';

export const piLipUnlocked = 'piLipUnlocked';
export const piLip2Breakthrough = 'piLip2Breakthrough';
export const piLip3Breakthrough = 'piLip3Breakthrough';

export const piLipAidFlag = 'piLipAid';
const advancement = `(month + ${piLipAidFlag} + (realm*12+realmProgress*3))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const piLip1MidMonth = `${yearToMonth(4)}`;
export const piLip1LateMonth = `${yearToMonth(6)}`;
export const piLip2EarlyMonth = `${yearToMonth(8)}`;
export const piLip2MidMonth = `${yearToMonth(10)}`;
export const piLip2LateMonth = `${yearToMonth(12)}`;
export const piLip3EarlyMonth = `${yearToMonth(17)}`;
export const piLip3MidMonth = `${yearToMonth(24)}`;
export const piLip3LateMonth = `${yearToMonth(28)}`;
export const piLip4EarlyMonth = `${yearToMonth(34)}`;
export const piLip4MidMonth = `${yearToMonth(38)}`;
export const piLip4LateMonth = `${yearToMonth(42)}`;
export const piLip5EarlyMonth = `${yearToMonth(105)}`;
export const piLip5MidMonth = `${yearToMonth(115)}`;
export const piLip5LateMonth = `${yearToMonth(125)}`;

export const piLip1Mid = `${advancement} > ${piLip1MidMonth}`;
export const piLip1Late = `${advancement} > ${piLip1LateMonth}`;
export const piLip2Early = `${advancement} > ${piLip2EarlyMonth}`;
export const piLip2Mid = `${advancement} > ${piLip2MidMonth}`;
export const piLip2Late = `${advancement} > ${piLip2LateMonth}`;
export const piLip3Early = `${advancement} > ${piLip3EarlyMonth}`;
export const piLip3Mid = `${advancement} > ${piLip3MidMonth}`;
export const piLip3Late = `${advancement} > ${piLip3LateMonth}`;
export const piLip4Early = `${advancement} > ${piLip4EarlyMonth}`;
export const piLip4Mid = `${advancement} > ${piLip4MidMonth}`;
export const piLip4Late = `${advancement} > ${piLip4LateMonth}`;
export const piLip5Early = `${advancement} > ${piLip5EarlyMonth}`;
export const piLip5Mid = `${advancement} > ${piLip5MidMonth}`;
export const piLip5Late = `${advancement} > ${piLip5LateMonth}`;

export const piLipShopUnlocked = 'piLipShopUnlocked';
export const bifangFlameQuestGiven = 'piLipbifangFlameQuestGiven';
export const echoesOfTheForgeLordQuestGiven = 'echoesOfTheForgeLordQuestGiven';
export const echoesOfTheForgeLordStep3Complete = 'echoesOfTheForgeLordStep3Complete';

export const piLipCraftingActionsLearnt = 'piLipCraftingActionsLearnt';
export const piLipCraftingBonus1 = 'piLipCraftingBonus1';
export const piLipCraftingBonus2 = 'piLipCraftingBonus2';
export const piLipCraftingBonus3 = 'piLipCraftingBonus3';
export const piLipCraftingBonus4 = 'piLipCraftingBonus4';
export const piLipCraftingBonus5 = 'piLipCraftingBonus5';

export const piLipCompanionCraftMonth = 'piLipCompanionCraftMonth';
