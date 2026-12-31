import { WorldAspect } from '../../../types/worldAspect';
import { tempering } from './tempering';
import { stitchwork } from './stitchwork';
import { emberdrift } from './emberdrift';
import { everblack } from './everblack';
import { halfmade } from './halfmade';
import { spectralAir } from './spectralAir';
import { sunderedSky } from './sunderedSky';

export const minorAspects: WorldAspect[] = [
  tempering,
  stitchwork,
  emberdrift,
  everblack,
  halfmade,
  spectralAir,
  sunderedSky,
];

export const minorAspectMap: Record<string, WorldAspect> = minorAspects.reduce(
  (map, aspect) => {
    map[aspect.id] = aspect;
    return map;
  },
  {} as Record<string, WorldAspect>,
);
