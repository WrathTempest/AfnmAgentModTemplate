import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/nuyaoSpellsinger.png';
import supportImage from '../../../assets/monster/nuyaoSpellsinger-support.png';
import aggressiveImage from '../../../assets/monster/nuyaoSpellsinger-aggressive.png';
import hitImage from '../../../assets/monster/nuyaoSpellsinger-hit.png';
import { Technique } from '../../../types/technique';

import lethargy from '../../../assets/monster/techniques/buff5.png';
import recklessness from '../../../assets/monster/techniques/buff3.png';
import harm from '../../../assets/monster/techniques/buff8.png';
import resonance from '../../../assets/monster/techniques/buff7.png';
import screechImg from '../../../assets/monster/techniques/attack8.png';
import { nuyaoHeart } from '../../items/treasure/nuyaoHeart';
import { hardBone } from '../../items/material/bone';
import { thickHide } from '../../items/material/hide';
import { spiritCoreMap } from '../../items/material/spiritCore';

const songOfLethargy: Technique = {
  name: 'Song of Lethargy',
  icon: lethargy,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Lethargy',
        icon: lethargy,
        canStack: false,
        stats: {
          weakness: {
            value: 25,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Song of Lethargy',
        icon: lethargy,
        canStack: false,
        flag: 'Song',
        stats: undefined,
        effectHint: "Empowers the Spellsinger's Deadly Resonance.",
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const songOfRecklessness: Technique = {
  name: 'Song of Recklessness',
  icon: recklessness,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Recklessness',
        icon: recklessness,
        canStack: false,
        stats: {
          vulnerability: {
            value: 25,
            stat: undefined,
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Song of Recklessness',
        icon: recklessness,
        canStack: false,
        flag: 'Song',
        stats: undefined,
        effectHint: "Empowers the Spellsinger's Deadly Resonance.",
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const songOfHarm: Technique = {
  name: 'Song of Harm',
  icon: harm,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Harm',
        icon: harm,
        canStack: false,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.5,
              stat: 'power',
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Song of Harm',
        icon: harm,
        canStack: false,
        flag: 'Song',
        stats: undefined,
        effectHint: "Empowers the Spellsinger's Deadly Resonance.",
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const deadlyResonance: Technique = {
  name: 'Deadly Resonance',
  icon: resonance,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'Song',
      },
    },
  ],
};

const screech: Technique = {
  name: 'Ear-piercing Screech',
  icon: screechImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
  ],
};

export const nuyaoSpellsinger: EnemyEntity = {
  name: 'Nuyao Spellsinger',
  image: image,
  supportImage: { image: supportImage },
  aggressiveImage: { image: aggressiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlHigh',
  stances: [
    {
      name: 'lethargy',
      techniques: [songOfLethargy, screech, screech, screech, deadlyResonance],
    },
    {
      name: 'recklessness',
      techniques: [songOfRecklessness, screech, screech, screech, deadlyResonance],
    },
    {
      name: 'harm',
      techniques: [songOfHarm, screech, screech, screech, deadlyResonance],
    },
    {
      name: 'attack',
      techniques: [deadlyResonance, screech, screech, screech, deadlyResonance],
    },
  ],
  puppetStances: {
    coreFormation: [
      {
        name: 'lethargy',
        techniques: [songOfLethargy, screech, screech, screech, screech, deadlyResonance],
      },
      {
        name: 'recklessness',
        techniques: [songOfRecklessness, screech, screech, screech, screech, deadlyResonance],
      },
      {
        name: 'harm',
        techniques: [songOfHarm, screech, screech, screech, screech, deadlyResonance],
      },
      {
        name: 'attack',
        techniques: [deadlyResonance, screech, screech, screech, screech, deadlyResonance],
      },
    ],
    pillarCreation: [
      {
        name: 'lethargy',
        techniques: [
          songOfLethargy,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'recklessness',
        techniques: [
          songOfRecklessness,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'harm',
        techniques: [
          songOfHarm,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'attack',
        techniques: [
          deadlyResonance,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'lethargy',
        techniques: [
          songOfLethargy,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'recklessness',
        techniques: [
          songOfRecklessness,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'harm',
        techniques: [
          songOfHarm,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'attack',
        techniques: [
          deadlyResonance,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'lethargy',
        techniques: [
          songOfLethargy,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'recklessness',
        techniques: [
          songOfRecklessness,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'harm',
        techniques: [
          songOfHarm,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'attack',
        techniques: [
          deadlyResonance,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'lethargy',
        techniques: [
          songOfLethargy,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'recklessness',
        techniques: [
          songOfRecklessness,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'harm',
        techniques: [
          songOfHarm,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
      {
        name: 'attack',
        techniques: [
          deadlyResonance,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          deadlyResonance,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'lethargy',
        techniques: [
          songOfLethargy,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'recklessness',
        techniques: [
          songOfRecklessness,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'harm',
        techniques: [
          songOfHarm,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
      {
        name: 'attack',
        techniques: [
          deadlyResonance,
          screech,
          screech,
          screech,
          screech,
          deadlyResonance,
          screech,
          screech,
          deadlyResonance,
          screech,
          deadlyResonance,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'lethargy',
    },
    {
      kind: 'single',
      condition: '1',
      stance: 'recklessness',
    },
    {
      kind: 'single',
      condition: '1',
      stance: 'harm',
    },
  ],
  drops: [
    {
      item: nuyaoHeart,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.qiCondensation,
      chance: 1,
      amount: 1,
    },
    {
      item: hardBone,
      chance: 1,
      amount: 1,
    },
    {
      item: thickHide,
      chance: 1,
      amount: 1,
    },
  ],
};
