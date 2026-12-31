import { easternLuYuShanPass } from './luYuShanLocations/easternLuYuShanPass';
import { lowerYanshiYunIsland } from './lowerYanshiYunIsland';
import { shenTianCourt } from './shenTianCourt';
import { westernLuYuShanPass } from './luYuShanLocations/westernLuYuShanPass';
import { luYuShanLocations } from './luYuShanLocations/luYuShanLocations';
import { northernExpanse } from './northernExpanse';
import { heavenlySwordSect } from './heavenlySwordSect';
import { rogueTradeHub } from './rogueTradeHub';
import { taiKong } from './taiKong';
import { celestialJadePavillion } from './celestialJadePavillion';
import { luYuShanEastUpper } from './luYuShanLocations/luYuShanEastUpper';
import { luYuShanWestUpper } from './luYuShanLocations/luYuShanWestUpper';
import { luYuShanCenter1 } from './luYuShanLocations/luYuShanCenter1';
import { purityCave } from './luYuShanLocations/purityCave';
import { flameOfPurityQuestGiven } from '../../quests/questFlags';
import { hangingPavilions } from '../heavenfall/hangingPavilions';
import { demonicStronghold } from './demonicStronghold';

heavenlySwordSect.unlocks.push(
  { location: luYuShanWestUpper, condition: '1', distance: 40 },
  { location: luYuShanEastUpper, condition: '1', distance: 40 },
);

// Reciprocal unlock so discovering Purity Cave reveals the adjacent
// luYuShanCenter1 zone, regardless of which pass the player came from (#10588).
purityCave.unlocks.push({
  location: luYuShanCenter1,
  distance: 10,
  condition: `${flameOfPurityQuestGiven} == 1`,
});

export const pillarCreationLocations = [
  demonicStronghold,
  hangingPavilions,
  shenTianCourt,
  lowerYanshiYunIsland,
  westernLuYuShanPass,
  easternLuYuShanPass,
  ...luYuShanLocations,
  northernExpanse,
  heavenlySwordSect,
  rogueTradeHub,
  taiKong,
  celestialJadePavillion,
];
