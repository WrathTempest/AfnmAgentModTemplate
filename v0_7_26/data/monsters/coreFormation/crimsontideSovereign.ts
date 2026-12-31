import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import attackIcon from '../../../assets/monster/techniques/attack1.png';
import attackBigIcon from '../../../assets/monster/techniques/attackBig.png';
import buffIcon from '../../../assets/monster/techniques/buff1.png';
import buff3Icon from '../../../assets/monster/techniques/buff3.png';
import debuffIcon from '../../../assets/monster/techniques/buff5.png';
import blockIcon from '../../../assets/monster/techniques/block1.png';
import {
  bloodCorruption,
  bloodReinforcement,
  lifeforceCorruption,
} from '../../techniques/blood/blood';

import image from '../../../assets/monster/crimsontideSovereign.png';
import defensiveImage from '../../../assets/monster/crimsontideSovereign-defensive.png';
import offensiveImage from '../../../assets/monster/crimsontideSovereign-offensive.png';
import hitImage from '../../../assets/monster/crimsontideSovereign-hit.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { sanguineCrystal } from '../../items/material/sanguineCrystal';
import { thickHide } from '../../items/material/hide';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { acknowledgementOfBlood } from '../../items/trophies/acknowledgementOfBlood';
import { flag } from '../../../util/flag';

const bloodSurge: Technique = {
  name: 'Blood Surge',
  icon: buffIcon,
  type: 'blood',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 2, stat: undefined },
    },
  ],
};

const hemorrhagicStrike: Technique = {
  name: 'Hemorrhagic Strike',
  icon: attackIcon,
  type: 'blood',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1.6, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 1, stat: undefined },
    },
  ],
};

const bloodShield: Technique = {
  name: 'Blood Shield',
  icon: blockIcon,
  type: 'blood',
  effects: [
    {
      kind: 'barrier',
      amount: { value: 0.8, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: { value: 3, stat: undefined },
    },
  ],
};

const bloodletting: Technique = {
  name: 'Bloodletting',
  icon: debuffIcon,
  type: 'blood',
  effects: [
    {
      kind: 'damage',
      amount: { value: 1, stat: 'power' },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Bleeding',
        icon: debuffIcon,
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: { value: 0.05, stat: 'power', scaling: 'stacks' },
          },
        ],
        stacks: 1,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
};

const crimsonEruption: Technique = {
  name: 'Crimson Eruption',
  icon: attackBigIcon,
  type: 'blood',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.33, stat: 'power', scaling: bloodCorruption.name },
    },
    {
      kind: 'consumeSelf',
      buff: bloodCorruption,
      amount: { value: 1, stat: undefined, scaling: bloodCorruption.name },
    },
  ],
};

const lifeforceAbsorption: Technique = {
  name: 'Lifeforce Absorption',
  icon: buff3Icon,
  type: 'blood',
  effects: [
    {
      kind: 'heal',
      amount: { value: 5, stat: 'power' },
    },
    {
      kind: 'barrier',
      amount: { value: 3, stat: 'power' },
    },
    {
      kind: 'buffSelf',
      buff: lifeforceCorruption,
      amount: { value: 1, stat: undefined },
    },
  ],
};

