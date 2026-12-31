import * as callings from '../life/worldAspects/scenes/shared/callings';
import type { WorldScene, WorldCalling } from '../../types/worldScene';

export const commonCallings = [
  callings.sword,
  callings.healer,
  callings.warden,
  callings.smith,
  callings.seeker,
  callings.outlaw,
  callings.scribe,
  callings.sword,
  callings.healer,
];

const surnames =
  'An Bai Cai Chen Cui Du Fang Gao Gu Han He Hu Jiang Jin Li Lin Liu Luo Ma Mo Ning Qin Ren Shen Song Su Tang Wei Wen Wu Xiao Xu Yan Ye Yu Zhang Zhao Zhou'.split(
    ' ',
  );
const first =
  'Bo Chang Chao Cheng Fei Hai Han Heng Hui Jia Jian Jing Jun Lan Lei Lin Ling Ming Qing Rong Shan Shu Tian Wen Xiao Xin Xiu Xue Yan Yi Yun Zhi'.split(
    ' ',
  );
const last =
  'an bai cheng feng guang hai hua hui lan lei li lin ling ming ning qiu ran shan sheng shi tao ting wen xi xia xin xuan yan yi yuan yue yun'.split(
    ' ',
  );

export function nameFor(id: number) {
  // A permutation gives distinct names across a world without a registry.
  const rank = (id * 7919 + 241) % (surnames.length * first.length * last.length);
  const given = Math.floor(rank / surnames.length);
  return (
    surnames[rank % surnames.length] +
    ' ' +
    first[given % first.length] +
    last[Math.floor(given / first.length)]
  );
}

export const paths: Record<WorldCalling['id'], WorldScene['id'][][]> = {
  [callings.sword.id]: [
    ['art-stone-splitting-palm', 'split-ruby-ore', 'forge-sword', 'art-returning-sword', 'trial'],
    ['windblown-pages', 'restore-manual', 'art-returning-sword', 'trial'],
    ['art-fan-gust', 'art-frost-needles', 'trial'],
  ],
  [callings.smith.id]: [
    ['survey-lens', 'split-ruby-ore', 'forge-sword', 'gift'],
    ['art-stone-splitting-palm', 'split-ruby-ore', 'forge-sword', 'art-returning-sword', 'trial'],
    ['split-ruby-ore', 'engrave-jade-seal', 'raise-ward'],
    ['survey-lens', 'engrave-jade-seal', 'hide-cache'],
  ],
  [callings.healer.id]: [
    ['water-blossom', 'condense-frost', 'refine-elixir', 'patient'],
    ['gather', 'brew-pill', 'patient'],
    ['bind-spirit', 'gather', 'refine-elixir', 'dispel-curse'],
    ['gather', 'brew-pill', 'take-remedy', 'meditate', 'breakthrough'],
  ],
  [callings.scribe.id]: [
    ['survey-lens', 'inscribe-tally', 'engrave-jade-seal', 'raise-ward'],
    ['windblown-pages', 'wind-formation-knot', 'portable-formation', 'raise-ward'],
    ['art-storm-vane', 'cleanse-pearl', 'art-pearl-levitation', 'breakthrough'],
    ['read-stars', 'bind-spirit', 'portable-formation', 'dispel-curse'],
  ],
  [callings.warden.id]: [
    ['route-compass', 'temper-bow', 'art-sky-shot', 'hunt'],
    ['survey-lens', 'catch-restless-egg', 'portable-formation', 'raise-ward'],
    ['art-frost-needles', 'hunt'],
  ],
  [callings.seeker.id]: [
    ['incense-offering', 'art-bell-echo', 'meditate', 'breakthrough'],
    ['cleanse-pearl', 'art-pearl-levitation', 'breakthrough'],
    ['read-stars', 'restore-manual', 'meditate', 'breakthrough'],
    ['floating-lantern', 'art-fan-gust', 'meditate', 'breakthrough'],
  ],
  [callings.outlaw.id]: [
    ['survey-lens', 'raid'],
    ['read-stars', 'bind-spirit', 'dispel-curse', 'hide-cache'],
    ['art-returning-sword', 'raid'],
    ['roadside-drink', 'art-frost-needles', 'raid'],
  ],
  [callings.courier.id]: [
    ['route-compass', 'send-letter', 'roadside-drink'],
    ['condense-frost', 'wind-formation-knot', 'floating-lantern'],
    ['catch-restless-egg', 'route-compass', 'roadside-drink'],
  ],
};

export const patrols: WorldScene['id'][][] = [
  ['survey-lens', 'temper-bow', 'art-sky-shot', 'hunt'],
  ['route-compass', 'portable-formation', 'raise-ward', 'hunt'],
  ['art-returning-sword', 'hunt', 'roadside-drink'],
  ['art-storm-vane', 'art-frost-needles', 'hunt'],
];
