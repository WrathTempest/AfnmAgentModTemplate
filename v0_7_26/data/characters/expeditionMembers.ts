import { genericMan } from './generic/genericMan';
import { genericMan2 } from './generic/genericMan2';
import { genericWoman } from './generic/genericWoman';
import { genericMan3 } from './generic/genericMan3';
import { genericWoman2 } from './generic/genericWoman2';
import { genericWoman3 } from './generic/genericWoman3';
import { genericMan4 } from './generic/genericMan4';
import { genericWoman4 } from './generic/genericWoman4';
import { genericMan5 } from './generic/genericMan5';
import { genericWoman5 } from './generic/genericWoman5';
import { genericMan6 } from './generic/genericMan6';
import { genericWoman6 } from './generic/genericWoman6';
import { genericMan7 } from './generic/genericMan7';
import { Character, CharacterGender } from '../../types';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, average height, lean build, narrow jaw, short black hair, messy hair, plain cotton clothes, medium gray knee-length robe, off-white inner collar, cross-collar, narrow cloth sash, loose sleeves, straight gray trousers, cloth shoes, contrapposto, holding closed folding fan at side, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, tall, slender build, long face, prominent nose, long black hair, low ponytail, middle part, plain travelling clothes, light gray ankle-length open robe, medium gray inner tunic, narrow sleeves, tied cloth sash, loose gray trousers, cloth shoes, one hand tucked into sash, other arm relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, average height, slim build, round face, black hair, chin-length bob, blunt bangs, plain cotton dress, medium gray ankle-length skirt, off-white cross-collar, narrow cloth sash, loose sleeves, light gray underskirt, cloth shoes, feet together, hands loosely clasped at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, short adult, stocky build, round face, short mustache, shoulder-length wavy gray hair, cloth headband, plain light gray hip-length tunic, short medium gray shoulder shawl, cotton fabric, broad cloth sash, baggy gray trousers, cloth shoes, relaxed stance, one palm raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, mature woman, tall, full figure, long face, silver hair, high braided bun, silver hairpin, medium gray floor-length gown, light gray open outer robe, broad sculpted shoulder panels, wide hanging sleeves, embroidered waistband, straight layered skirt, upright formal posture, hands clasped at chest, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, tall, slender build, angular face, black hair, very high hair bun, long sidelocks, small hair ornament, medium gray halter top, bare midriff, light gray open outer robe, long hanging sleeves, delicate waist chain, long narrow split skirt, pale slippers, weight on one leg, one hand lightly raised, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, tall, muscular male, broad shoulders, square jaw, shaved sides, black hair, braided ponytail, fitted medium gray martial jacket, single shoulder guard, off-white cross-collar, cloth forearm wraps, leather belt, straight gray trousers, calf wraps, cloth boots, feet apart, clenched hands at sides, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, short adult, sturdy build, round cheeks, black hair, high ponytail, cloth hair tie, plain medium gray hip-length jacket, loose sleeves, cloth frog closures, light gray inner collar, tied waist sash, knee-length split overskirt, cropped gray trousers, cloth slippers, hand on hip, open folding fan held low, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, adult man, broad build, thick neck, angular jaw, black hair, high topknot, short sidelocks, symmetrical shoulder armor, sleeveless medium gray knee-length coat, off-white edging, light gray inner robe, bracers, oval belt buckle, divided tabard, tall gray boots, upright stance, one hand resting on belt, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, average height, full figure, rounded jaw, black hair, twin side buns, small ornate hairpiece, medium gray shoulder cape, off-white trim, fitted bodice, light gray chest panel, broad layered skirt, embroidered skirt hem, wide sleeves, rectangular handbag held at side, other hand resting at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, young man, short adult, slim build, pointed chin, short spiky black hair, plain light gray waist-length jacket, rolled sleeves, medium gray undershirt, narrow cloth sash, loose gray trousers, ankle wraps, cloth shoes, weight on one leg, hands behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, middle-aged woman, tall, lean build, narrow face, black hair with gray streaks, low hair bun, wooden hairpin, plain medium gray wrap dress, off-white cross-collar, cotton fabric, narrow cloth sash, fitted sleeves, straight ankle-length skirt, cloth shoes, body turned slightly sideways, arms relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, middle-aged man, average height, heavyset build, round jaw, thin mustache, black hair, wide-brimmed medium gray official hat, round hat emblem, straight-cut medium gray ankle-length robe, broad sleeves, light gray sleeve lining, simple belt medallion, gray boots, hands folded inside sleeves at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

