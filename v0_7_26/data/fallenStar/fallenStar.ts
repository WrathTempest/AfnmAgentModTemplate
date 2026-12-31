import { FallenStar } from '../../types/fallenStar';
import { star5 } from './star5';
import { star6 } from './star6';

export const fallenStars: FallenStar[] = [star5, star6];

export const fallenStarMap: Record<string, FallenStar> = fallenStars.reduce((acc, fallenStar) => {
  acc[fallenStar.name] = fallenStar;
  return acc;
}, {});
