import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';

import image from '../../../assets/monster/qiciNierou.png';
import offensiveImage from '../../../assets/monster/qiciNierou-offensive.png';
import hitImage from '../../../assets/monster/qiciNierou-hit.png';

// Icons
import spikeIcon from '../../../assets/monster/techniques/qiciSpike.png';
import artilleryIcon from '../../../assets/monster/techniques/attackBig2.png';
import massIcon from '../../../assets/monster/techniques/buff6.png';
import barrageIcon from '../../../assets/monster/techniques/attack7.png';
import reloadIcon from '../../../assets/monster/techniques/buff9.png';
import { marbledScale } from '../../items/material/scale';
import { marbledHide } from '../../items/material/hide';
import { marbledClaw } from '../../items/material/claw';
import { pillarFragment } from '../../items/treasure/pillarFragment';

const barbredGrowths: Buff = {
  name: 'Barbed Growths',
  icon: spikeIcon,
  canStack: true,
  stats: {},
  tooltip: `Each time you take damage, deal {damage.amount} damage per stack to the attacker.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damage',
          amount: {
            value: 0.2,
            stat: 'power',
            scaling: 'Barbed Growths',
          },
        },
      ],
    },
  ],
  stacks: 1,
  combatImage: {
    position: 'scatter',
    image: spikeIcon,
  },
};

const qiSaturation: Buff = {
  name: 'Qi Saturation',
  icon: massIcon,
  canStack: false,
  stats: {
    power: {
      value: 0.4,
      stat: 'power',
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const growBarbs: Technique = {
  name: 'Grow Barbs',
  icon: reloadIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: barbredGrowths,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const thornLash: Technique = {
  name: 'Thorn Lash',
  icon: spikeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.4,
        stat: 'power',
      },
    },
  ],
};

const feedOnQi: Technique = {
  name: 'Feed on Qi',
  icon: massIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiSaturation,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 1.8,
        stat: 'power',
      },
    },
  ],
};

const barbStorm: Technique = {
  name: 'Barb Storm',
  icon: barrageIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.8,
        stat: 'power',
      },
      hits: {
        value: 1,
        stat: undefined,
        scaling: barbredGrowths.name,
        max: {
          value: 5,
          stat: undefined,
        },
      },
    },
    {
      kind: 'consumeSelf',
      buff: barbredGrowths,
      amount: {
        value: 1,
        stat: undefined,
        scaling: barbredGrowths.name,
        max: {
          value: 5,
          stat: undefined,
        },
      },
    },
  ],
};

const piercingThrust: Technique = {
  name: 'Piercing Thrust',
  icon: artilleryIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
        scaling: barbredGrowths.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: barbredGrowths,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
};

export const qiciNierou: EnemyEntity = {
  name: 'Qici Nierou',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'long',
  spawnRoar: 'GrowlSnuffle',
  stances: [
    {
      name: 'Growth Phase',
      techniques: [growBarbs, thornLash, growBarbs, thornLash, feedOnQi, growBarbs, thornLash],
    },
    {
      name: 'Assault Phase',
      techniques: [barbStorm, growBarbs, thornLash, piercingThrust, growBarbs, feedOnQi, thornLash],
    },
    {
      name: 'Frenzy Phase',
      techniques: [
        piercingThrust,
        growBarbs,
        barbStorm,
        growBarbs,
        thornLash,
        piercingThrust,
        feedOnQi,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'Growth Phase',
    },
    {
      kind: 'single',
      stance: 'Assault Phase',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 6`,
      stance: 'Assault Phase',
      repeatable: true,
    },
    {
      kind: 'single',
      condition: `${flag(barbredGrowths.name)} >= 10`,
      stance: 'Frenzy Phase',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 1,
    },
    {
      item: marbledScale,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledHide,
      amount: 1,
      chance: 0.2,
    },
    {
      item: marbledClaw,
      amount: 1,
      chance: 0.2,
    },
  ],
};
