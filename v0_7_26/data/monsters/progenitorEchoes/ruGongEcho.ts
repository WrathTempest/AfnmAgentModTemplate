import { lifeFragment } from '../../items/treasure/lifeFragment';
import type { KnownTechnique } from '../../../types/technique';
import { progenitorStyle } from './progenitorStyle';
import { EnemyEntity } from '../../../types/entity';
import { sanguineRestoration } from '../../techniques/blood/spirit/sanguineRestoration';

import image from '../../../assets/monster/ruGongEcho.png';
import supportImage from '../../../assets/monster/ruGongEcho-support.png';
import defensiveImage from '../../../assets/monster/ruGongEcho-defensive.png';
import utilityImage from '../../../assets/monster/ruGongEcho-utility.png';
import aggressiveImage from '../../../assets/monster/ruGongEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/ruGongEcho-offensive.png';
import hitImage from '../../../assets/monster/ruGongEcho-hit.png';
import { profaneResonance } from '../../techniques/blood/3/profaneResonance';
import { surgingCorruption } from '../../techniques/blood/3/surgingCorruption';
import { bleedingMark } from '../../techniques/blood/2/bleedingMark';
import { ritualOfRegeneration } from '../../techniques/blood/3/ritualOfRegeneration';
import { ritualisticAmplification } from '../../techniques/blood/5/ritualisticAmplification';
import { profaneStability } from '../../techniques/blood/5/profaneStability';
import { ritualOfDestruction } from '../../techniques/blood/4/ritualOfDestruction';
import { ritualOfWounding } from '../../techniques/blood/2/ritualOfWounding';
import { ritualOfDeflection } from '../../techniques/blood/5/ritualOfDeflection';
import { bloodFont } from '../../techniques/blood/4/bloodFont';
import { universalAmplification } from '../../techniques/blood/4/universalAmplification';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { bloodyAmplification } from '../../techniques/blood/2/bloodyAmplification';
import { immortalAmplification } from '../../techniques/blood/2/immortalAmplification';
import { profaneVitality } from '../../techniques/blood/2/profaneVitality';
import { crimsonPerfection } from '../../techniques/blood/3/crimsonPerfection';
import { invocationOfGore } from '../../techniques/blood/spirit/6/droplet/invocationOfGore';
import { ritualOfEvisceration } from '../../techniques/blood/6/ritualOfEviseration';
import { bloodBolt } from '../../techniques/blood/1/bloodBolt';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { ruGongSashesSMap } from '../../items/clothing/ruGongSash';
import { ruGongInsigniasSMap } from '../../items/talisman/ruGongInsignia';

const masteredBleedingMark = techniqueFromKnown({
  name: bleedingMark.name,
  mastery: [
    { name: 'heal', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'heal', tier: 'incandescent' },
  ],
});

const masteredBloodbolt = techniqueFromKnown({
  name: bloodBolt.name,
  mastery: [
    { name: 'heal', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'stacks', tier: 'incandescent' },
  ],
});

const masteredRitualOfRegen = techniqueFromKnown({
  name: ritualOfRegeneration.name,
  mastery: [
    { name: 'heal', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'power', tier: 'resplendent' },
    { name: 'heal', tier: 'incandescent' },
  ],
});

function transcendentTechnique(name: string, ...masteries: string[]): KnownTechnique {
  return { name, mastery: masteries.map((mastery) => ({ name: mastery, tier: 'transcendent' })) };
}

