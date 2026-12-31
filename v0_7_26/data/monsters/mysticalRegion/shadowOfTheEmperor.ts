import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types';
import { sigilOfTheRuler } from '../../items/material/fragmentOfTheRuler';
import { crystallineLinRuby } from '../../items/treasure/mysticalRegion';
import { heavenlyBlast } from '../../techniques/celestial/2/heavenlyBlast';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { nightimeFury } from '../../techniques/celestial/3/nightimeFury';
import { moonBlast } from '../../techniques/celestial/5/moonBlast';
import { sunBlast } from '../../techniques/celestial/5/sunBlast';
import { callMeteor } from '../../techniques/celestial/6/callMeteor';
import { moonlight } from '../../techniques/celestial/celestial';
import image from '../../../assets/monster/shadowOfTheEmperor.png';
import defensiveImageAsset from '../../../assets/monster/shadowOfTheEmperor-defensive.png';
import offensiveImageAsset from '../../../assets/monster/shadowOfTheEmperor-offensive.png';
import hitImageAsset from '../../../assets/monster/shadowOfTheEmperor-hit.png';
import { chromaticShardVI } from '../../items/technique/shard';
import { lunarShift } from '../../techniques/celestial/4/lunarShift';
import { stellarAttunement } from '../../techniques/celestial/spirit/stellarAttunement';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { rotationOfTheHeavens } from '../../techniques/celestial/4/rotationOfTheHeavens';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { middayRejuvenation } from '../../techniques/celestial/2/middayRejuvenation';
import { sunrise } from '../../techniques/celestial/1/sunrise';

export const shadowOfTheEmperor: EnemyEntity = {
  name: 'Shadow of the Emperor',
  image: image,
  defensiveImage: { image: defensiveImageAsset },
  offensiveImage: { image: offensiveImageAsset },
  hitImage: { image: hitImageAsset },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'hard',
  battleLength: 'verylong++++',
  spawnRoar: 'GrowlDrone',
  qiDroplets: 9,
  stances: [
    {
      name: 'setup1',
      techniques: [
        guardianStar,
        lunarShift,
        stellarAttunement,
        moonrise,
        callMeteor,
        sunrise,
        moonrise,
        callMeteor,
      ],
    },
    {
      name: 'cycle1',
      techniques: [
        rotationOfTheHeavens,
        nightimeFury,
        middayRejuvenation,
        moonveil,
        heavenlyBlast,
        moonBlast,
        sunBlast,
        callMeteor,
      ],
    },
    {
      name: 'cycle2',
      techniques: [
        rotationOfTheHeavens,
        nightimeFury,
        heavenlyBlast,
        callMeteor,
        callMeteor,
        chillingRadiance,
        middayRejuvenation,
        callMeteor,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'cycle1',
    },
    {
      kind: 'single',
      stance: 'cycle2',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'setup1',
      condition: `1`,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...moonlight, stacks: 9 }],
  },
  drops: [
    {
      item: crystallineLinRuby,
      chance: 1,
      amount: 1,
    },
    {
      item: sigilOfTheRuler,
      chance: 1,
      amount: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};

export const shadowOfTheEmperorVIGlitch: EnemyEntity = {
  ...shadowOfTheEmperor,
  name: 'Shadow of the Emperor (VI)',
  drops: [
    ...shadowOfTheEmperor.drops,
    {
      item: chromaticShardVI,
      chance: 0.3,
      amount: 1,
    },
  ],
};
