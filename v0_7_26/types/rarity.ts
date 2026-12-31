export const rarities = [
  'mundane',
  'qitouched',
  'empowered',
  'resplendent',
  'incandescent',
  'transcendent',
] as const;
// green, blue, purple, red, white, cyan

export type Rarity = (typeof rarities)[number];

export const rarityToColour: { [key in Rarity]: string } = {
  mundane: '#5c945d',
  qitouched: '#3899d1',
  empowered: '#c452e3',
  resplendent: '#fc3040',
  incandescent: '#fff8b0',
  transcendent: '#bbfcf2',
};

export const rarityToName: { [key in Rarity]: string } = {
  mundane: 'Mundane (I)',
  qitouched: 'Qi Touched (II)',
  empowered: 'Empowered (III)',
  resplendent: 'Resplendent (IV)',
  incandescent: 'Incandescent (V)',
  transcendent: 'Transcendent (VI)',
};

export const rarityToNameOnly: { [key in Rarity]: string } = {
  mundane: 'Mundane',
  qitouched: 'Qi Touched',
  empowered: 'Empowered',
  resplendent: 'Resplendent',
  incandescent: 'Incandescent',
  transcendent: 'Transcendent',
};

export const rarityToTier: { [key in Rarity]: string } = {
  mundane: 'I',
  qitouched: 'II',
  empowered: 'III',
  resplendent: 'IV',
  incandescent: 'V',
  transcendent: 'VI',
};

export const rarityCostScaling: { [key in Rarity]: number } = {
  mundane: 1,
  qitouched: 1.2,
  empowered: 1.6,
  resplendent: 2.0,
  incandescent: 2.5,
  transcendent: 4,
};