export const crimsontideSovereign: EnemyEntity = {
  name: 'Crimsontide Sovereign',
  image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong+',
  stances: [
    {
      name: 'Blood Accumulation',
      techniques: [bloodSurge, bloodSurge, bloodSurge, bloodletting, bloodShield, bloodShield],
    },
    {
      name: 'Crimson Tide',
      techniques: [
        hemorrhagicStrike,
        hemorrhagicStrike,
        hemorrhagicStrike,
        hemorrhagicStrike,
        crimsonEruption,
        bloodletting,
      ],
    },
    {
      name: 'Lifeforce Drain',
      techniques: [
        bloodSurge,
        lifeforceAbsorption,
        lifeforceAbsorption,
        lifeforceAbsorption,
        crimsonEruption,
        bloodletting,
      ],
    },
  ],
  puppetStances: {
    pillarCreation: [
      {
        name: 'Blood Accumulation',
        techniques: [
          bloodSurge,
          bloodSurge,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodletting,
          bloodShield,
        ],
      },
      {
        name: 'Crimson Tide',
        techniques: [
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          bloodletting,
        ],
      },
      {
        name: 'Lifeforce Drain',
        techniques: [
          bloodSurge,
          lifeforceAbsorption,
          lifeforceAbsorption,
          lifeforceAbsorption,
          crimsonEruption,
          bloodSurge,
          bloodletting,
        ],
      },
    ],
    lifeFlourishing: [
      {
        name: 'Blood Accumulation',
        techniques: [
          bloodSurge,
          bloodSurge,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodletting,
          bloodShield,
          bloodShield,
        ],
      },
      {
        name: 'Crimson Tide',
        techniques: [
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          hemorrhagicStrike,
          bloodletting,
        ],
      },
      {
        name: 'Lifeforce Drain',
        techniques: [
          bloodSurge,
          lifeforceAbsorption,
          lifeforceAbsorption,
          lifeforceAbsorption,
          crimsonEruption,
          bloodSurge,
          lifeforceAbsorption,
          bloodletting,
        ],
      },
    ],
    worldShaping: [
      {
        name: 'Blood Accumulation',
        techniques: [
          bloodSurge,
          bloodSurge,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodletting,
          bloodShield,
          bloodSurge,
          bloodShield,
        ],
      },
      {
        name: 'Crimson Tide',
        techniques: [
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          bloodletting,
        ],
      },
      {
        name: 'Lifeforce Drain',
        techniques: [
          bloodSurge,
          lifeforceAbsorption,
          lifeforceAbsorption,
          lifeforceAbsorption,
          crimsonEruption,
          bloodSurge,
          lifeforceAbsorption,
          crimsonEruption,
          bloodletting,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Blood Accumulation',
        techniques: [
          bloodSurge,
          bloodSurge,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodletting,
          bloodShield,
          bloodSurge,
          bloodletting,
          bloodShield,
        ],
      },
      {
        name: 'Crimson Tide',
        techniques: [
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          bloodletting,
        ],
      },
      {
        name: 'Lifeforce Drain',
        techniques: [
          bloodSurge,
          lifeforceAbsorption,
          lifeforceAbsorption,
          lifeforceAbsorption,
          crimsonEruption,
          bloodSurge,
          lifeforceAbsorption,
          crimsonEruption,
          lifeforceAbsorption,
          bloodletting,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Blood Accumulation',
        techniques: [
          bloodSurge,
          bloodSurge,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodletting,
          bloodShield,
          bloodSurge,
          bloodletting,
          bloodShield,
          bloodShield,
        ],
      },
      {
        name: 'Crimson Tide',
        techniques: [
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          hemorrhagicStrike,
          crimsonEruption,
          hemorrhagicStrike,
          bloodSurge,
          bloodletting,
        ],
      },
      {
        name: 'Lifeforce Drain',
        techniques: [
          bloodSurge,
          lifeforceAbsorption,
          lifeforceAbsorption,
          lifeforceAbsorption,
          crimsonEruption,
          bloodSurge,
          lifeforceAbsorption,
          crimsonEruption,
          lifeforceAbsorption,
          bloodSurge,
          bloodletting,
        ],
      },
    ],
  },
  stanceRotation: [
    { kind: 'single', stance: 'Blood Accumulation' },
    { kind: 'single', stance: 'Crimson Tide' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: 'hp/maxhp < 0.4',
      stance: 'Lifeforce Drain',
    },
  ],
  drops: [
    {
      item: acknowledgementOfBlood,
      condition: `equipped_${flag('Vow of Blood')} == 1`,
      chance: 1,
      amount: 1,
    },
    {
      item: sanguineCrystal,
      chance: 1,
      amount: 1,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: thickHide,
      chance: 1,
      amount: 5,
    },
    {
      item: coreFragment,
      chance: 1,
      amount: 6,
    },
  ],
};
