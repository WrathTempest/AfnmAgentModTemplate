export const jiaohuaLinName = 'Jiaohua Lin';

export const jiaohuaLinUnlocked = 'jiaohuaLinUnlocked';
export const jiaohuaLinChoker = 'jiaohuaLinChoker';
export const jiaohuaLinFriendsUnlocked = 'jiaohuaLinFriendsUnlocked';
export const jiaohuaLinConfidantUnlocked = 'jiaohuaLinConfidantUnlocked';

export const inheritancePieceTotal = `inheritancePieceTotal`;
export const selectionKeysToldAbout = `selectionKeysToldAbout`;
export const jiaohuaKeyMonth = 'jiaohuaKeyMonth';

export const jiaohuaLinAidFlag = 'jiaohuaLinAid';
const advancement = `(month + ${jiaohuaLinAidFlag} + (realm*3+realmProgress))`;

const yearToMonth = (year: number) => {
  return Math.floor(year * 12);
};

export const jiaohuaLin4LateMonth = `${yearToMonth(25)}`;
export const jiaohuaLin5LateMonth = `${yearToMonth(70)}`;

export const jiaohuaLin4Late = `1`;
export const jiaohuaLin5Late = `${advancement} > ${jiaohuaLin5LateMonth}`;

export const jiaohuaLinKeyMonth = 'jiaohuaLinKeyMonth';

export const jiaohuaLinRivalOffer = 'jiaohuaLinRivalOffer';
export const jiaohuaLinIntimacyFlag = 'jiaohuaLinIntimacy';
export const jiaohuaLinDominance = 'jiaohuaLinDominance';
export const jiaohuaLinDomEncounters = 'jiaohuaLinDomEncounters';
export const jiaohuaLinPathSelected = 'jiaohuaLinPathSelected';
