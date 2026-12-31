import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yichanJudge.png';
import aggressiveImage from '../../../assets/monster/yichanJudge-aggressive.png';
import hitImage from '../../../assets/monster/yichanJudge-hit.png';

import { Technique } from '../../../types/technique';

import complianceIcon from '../../../assets/monster/techniques/buff10.png';
import gavelIcon from '../../../assets/monster/techniques/attack6.png';
import assessIcon from '../../../assets/monster/techniques/buffBig.png';
import reviewIcon from '../../../assets/monster/techniques/block3.png';
import finaleIcon from '../../../assets/monster/techniques/attackBig3.png';
import {
  fragmentOfTheCourt,
  shardOfTheCourt,
  sigilOfTheCourt,
  vestigeOfTheCourt,
} from '../../items/material/fragmentOfTheCourt';
import {
  crystallineYichanSceptre,
  shimmeringYichanSceptre,
  unblemishedYichanSceptre,
  yichanSceptre,
} from '../../items/treasure/mysticalRegion';
import { chromaticShardIV, chromaticShardV, chromaticShardVI } from '../../items/technique/shard';

const compelCompliance: Technique = {
  name: 'Compel Compliance',
  icon: complianceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Compelled',
        icon: complianceIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const gavelStrike: Technique = {
  name: 'Gavel Strike',
  icon: gavelIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

const assessCase: Technique = {
  name: 'Assess Case',
  icon: assessIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Deliberation',
        icon: assessIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.15,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const reviewEvidence: Technique = {
  name: 'Review Evidence',
  icon: reviewIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

const finalVerdict: Technique = {
  name: 'Final Verdict',
  icon: finaleIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        scaling: 'Deliberation',
      },
    },
  ],
};

export const yichanJudgeIII: EnemyEntity = {
  name: 'Yichan Judge (III)',
  image: image,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [compelCompliance, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'assess',
      techniques: [assessCase, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'finale',
      techniques: [reviewEvidence, reviewEvidence, reviewEvidence, reviewEvidence, finalVerdict],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: yichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanJudgeIIIGlitch: EnemyEntity = {
  name: 'Yichan Ju&£e (III)',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [compelCompliance, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'assess',
      techniques: [assessCase, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'finale',
      techniques: [reviewEvidence, reviewEvidence, reviewEvidence, reviewEvidence, finalVerdict],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: yichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanJudgeIV: EnemyEntity = {
  name: 'Yichan Judge (IV)',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [
        compelCompliance,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'assess',
      techniques: [assessCase, gavelStrike, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'finale',
      techniques: [
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        finalVerdict,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: unblemishedYichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanJudgeIVGlitch: EnemyEntity = {
  name: 'Yichan Jud&£e (IV)',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [
        compelCompliance,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'assess',
      techniques: [assessCase, gavelStrike, gavelStrike, gavelStrike, gavelStrike, gavelStrike],
    },
    {
      name: 'finale',
      techniques: [
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        finalVerdict,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: unblemishedYichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanJudgeV: EnemyEntity = {
  name: 'Yichan Judge (V)',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [
        compelCompliance,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        compelCompliance,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'assess',
      techniques: [
        assessCase,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'finale',
      techniques: [
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        finalVerdict,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: shimmeringYichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanJudgeVGlitch: EnemyEntity = {
  ...yichanJudgeV,
  name: 'Yichan Jud&£e (V)',
  drops: [
    ...yichanJudgeV.drops,
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanJudgeVI: EnemyEntity = {
  name: 'Yichan Judge (VI)',
  image: image,
  imageScale: 1,
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'compliance',
      techniques: [
        compelCompliance,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        compelCompliance,
        gavelStrike,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'assess',
      techniques: [
        assessCase,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
        gavelStrike,
      ],
    },
    {
      name: 'finale',
      techniques: [
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        reviewEvidence,
        finalVerdict,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'compliance',
    },
    {
      kind: 'single',
      stance: 'assess',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.3',
      stance: 'finale',
    },
  ],
  drops: [
    {
      item: crystallineYichanSceptre,
      chance: 1,
      amount: 1,
    },
    {
      item: sigilOfTheCourt,
      chance: 1,
      amount: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};

export const yichanJudgeVIGlitch: EnemyEntity = {
  ...yichanJudgeVI,
  name: 'Yichan Jud&£e (VI)',
  drops: [
    ...yichanJudgeVI.drops,
    {
      item: chromaticShardVI,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanJudge = [
  yichanJudgeIII,
  yichanJudgeIV,
  yichanJudgeV,
  yichanJudgeVGlitch,
  yichanJudgeVI,
  yichanJudgeVIGlitch,
];
