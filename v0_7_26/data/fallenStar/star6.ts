import { FallenStar } from '../../types/fallenStar';
import { wastelandNodes } from '../locations/coreFormation/northernWastes';

import { lfCelestialDiscordance } from '../monsters/fallenStar/lfCelestialDiscordance';
import { lfGravitationalAnomaly } from '../monsters/fallenStar/lfGravitationalAnomaly';
import { lfPrismaticComet } from '../monsters/fallenStar/lfPrismaticComet';
import { lfStarEater } from '../monsters/fallenStar/lfStarEater';
import { lfStellarFragment } from '../monsters/fallenStar/lfStellarFragment';
import { lfVoidSiphon } from '../monsters/fallenStar/lfVoidSiphon';

import icon from '../../assets/locations/icon/TwistedFallenStar.png';
import { starsplinter } from '../items/treasure/starshard';
import { lfFallenStarAbsorbers } from '../items/pillarShards/lf/absorbers/fallenStar/fallenStar';
import { lfFallenStarChannelling } from '../items/pillarShards/lf/channelling/fallenStar/fallenStar';
import { luYuShanLocations } from '../locations/pillarCreation/luYuShanLocations/luYuShanLocations';
import { plainsOfZaoshu } from '../locations/jadeForest/pc/plainsOfZaoshu';
import { jadeForestLocations } from '../locations/jadeForest/jadeForest';
import { twistedMatter } from '../items/material/twistedMatter';
import { firmamentLull } from '../items/tokens/firmamentLull';
import { lfFallenStarSources } from '../items/pillarShards/lf/sources/fallenStar/fallenStar';

export const star6: FallenStar = {
  name: 'Twisted Fallen Star',
  realm: 'lifeFlourishing',
  image: icon,
  monsterPool: {
    basic: [lfStellarFragment],
    elite: [
      lfCelestialDiscordance,
      lfGravitationalAnomaly,
      lfPrismaticComet,
      lfStarEater,
      lfVoidSiphon,
    ],
  },
  rewardPool: [
    ...[...lfFallenStarAbsorbers, ...lfFallenStarChannelling, ...lfFallenStarSources].map((e) => ({
      name: e.name,
    })),
    {
      name: starsplinter.name,
    },
    {
      name: twistedMatter.name,
    },
    {
      name: firmamentLull.name,
    },
  ],
  raidIntervalDays: 27,
  spawnCooldown: {
    min: 120,
    max: 300,
  },
  spawnLocations: [
    ...luYuShanLocations
      .filter((e) => e.realm === 'lifeFlourishing' && e.enemies?.length)
      .map((e) => e.name),
    ...wastelandNodes
      .filter((e) => e.realmProgress === 'Late' && e.enemies?.length)
      .map((node) => node.name),
    ...jadeForestLocations.filter((e) => e.enemies?.length).map((e) => e.name),
    plainsOfZaoshu.name,
  ],
};