const characterData: Character[] = [
  {
    ...genericMan,
    displayName: 'Li Qing',
  },
  {
    ...genericWoman2,
    displayName: 'Zhao Feng',
  },
  {
    ...genericMan2,
    displayName: 'Sun Yi',
  },
  {
    ...genericWoman5,
    displayName: 'Xu Jian',
  },
  {
    ...genericWoman3,
    displayName: 'Huang Tao',
  },
  {
    ...genericWoman,
    displayName: 'Guo Liang',
  },
  {
    ...genericMan3,
    displayName: 'He Ping',
  },
  {
    ...genericMan5,
    displayName: 'Liu Kai',
  },
  {
    ...genericMan7,
    displayName: 'Yang Bo',
  },
  {
    ...genericWoman6,
    displayName: 'Zhang Qiang',
  },
  {
    ...genericMan,
    displayName: 'Wang Zhi',
  },
  {
    ...genericMan6,
    displayName: 'Chen Shan',
  },

  {
    ...genericWoman4,
    displayName: 'Feng Yu',
  },
  {
    ...genericWoman,
    displayName: 'Mo Ran',
  },
  {
    ...genericMan5,
    displayName: 'Qiao Lin',
  },
  {
    ...genericMan4,
    displayName: 'Tang Bo',
  },
  {
    ...genericWoman2,
    displayName: 'Yan Jie',
  },
  {
    ...genericWoman3,
    displayName: 'Song Hua',
  },
  {
    ...genericWoman5,
    displayName: 'Xue Feng',
  },
  {
    ...genericMan2,
    displayName: 'Bai Lan',
  },
  {
    ...genericWoman2,
    displayName: 'Jin Hao',
  },
  {
    ...genericWoman6,
    displayName: 'Cui Rong',
  },
  {
    ...genericMan3,
    displayName: 'Lan Yi',
  },
  {
    ...genericMan,
    displayName: 'Deng Wei',
  },

  {
    ...genericMan4,
    displayName: 'Ruan Shu',
  },
  {
    ...genericWoman5,
    displayName: 'Pei Ming',
  },
  {
    ...genericWoman,
    displayName: 'Yue Xin',
  },
  {
    ...genericMan3,
    displayName: 'An Lian',
  },
  {
    ...genericMan5,
    displayName: 'He Xuan',
  },
  {
    ...genericMan7,
    displayName: 'Wu Lan',
  },
  {
    ...genericMan2,
    displayName: 'Zhen Qi',
  },
  {
    ...genericWoman4,
    displayName: 'Liao Jun',
  },
  {
    ...genericMan3,
    displayName: 'Miao Ying',
  },
  {
    ...genericWoman5,
    displayName: 'Shao Feng',
  },
  {
    ...genericWoman6,
    displayName: 'Kong Tao',
  },
  {
    ...genericWoman3,
    displayName: 'Tian Yu',
  },
];

const femaleImages = new Set([
  genericWoman.image,
  genericWoman2.image,
  genericWoman3.image,
  genericWoman4.image,
  genericWoman5.image,
  genericWoman6.image,
]);

const getCharacterGender = (image: string): CharacterGender =>
  femaleImages.has(image) ? 'female' : 'male';

export const expeditionPCMembers: Character[] = characterData.map(
  (charData, index): Character => ({
    ...charData,
    name: `Expedition Member ${index + 1}`,
    displayName: charData.displayName,
    gender: getCharacterGender(charData.image),
    allegiance: '',
    bio: '',
    condition: '0',
    definitions: [
      {
        kind: 'neutral',
        realm: 'pillarCreation',
        realmProgress: 'Late',
        condition: '1',
        stats: [],
        locations: [],
        encounters: [],
      },
    ],
  }),
);

export const expeditionMembers = [...expeditionPCMembers];
