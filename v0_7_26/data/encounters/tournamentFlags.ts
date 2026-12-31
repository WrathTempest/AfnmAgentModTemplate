// Cross-tournament persistence flags

// Lingxi Gian (Shen Henda) tournament persistence
export const lingxiGianTournamentWins = 'lingxiGianTournamentWins';
export const lingxiGianLowerRealmWin = 'lingxiGianLowerRealmWin';

// Liang Tiao Village festival tournament wins (per festival)
export const luBuLinLiangTiaoWins = 'luBuLinLiangTiaoWins';
export const diaoGianLiangTiaoWins = 'diaoGianLiangTiaoWins';
export const dongTiangLiangTiaoWins = 'dongTiangLiangTiaoWins';
export const ruGongLiangTiaoWins = 'ruGongLiangTiaoWins';
export const teJinshuLiangTiaoWins = 'teJinshuLiangTiaoWins';
export const yingMeihuaLiangTiaoWins = 'yingMeihuaLiangTiaoWins';

// Liang Tiao Village total wins (across all festivals) and lower realm tracking
export const liangTiaoTournamentWins = 'liangTiaoTournamentWins';
export const liangTiaoLowerRealmWin = 'liangTiaoLowerRealmWin';

// Shen Henda festival tournament wins (per festival)
export const luBuLinShenHendaWins = 'luBuLinShenHendaWins';
export const diaoGianShenHendaWins = 'diaoGianShenHendaWins';
export const dongTiangShenHendaWins = 'dongTiangShenHendaWins';
export const ruGongShenHendaWins = 'ruGongShenHendaWins';
export const teJinshuShenHendaWins = 'teJinshuShenHendaWins';
export const yingMeihuaShenHendaWins = 'yingMeihuaShenHendaWins';

// Shen Henda total wins (across all festivals) and lower realm tracking
export const shenHendaTournamentWins = 'shenHendaTournamentWins';
export const shenHendaLowerRealmWin = 'shenHendaLowerRealmWin';

// The yearly open bracket at the Shen Henda arena (every school on one card, all four realms).
// Kept separate from the festival totals so the arena's own record reads cleanly.
export const shenHendaArenaWins = 'shenHendaArenaWins';

// The bench card run on the same day as the open bracket, contested at the cauldron rather
// than on the sand. Its own counter, so a crafter's record never reads as a fighter's.
export const shenHendaBenchWins = 'shenHendaBenchWins';

// Composite condition strings for readability across festival files
// "All 6 disciplines won at least once" at each location
export const ltAll6WonCondition =
  `${luBuLinLiangTiaoWins} >= 1 && ${diaoGianLiangTiaoWins} >= 1 && ` +
  `${dongTiangLiangTiaoWins} >= 1 && ${ruGongLiangTiaoWins} >= 1 && ` +
  `${teJinshuLiangTiaoWins} >= 1 && ${yingMeihuaLiangTiaoWins} >= 1`;

export const shAll6WonCondition =
  `${luBuLinShenHendaWins} >= 1 && ${diaoGianShenHendaWins} >= 1 && ` +
  `${dongTiangShenHendaWins} >= 1 && ${ruGongShenHendaWins} >= 1 && ` +
  `${teJinshuShenHendaWins} >= 1 && ${yingMeihuaShenHendaWins} >= 1`;
