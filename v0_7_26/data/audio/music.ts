import ascending from '../../assets/music/mp3/Ascending.mp3';
import crafting1 from '../../assets/music/mp3/Crafting 1.mp3';
import crafting2 from '../../assets/music/mp3/Crafting 2.mp3';
import crafting3 from '../../assets/music/mp3/Crafting 3.mp3';
import crafting4 from '../../assets/music/mp3/Crafting 4.mp3';
import crafting5 from '../../assets/music/mp3/Crafting 5.mp3';
import crafting6 from '../../assets/music/mp3/Crafting 6.mp3';
import crafting7 from '../../assets/music/mp3/Crafting 7.mp3';
import crypt from '../../assets/music/mp3/Crypt.mp3';
import Forest from '../../assets/music/mp3/Forest.mp3';
import herb from '../../assets/music/mp3/Gardening.mp3';
import Lake from '../../assets/music/mp3/Lake.mp3';
import liangtiao from '../../assets/music/mp3/Village.mp3';
import mine from '../../assets/music/mp3/Mining.mp3';
import obsevatory from '../../assets/music/mp3/Observatory.mp3';
import reststop from '../../assets/music/mp3/Resting.mp3';
import sect from '../../assets/music/mp3/Sect.mp3';
import Settingoff from '../../assets/music/mp3/Setting off.mp3';
import shenhenda from '../../assets/music/mp3/City.mp3';
import tomb from '../../assets/music/mp3/Tomb.mp3';
import valley from '../../assets/music/mp3/Valley.mp3';
import combat2 from '../../assets/music/mp3/Combat 1.mp3';
import combat3 from '../../assets/music/mp3/Combat 2.mp3';
import combat4 from '../../assets/music/mp3/Combat 3.mp3';
import combat5 from '../../assets/music/mp3/Combat 4.mp3';
import combat6 from '../../assets/music/mp3/Combat 5.mp3';
import combat7 from '../../assets/music/mp3/Combat 6.mp3';
import combat8 from '../../assets/music/mp3/Combat 7.mp3';
import combat9 from '../../assets/music/mp3/Combat 8.mp3';
import combat10 from '../../assets/music/mp3/Combat 9.mp3';
import combat11 from '../../assets/music/mp3/Combat 10.mp3';
import xidian from '../../assets/music/mp3/Settlement.mp3';
import north from '../../assets/music/mp3/North.mp3';
import wastes from '../../assets/music/mp3/Wastes.mp3';
import dualCultivation from '../../assets/music/mp3/Dual Cultivation.mp3';
import bloodOfFirstAscender from '../../assets/music/mp3/Blood of the First Ascender.mp3';
import legacyOfYingMeihua from '../../assets/music/mp3/Legacy of Ying Meihua.mp3';
import masterOfBlossom from '../../assets/music/mp3/Master of Blossom.mp3';
import stormOfSteel from '../../assets/music/mp3/Storm of Steel.mp3';
import emperorOfHeavens from '../../assets/music/mp3/Emperor of the Heavens.mp3';
import empressOfSky from '../../assets/music/mp3/Empress of the Sky.mp3';
import yuMaiMine from '../../assets/music/mp3/Yu Mai Mine.mp3';
import jadeForest from '../../assets/music/mp3/Jade Forest.mp3';
import Expedition from '../../assets/music/mp3/Expedition.mp3';
import SoulShard from '../../assets/music/mp3/Soul Shard.mp3';
import YanshiYun from '../../assets/music/mp3/Yanshi Yun.mp3';
import Settlement2 from '../../assets/music/mp3/Settlement2.mp3';
import Settlement3 from '../../assets/music/mp3/Settlement3.mp3';
import Settlement4 from '../../assets/music/mp3/Settlement4.mp3';
import Settlement5 from '../../assets/music/mp3/Settlement5.mp3';
import { MusicName } from '../../types/audio';

export const musicMap: Record<MusicName, string[]> = {
  Ascending: [ascending],
  Crafting: [crafting1, crafting2, crafting3, crafting4, crafting5, crafting6, crafting7],
  Crypt: [crypt],
  Forest: [Forest],
  Herb: [herb],
  Lake: [Lake],
  Liangtiao: [liangtiao],
  Mine: [mine],
  Observatory: [obsevatory],
  Reststop: [reststop],
  Sect: [sect],
  Settingoff: [Settingoff],
  Shenhenda: [shenhenda],
  Tomb: [tomb],
  Valley: [valley],
  Combat: [
    combat2,
    combat3,
    combat4,
    combat5,
    combat6,
    combat7,
    combat8,
    combat9,
    combat10,
    combat11,
  ],
  Xidian: [xidian],
  North: [north],
  Wastes: [wastes],
  DualCultivation: [dualCultivation],
  ProgenitorRuGong: [bloodOfFirstAscender],
  ProgenitorDongTiang: [masterOfBlossom],
  ProgenitorYingMeihua: [legacyOfYingMeihua],
  ProgenitorDiaoGian: [empressOfSky],
  ProgenitorTeJinshu: [stormOfSteel],
  ProgenitorLuBuLin: [emperorOfHeavens],
  YuMaiMine: [yuMaiMine],
  JadeForest: [jadeForest],
  Expedition: [Expedition],
  SoulShard: [SoulShard],
  YanshiYun: [YanshiYun],
  Settlement2: [Settlement2],
  Settlement3: [Settlement3],
  Settlement4: [Settlement4],
  Settlement5: [Settlement5],
};

// Tracks used in settlements can continue playing when travelling between
// their screens, while still allowing the different settlements to have a
// shared musical identity.
export const settlementMusic = [
  ...musicMap.Liangtiao,
  ...musicMap.Reststop,
  ...musicMap.Sect,
  ...musicMap.Shenhenda,
  ...musicMap.Xidian,
  ...musicMap.Observatory,
  ...musicMap.Settlement2,
  ...musicMap.Settlement3,
  ...musicMap.Settlement4,
  ...musicMap.Settlement5,
];

// Location shuffle uses only exploration cues. Dedicated screen cues (including
// settlements, mines, tombs, soul shards and expeditions) keep their own music.
export const locationMusic = [
  ...musicMap.Ascending,
  ...musicMap.Crypt,
  ...musicMap.Forest,
  ...musicMap.Herb,
  ...musicMap.Lake,
  ...musicMap.Settingoff,
  ...musicMap.Valley,
  ...musicMap.North,
  ...musicMap.Wastes,
  ...musicMap.YanshiYun,
];
