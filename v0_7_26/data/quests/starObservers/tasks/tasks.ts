import { rank1, suppliesQuestXidianMO } from './rank1';
import { rank2, suppliesQuestXidianQC } from './rank2';
import { rank3, suppliesQuestXidianCF } from './rank3';
import { rank4, twistedGorashiQuest, twistedRatascarQuest } from './rank4';
import { rank5 } from './rank5';

export const tasks = [
  ...rank1,
  suppliesQuestXidianMO,
  ...rank2,
  suppliesQuestXidianQC,
  ...rank3,
  suppliesQuestXidianCF,
  ...rank4.map((e) => e.quest),
  twistedGorashiQuest,
  twistedRatascarQuest,
  ...rank5,
];
