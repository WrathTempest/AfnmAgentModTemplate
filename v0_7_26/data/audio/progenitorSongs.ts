import { musicMap } from './music';
import ruGongCaptions from '../../assets/music/mp3/Blood of the First Ascender.en.vtt?no-inline';
import dongTiangCaptions from '../../assets/music/mp3/Master of Blossom.en.vtt?no-inline';
import luBuLinCaptions from '../../assets/music/mp3/Emperor of the Heavens.en.vtt?no-inline';
import teJinshuCaptions from '../../assets/music/mp3/Storm of Steel.en.vtt?no-inline';
import diaoGianCaptions from '../../assets/music/mp3/Empress of the Sky.en.vtt?no-inline';
import yingMeihuaCaptions from '../../assets/music/mp3/Legacy of Ying Meihua.en.vtt?no-inline';

export const progenitorSongs = new Map<string, string>([
  [musicMap.ProgenitorRuGong[0], ruGongCaptions],
  [musicMap.ProgenitorDongTiang[0], dongTiangCaptions],
  [musicMap.ProgenitorLuBuLin[0], luBuLinCaptions],
  [musicMap.ProgenitorTeJinshu[0], teJinshuCaptions],
  [musicMap.ProgenitorDiaoGian[0], diaoGianCaptions],
  [musicMap.ProgenitorYingMeihua[0], yingMeihuaCaptions],
]);
