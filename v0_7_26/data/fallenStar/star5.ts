import { FallenStar } from '../../types/fallenStar';
import { wastelandNodes } from '../locations/coreFormation/northernWastes';
import {
  crossroadsName,
  deepHeianForestName,
  feitengLakeName,
  gaoyuPlateauName,
  heianForestName,
  jingdiRiseName,
  jingdiRoostName,
  lingyuMoorName,
  northernRoadName,
  shanluFoothillsName,
  shouPlainsName,
  sinnersPitName,
  spiritWellName,
  starDrapedPeakName,
  theAscentName,
  valleyOfHungrySoulsName,
} from '../locations/locationNames';
import { celestialDiscordance } from '../monsters/fallenStar/celestialDiscordance';
import { gravitationalAnomaly } from '../monsters/fallenStar/gravitationalAnomaly';
import { prismaticComet } from '../monsters/fallenStar/prismaticComet';
import { starEater } from '../monsters/fallenStar/starEater';
import { stellarFragment } from '../monsters/fallenStar/stellarFragment';
import { voidSiphon } from '../monsters/fallenStar/voidSiphon';

import icon from '../../assets/locations/icon/fallenStar.png';
import { starEssenceFruit } from '../items/fruit/lifespanFruit';
import { pillarRemnants } from '../items/material/pillarRemnants';
import { starshard } from '../items/treasure/starshard';
import { cosmicDroplet } from '../items/material/cosmicDroplet';
import { eonGlass } from '../items/material/eonGlass';
import { pcAbsorbersFallenStar } from '../items/pillarShards/pc/absorbers/fallenStar/pcAbsorbersFallenStar';
import { pcChannellingFallenStar } from '../items/pillarShards/pc/channelling/fallenStar/pcChannellingFallenStar';
import { tr } from '../../util/translation';

export const star5: FallenStar = {
  name: 'Fallen Star',
  displayName: tr('Fallen Star', {}, 'fallenStarName'),
  realm: 'pillarCreation',
  image: icon,
  monsterPool: {
    basic: [stellarFragment],
    elite: [celestialDiscordance, gravitationalAnomaly, prismaticComet, starEater, voidSiphon],
  },
  rewardPool: [
    ...[...pcAbsorbersFallenStar, ...pcChannellingFallenStar].map((e) => ({
      name: e.name,
    })),

    {
      name: starEssenceFruit.name,
    },
    ...pillarRemnants.map((e) => ({
      name: e.name,
    })),
    {
      name: starshard.name,
    },
    {
      name: cosmicDroplet.name,
    },
    {
      name: eonGlass.name,
    },
  ],
  raidIntervalDays: 8,
  spawnCooldown: {
    min: 30,
    max: 60,
  },
  spawnLocations: [
    crossroadsName,
    deepHeianForestName,
    heianForestName,
    lingyuMoorName,
    shouPlainsName,
    spiritWellName,
    feitengLakeName,
    gaoyuPlateauName,
    starDrapedPeakName,
    theAscentName,
    jingdiRiseName,
    jingdiRoostName,
    northernRoadName,
    shanluFoothillsName,
    valleyOfHungrySoulsName,
    sinnersPitName,
    ...wastelandNodes.map((node) => node.name),
  ],
};