// Visuals: Echo of Ru Gong, a tall human cultivator, dark crimson layered robes, blank white hood, pale smoke, blood progenitor, ritual master, crimson immortal
export const ruGongEcho: EnemyEntity = {
  name: 'Echo of Ru Gong',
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
  difficulty: 'veryhard+++',
  battleLength: 'medium',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 9,
  ...progenitorStyle(
    'pillarCreation',
    {
      stances: [
        {
          name: 'Transcendent Culmination',
          techniques: [
            'Versatile Blood',
            'Sanguine Restoration',
            'Universal Amplification',
            'Rapid Clotting',
            'Profane Aegis',
            'Versatile Blood',
            'Rapid Clotting',
          ],
          stanceRule: {
            kind: 'opener',
            position: 0,
          },
        },
        {
          name: 'Surging Corruption',
          techniques: [
            'Profane Mending',
            'Immortal Amplification',
            'Profane Vitality',
            'Profane Resonance',
            'Versatile Blood',
            'Profane Stability',
            'Profane Exchange',
          ],
          stanceRule: {
            kind: 'opener',
            position: 1,
          },
        },
        {
          name: 'Profane Aegis',
          techniques: [
            'Congeal',
            'Profane Mending',
            'Crimson Perfection',
            'Crimson Perfection',
            'Crimson Perfection',
            'Heartblood Strike',
            'Echoing Torrent',
          ],
          stanceRule: {
            kind: 'opener',
            position: 2,
          },
        },
        {
          name: 'Surging Torrent',
          techniques: [
            'Congeal',
            'Profane Mending',
            'Congeal',
            'Crimson Perfection',
            'Congeal',
            'Crimson Perfection',
            'Echoing Torrent',
          ],
          stanceRule: {
            kind: 'rotation',
            position: 0,
          },
        },
        {
          name: 'Surging Barrier',
          techniques: [
            'Congeal',
            'Profane Mending',
            'Crimson Perfection',
            'Congeal',
            'Crimson Perfection',
            'Congeal',
            'Echoing Torrent',
          ],
          stanceRule: {
            kind: 'rotation',
            position: 1,
          },
        },
      ],
    },
    [
      transcendentTechnique('Congeal', 'power', 'power', 'power', 'healing', 'power'),
      transcendentTechnique(
        'Profane Vitality',
        'barrier',
        'weakened',
        'weakened',
        'weakened',
        'barrierMit',
      ),
      transcendentTechnique(
        'Versatile Blood',
        'power',
        'weakened',
        'weakened',
        'barrierPower',
        'health',
      ),
      transcendentTechnique(
        'Rapid Clotting',
        'power',
        'weakened',
        'weakened',
        'healPower',
        'health',
      ),
      transcendentTechnique(
        'Immortal Amplification',
        'barrier',
        'barrierMit',
        'barrierMit',
        'barrierMit',
        'weakened',
      ),
      transcendentTechnique(
        'Crimson Perfection',
        'barrier',
        'vulnerable',
        'vulnerable',
        'vulnerable',
        'vulnerable',
      ),
      transcendentTechnique(
        'Profane Exchange',
        'barrier',
        'weakened',
        'vulnerable',
        'vulnerable',
        'health',
      ),
      transcendentTechnique(
        'Profane Resonance',
        'barrier',
        'barrierMit',
        'weakened',
        'weakened',
        'weakened',
      ),
      transcendentTechnique(
        'Universal Amplification',
        'barrier',
        'power',
        'barrierMit',
        'healingBoost',
        'barrierMit',
      ),
      transcendentTechnique(
        'Profane Stability',
        'barrier',
        'weakened',
        'weakened',
        'barrier',
        'defense',
      ),
      transcendentTechnique(
        'Echoing Torrent',
        'barrier',
        'vulnerable',
        'power',
        'vulnerable',
        'critDam',
      ),
      transcendentTechnique(
        'Sanguine Restoration',
        'barrier',
        'barrierMit',
        'weakened',
        'heal',
        'barrierMit',
      ),
      transcendentTechnique('Heartblood Strike', 'power', 'power', 'power', 'power', 'crit'),
      transcendentTechnique(
        'Profane Aegis',
        'barrier',
        'vulnerable',
        'vulnerable',
        'barrier',
        'weakened',
      ),
      transcendentTechnique(
        'Profane Mending',
        'power',
        'weakened',
        'vulnerable',
        'heal',
        'bloodBoost',
      ),
    ],
  ),
  clothing: { name: 'Grudge Plate S' },
  talismans: [{ name: 'Nine Mountain Ward (V)' }, { name: 'Impenetrable Sphere Talisman S' }],
  statMultipliers: { hp: 1, power: 1.05 },
  drops: [],
  artefacts: [],
  pills: [],
  spawnCondition: {
    hpMult: 1,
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
  },
};

// Visuals: Echo of Ru Gong, a tall human cultivator, dark crimson layered robes, blank white hood, pale smoke, blood progenitor, ritual master, crimson immortal
export const ruGongEchoVI: EnemyEntity = {
  name: 'Echo of Ru Gong',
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
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  shardMult: 0,
  isCharacter: true,
  qiDroplets: 9,
  stances: [
    {
      name: 'setup1',
      techniques: [
        surgingCorruption,
        sanguineRestoration,
        bloodFont,
        masteredBleedingMark,
        universalAmplification,
        masteredBleedingMark,
        ritualisticAmplification,
        consumeCorruption,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        masteredBleedingMark,
        bloodyAmplification,
        consumeCorruption,
        masteredBleedingMark,
        immortalAmplification,
        crimsonPerfection,
        crimsonPerfection,
        profaneVitality,
      ],
    },
    {
      name: 'setup3',
      techniques: [
        masteredBleedingMark,
        profaneStability,
        profaneResonance,
        invocationOfGore,
        masteredRitualOfRegen,
        ritualOfDeflection,
        masteredBleedingMark,
        bloodFont,
      ],
    },

    {
      name: 'attack3',
      techniques: [
        surgingCorruption,
        masteredBloodbolt,
        masteredBleedingMark,
        ritualOfDestruction,
        ritualOfWounding,
        consumeCorruption,
        masteredBleedingMark,
        ritualOfEvisceration,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        surgingCorruption,
        masteredBloodbolt,
        masteredBleedingMark,
        ritualOfDestruction,
        ritualOfWounding,
        consumeCorruption,
        masteredBleedingMark,
        ritualOfEvisceration,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        surgingCorruption,
        bloodFont,
        masteredBleedingMark,
        ritualOfDestruction,
        ritualOfWounding,
        consumeCorruption,
        masteredBleedingMark,
        ritualOfEvisceration,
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
    {
      condition: '1',
      kind: 'single',
      stance: 'setup3',
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  clothing: ruGongSashesSMap.lifeFlourishing,
  talismans: [ruGongInsigniasSMap.lifeFlourishing],
  pills: [],
  spawnCondition: {
    hpMult: 1,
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
  },
};
