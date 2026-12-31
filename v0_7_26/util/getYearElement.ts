import { TechniqueElement } from '../types';

export const getYearElement = (year: number): TechniqueElement => {
  const baseYear = 1066;
  const yearMap: Record<number, TechniqueElement> = {
    0: 'blood',
    1: 'blossom',
    2: 'fist',
    3: 'cloud',
    4: 'weapon',
    5: 'celestial',
  };

  const currentYear = (((year - baseYear) % 6) + 6) % 6;

  return yearMap[currentYear];
};

const yearElementColors: Record<TechniqueElement, string> = {
  blood: '#d9827b',
  blossom: '#d18dbf',
  fist: '#d7c580',
  cloud: '#82c3c2',
  weapon: '#a5c9df',
  celestial: '#ded9ca',
  none: '#ded9ca',
};

const lightModeYearElementColors: Record<TechniqueElement, string> = {
  ...yearElementColors,
  celestial: '#80621e',
};

// Bright fills stay legible inside the date display's black text outline.
const brightYearElementColors: Record<TechniqueElement, string> = {
  blood: '#ff9e99',
  blossom: '#ffa3e5',
  fist: '#ffe680',
  cloud: '#91eeeb',
  weapon: '#b1deff',
  celestial: '#ffffff',
  none: '#ffffff',
};

export const getYearElementColor = (
  year: number,
  variant: 'default' | 'bright' = 'default',
  mode: 'light' | 'dark' = 'dark',
): string =>
  (variant === 'bright'
    ? brightYearElementColors
    : mode === 'light'
      ? lightModeYearElementColors
      : yearElementColors)[getYearElement(year)];
