// Canonical order used throughout the UI (school filter tabs, affinity
// displays, manual/technique sorting, etc.). The user-specified "proper"
// sequence is Blood, Blossom, Fist, Cloud, Weapon, Celestial, with
// 'none' (Neutral) last as the catch-all for untyped techniques.
export const techniqueElements = [
  'blood',
  'blossom',
  'fist',
  'cloud',
  'weapon',
  'celestial',
  'none',
] as const;

export type TechniqueElement = (typeof techniqueElements)[number];

/** Schools other than Neutral, used by buff type arrays and as the school
 *  values in multi-school techniques. Technique arrays may also include none. */
export type RealTechniqueElement = Exclude<TechniqueElement, 'none'>;

export const elementToName: { [key in TechniqueElement]: string } = {
  weapon: 'Weapon',
  blood: 'Blood',
  fist: 'Fist',
  celestial: 'Celestial',
  cloud: 'Cloud',
  blossom: 'Blossom',
  none: 'Neutral',
};

export const elementToTint: { [key in TechniqueElement]: string } = {
  weapon: '#99d1ff',
  blood: '#ff3636',
  fist: 'gold',
  celestial: 'white',
  cloud: '#45d1d1',
  blossom: '#ff63dd',
  none: 'rgb(73, 73, 73)',
};

export const elementToColour: { [key in TechniqueElement]: string } = {
  weapon: 'radial-gradient(steelblue 50%, black)',
  blood: 'radial-gradient(#e3756d 50%, black)',
  fist: 'radial-gradient(gold 50%, black)',
  celestial: 'radial-gradient(white 30%, black)',
  cloud: 'radial-gradient(teal 50%, black)',
  blossom: 'radial-gradient(#d654b9 50%, black)',
  none: 'radial-gradient(rgb(53, 53, 53) 50%, black 85%)',
};

export const elementToColourRaw: { [key in TechniqueElement]: string } = {
  weapon: 'steelblue',
  blood: '#e3756d',
  fist: 'gold',
  celestial: 'white',
  cloud: 'teal',
  blossom: '#d654b9',
  none: 'rgb(15, 15, 15)',
};
