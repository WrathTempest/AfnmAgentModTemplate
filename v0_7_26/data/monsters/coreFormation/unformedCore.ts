import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/unformedCore.png';
import defensiveImage from '../../../assets/monster/unformedCore-defensive.png';
import hitImage from '../../../assets/monster/unformedCore-hit.png';
import offensiveImage from '../../../assets/monster/unformedCore-offensive.png';

import essenceLeechIcon from '../../../assets/monster/techniques/attack8.png';
import essenceBlastIcon from '../../../assets/monster/techniques/attack9.png';
import coreImpalerIcon from '../../../assets/monster/techniques/attackBig.png';
import coreNovaIcon from '../../../assets/monster/techniques/attackBig3.png';

const essenceLeech: Technique = {
  name: 'Essence Leech',
  icon: essenceLeechIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.25,
        stat: 'power',
      },
    },
  ],
};

const essenceBlast: Technique = {
  name: 'Essence Blast',
  icon: essenceBlastIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const coreImpaler: Technique = {
  name: 'Core Impaler',
  icon: coreImpalerIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

const coreNova: Technique = {
  name: 'Core Nova',
  icon: coreNovaIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
  ],
};

export const unformedCore: EnemyEntity = {
  name: 'Unformed Core',
  image: image,
  defensiveImage: { image: defensiveImage },
  hitImage: { image: hitImage },
  offensiveImage: { image: offensiveImage },
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong+',
  hideFromCompendium: true,
  shardMult: 0,
  stances: [
    {
      name: 'escalation1',
      techniques: [
        essenceLeech,
        essenceLeech,
        essenceBlast,
        essenceBlast,
        coreImpaler,
        coreImpaler,
      ],
    },
    {
      name: 'escalation2',
      techniques: [essenceBlast, essenceBlast, coreImpaler, coreImpaler, coreNova, coreNova],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'escalation1',
    },
    {
      kind: 'single',
      stance: 'escalation1',
    },
    {
      kind: 'single',
      stance: 'escalation2',
    },
    {
      kind: 'single',
      stance: 'escalation2',
    },
  ],
  rotationOverrides: [],
  drops: [],
};
