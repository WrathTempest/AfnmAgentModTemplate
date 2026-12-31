import { lifeFragment } from '../../items/treasure/lifeFragment';
import { progenitorStyle } from './progenitorStyle';
import { EnemyEntity } from '../../../types/entity';
import { stellarAttunement } from '../../techniques/celestial/spirit/stellarAttunement';
import { harmonicAnnihilation } from '../../techniques/celestial/5/harmonicAnnihilation';

import image from '../../../assets/monster/luBuLinEcho.png';
import supportImage from '../../../assets/monster/luBuLinEcho-support.png';
import defensiveImage from '../../../assets/monster/luBuLinEcho-defensive.png';
import utilityImage from '../../../assets/monster/luBuLinEcho-utility.png';
import aggressiveImage from '../../../assets/monster/luBuLinEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/luBuLinEcho-offensive.png';
import hitImage from '../../../assets/monster/luBuLinEcho-hit.png';
import { guardianStar } from '../../techniques/celestial/3/guardianStar';
import { heavenlyEnhancement } from '../../techniques/celestial/4/heavenlyEnhancement';
import { twilightFlare } from '../../techniques/celestial/3/twilightFlare';
import { harmonicAttunement } from '../../techniques/celestial/5/harmonicAttunement';
import { astralConvergence } from '../../techniques/celestial/5/astralConvergence';
import { eclipticBlast } from '../../techniques/celestial/2/eclipticBlast';
import { celestialMastersRegaliaS } from '../../items/clothing/celestialMastersRegalia';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import { harmonicAlignment } from '../../techniques/celestial/6/harmonicAlignment';
import { eternalHeavens } from '../../techniques/celestial/6/eternalHeavens';
import { eternalBlast } from '../../techniques/celestial/6/eternalBlast';

const upgradedAttunement = techniqueFromKnown({
  name: harmonicAttunement.name,
  mastery: [
    {
      name: 'barrier',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'stacks',
      tier: 'transcendent',
    },
  ],
});

const upgradedEnhancement = techniqueFromKnown({
  name: heavenlyEnhancement.name,
  mastery: [
    {
      name: 'barrier',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'stacks',
      tier: 'transcendent',
    },
  ],
});

const upgradedStar = techniqueFromKnown({
  name: guardianStar.name,
  enhancement: 90,
  mastery: [
    {
      name: 'barrier',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'barrierMit',
      tier: 'transcendent',
    },
    {
      name: 'barrier',
      tier: 'transcendent',
    },
  ],
});

export const luBuLinEcho: EnemyEntity = {
  name: 'Echo of Lu Bu Lin',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'medium',
  battleLength: 'verylong+',
  qiDroplets: 27,
  shardMult: 0,
  isCharacter: true,
  ...progenitorStyle('pillarCreation', {
    stances: [
      {
        name: 'setup1',
        techniques: [
          'Harmonic Pulse',
          'Harmonic Attunement',
          'Stellar Attunement',
          'Celestial Reservoir',
          'Astral Convergence',
          'Astral Convergence',
          'Astral Convergence',
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'setup2',
        techniques: [
          'Guardian Star',
          'Celestial Alignment',
          'Blazing Resurgence',
          'Astral Convergence',
          'Astral Convergence',
          'Astral Convergence',
          'Harmonic Annihilation',
        ],
        stanceRule: {
          kind: 'opener',
          position: 1,
        },
      },
      {
        name: 'setup3',
        techniques: [
          'Guardian Star',
          'Lunar Regalia',
          'Solar Armour',
          'Twilight Flare',
          'Astral Convergence',
          'Astral Convergence',
          'Astral Convergence',
        ],
        stanceRule: {
          kind: 'opener',
          position: 2,
        },
      },
      {
        name: 'attack1',
        techniques: [
          'Guardian Star',
          'Heavenly Enhancement',
          'Celestial Reservoir',
          'Soothing Moonlight',
          'Shielding Sunlight',
          'Astral Convergence',
          'Harmonic Annihilation',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'attack2',
        techniques: [
          'Guardian Star',
          'Heavenly Enhancement',
          'Astral Convergence',
          'Soothing Moonlight',
          'Shielding Sunlight',
          'Twilight Flare',
          'Harmonic Annihilation',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
    ],
    conditionalCycles: [],
  }),
  clothing: { name: "Celestial Master's Regalia S" },
  talismans: [{ name: 'Dawn Talisman (V)' }, { name: 'Twilight Talisman (II)' }],
  statMultipliers: { hp: 1, power: 2 },
  drops: [],
  artefacts: [],
  pills: [],
  spawnCondition: {
    buffs: [
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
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
        stacks: 3,
      },
    ],
    hpMult: 1,
  },
};

export const luBuLinEchoVI: EnemyEntity = {
  name: 'Echo of Lu Bu Lin',
  image: image,
  supportImage: { image: supportImage },
  defensiveImage: { image: defensiveImage },
  utilityImage: { image: utilityImage },
  aggressiveImage: { image: aggressiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong+',
  qiDroplets: 27,
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup1',
      techniques: [
        upgradedStar,
        harmonicAlignment,
        upgradedEnhancement,
        astralConvergence,
        twilightFlare,
        stellarAttunement,
        upgradedAttunement,
        harmonicAnnihilation,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        upgradedStar,
        upgradedEnhancement,
        twilightFlare,
        astralConvergence,
        astralConvergence,
        astralConvergence,
        eternalHeavens,
        harmonicAnnihilation,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        upgradedStar,
        harmonicAlignment,
        upgradedEnhancement,
        twilightFlare,
        eclipticBlast,
        eclipticBlast,
        eternalBlast,
        harmonicAnnihilation,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        upgradedStar,
        upgradedEnhancement,
        twilightFlare,
        eternalHeavens,
        eclipticBlast,
        eclipticBlast,
        eternalBlast,
        harmonicAnnihilation,
      ],
    },
    {
      name: 'attack3',
      techniques: [
        upgradedStar,
        upgradedEnhancement,
        twilightFlare,
        eclipticBlast,
        eclipticBlast,
        eternalBlast,
        eternalBlast,
        harmonicAnnihilation,
      ],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
    {
      kind: 'single',
      stance: 'attack3',
    },
  ],
  rotationOverrides: [
    {
      condition: '1',
      kind: 'single',
      stance: 'setup1',
    },
    {
      condition: '1',
      kind: 'single',
      stance: 'setup2',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  pills: [],
  spawnCondition: {
    buffs: [
      ...(celestialMastersRegaliaS.buffs?.map((e) => ({ ...e.buff, stacks: e.buffStacks.value })) ??
        []),
      { ...sunlight, stacks: 5 },
      { ...moonlight, stacks: 5 },
      {
        name: 'Progenitor Resistance',
        icon: image,
        canStack: true,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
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
        stacks: 3,
      },
    ],
    hpMult: 1,
  },
};
