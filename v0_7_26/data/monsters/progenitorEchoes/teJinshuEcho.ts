import { lifeFragment } from '../../items/treasure/lifeFragment';
import { progenitorStyle } from './progenitorStyle';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';
import { forgeUnstableBlademaster } from '../../techniques/weapon/spirit/forgeUnstableBlademaster';
import { polarizingCatalyst } from '../../techniques/weapon/spirit/polarizingCatalyst';
import { forgeDancingChainWhip } from '../../techniques/weapon/5/forgeDancingChainWhip';
import { livingMetalShell } from '../../techniques/weapon/5/livingMetalShell';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';

import image from '../../../assets/monster/teJinshuEcho.png';
import supportImage from '../../../assets/monster/teJinshuEcho-support.png';
import defensiveImage from '../../../assets/monster/teJinshuEcho-defensive.png';
import utilityImage from '../../../assets/monster/teJinshuEcho-utility.png';
import aggressiveImage from '../../../assets/monster/teJinshuEcho-aggressive.png';
import offensiveImage from '../../../assets/monster/teJinshuEcho-offensive.png';
import hitImage from '../../../assets/monster/teJinshuEcho-hit.png';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeReinforcementOrb } from '../../techniques/weapon/5/forgeReinforcementOrb';
import { spinGrinder } from '../../techniques/weapon/2/spinGrinder';
import { forgeDancingDagger } from '../../techniques/weapon/2/forgeDancingDagger';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { metalShardTalismanIII } from '../../items/talisman/metalShardTalisman';
import { regenerativeMetal } from '../../techniques/weapon/4/regenerativeMetal';
import { forgeUnstableRipper } from '../../techniques/weapon/5/forgeUnstableRipper';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { efficientRepurposing } from '../../techniques/weapon/4/efficientRepurposing';
import { repairPuppets } from '../../techniques/weapon/2/repairPuppets';
import { unleashArsenal } from '../../techniques/weapon/3/unleashArsenal';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { magneticRepulsion } from '../../techniques/weapon/5/magneticRepulsion';
import { vorpalFlux } from '../../techniques/weapon/5/vorpalFlux';
import { weaponMastersRegaliaUVI } from '../../items/clothing/weaponMastersRegalia';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { soulbondedGuardian } from '../../techniques/weapon/spirit/6/soulbondedGuardian';
import { enforceRepulsion } from '../../techniques/weapon/6/enforceRepulsion';
import { forgeUnstableCommander } from '../../techniques/weapon/6/forgeUnstableCommander';
import { forgeUnstableWeaponlord } from '../../techniques/weapon/6/forgeUnstableWeaponlord';
import { mastercraftersIntuition } from '../../techniques/weapon/spirit/6/mastercraftersIntuition';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';

const igniteFurnaceWithoutSelfDamage: Technique = {
  ...igniteFurnace,
  effects: igniteFurnace.effects.map((effect) => {
    if (effect.kind !== 'buffSelf') {
      return effect;
    }

    return {
      ...effect,
      buff: {
        ...effect.buff,
        beforeTechniqueEffects: effect.buff.beforeTechniqueEffects?.filter(
          (buffEffect) => buffEffect.kind !== 'damageSelf',
        ),
      },
    };
  }),
};

const _upgradedRepair = techniqueFromKnown({
  name: repairPuppets.name,
  mastery: [
    {
      name: 'heal',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
    {
      name: 'power',
      tier: 'transcendent',
    },
  ],
});

const _upgradedReinforce = techniqueFromKnown({
  name: reinforceWeaponry.name,
  mastery: [
    {
      name: 'heal',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
    {
      name: 'defense',
      tier: 'transcendent',
    },
  ],
});

export const teJinshuEcho: EnemyEntity = {
  name: 'Echo of Te Jinshu',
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
  battleLength: 'verylong++++',
  qiDroplets: 9,
  shardMult: 0,
  isCharacter: true,
  ...progenitorStyle('pillarCreation', {
    techniqueOverrides: [igniteFurnaceWithoutSelfDamage],
    stances: [
      {
        name: 'setup1',
        techniques: [
          'Forge Berserk Drone',
          igniteFurnaceWithoutSelfDamage.name,
          'Forge Grinder',
          'Armour Up',
          'Armour Up',
          'Polarizing Catalyst',
          'Puppet Pressure',
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'setup2',
        techniques: [
          'Forge Berserk Drone',
          'Efficient Repurposing',
          'Forge Scrap Collector',
          'Forge Dancing Chain Whip',
          'Forge Dancing Dagger',
          'Forge Unstable Blademaster',
          'Forge Unstable Automaton',
        ],
        stanceRule: {
          kind: 'opener',
          position: 1,
        },
      },
      {
        name: 'setup3',
        techniques: [
          'Forge Berserk Drone',
          'Forge Reinforcement Orb',
          'Forge Unstable Guardian',
          'Forge Unstable Ripper',
          'Puppet Polarization',
          'Construct Synergization',
          'Regenerative Metal',
        ],
        stanceRule: {
          kind: 'opener',
          position: 2,
        },
      },
      {
        name: 'setup3',
        techniques: [
          'Forge Berserk Drone',
          'Reinforce Weaponry',
          'Living Metal Shell',
          'Forge Dancing Spear',
          'Focused Honing',
          'Storm of Steel',
          'Dart Spray',
        ],
        stanceRule: {
          kind: 'opener',
          position: 3,
        },
      },
      {
        name: 'attack1',
        techniques: [
          'Forge Berserk Drone',
          'Puppet Salvage',
          'Reinforce Weaponry',
          'Focused Honing',
          'Storm of Steel',
          'Reinforce Weaponry',
          'Repair Puppets',
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
    ],
  }),
  affinities: {
    weapon: 600,
  },
  clothing: { name: 'Te Jinshu Sash S (V)' },
  talismans: [{ name: 'Te Jinshu Insignia S (V)' }],
  statMultipliers: { hp: 1, power: 0.93 },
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
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'multiply',
              value: 0,
            },
            phase: 'beforeGuardian',
          },
        ],
      },
    ],
  },
};

export const teJinshuEchoVI: EnemyEntity = {
  name: 'Echo of Te Jinshu',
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
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  qiDroplets: 18,
  shardMult: 0,
  isCharacter: true,
  stances: [
    {
      name: 'setup0',
      techniques: [
        forgeBerserkDrone,
        soulbondedGuardian,
        soulbondedGuardian,
        soulbondedGuardian,
        magneticRepulsion,
        enforceRepulsion,
        enforceRepulsion,
        polarizingCatalyst,
      ],
    },
    {
      name: 'setup1',
      techniques: [
        igniteFurnaceWithoutSelfDamage,
        regenerativeMetal,
        forgeUnstableAutomaton,
        forgeUnstableGuardian,
        forgeUnstableRipper,
        forgeUnstableCommander,
        forgeUnstableBlademaster,
        enforceRepulsion,
      ],
    },
    {
      name: 'setup2',
      techniques: [
        forgeBerserkDrone,
        spinGrinder,
        forgeUnstableWeaponlord,
        forgeDancingChainWhip,
        forgeDancingDagger,
        forgeDancingSpear,
        forgeDancingSword,
        forgeDancingAxe,
      ],
    },
    {
      name: 'setup3',
      techniques: [
        forgeBerserkDrone,
        regenerativeMetal,
        magneticRepulsion,
        _upgradedRepair,
        forgeReinforcementOrb,
        vorpalFlux,
        _upgradedRepair,
        mastercraftersIntuition,
      ],
    },
    {
      name: 'attack1',
      techniques: [
        forgeBerserkDrone,
        regenerativeMetal,
        efficientRepurposing,
        livingMetalShell,
        _upgradedRepair,
        _upgradedReinforce,
        _upgradedReinforce,
        unleashArsenal,
      ],
    },
    {
      name: 'attack2',
      techniques: [
        forgeBerserkDrone,
        livingMetalShell,
        _upgradedRepair,
        _upgradedReinforce,
        livingMetalShell,
        _upgradedReinforce,
        createWeakpoint,
        unleashArsenal,
      ],
    },
    {
      name: 'attack3',
      techniques: [
        forgeBerserkDrone,
        magneticRepulsion,
        regenerativeMetal,
        vorpalFlux,
        livingMetalShell,
        _upgradedRepair,
        _upgradedReinforce,
        enforceRepulsion,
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
      stance: 'setup0',
    },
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
  affinities: {
    weapon: 600,
  },
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
  artefacts: [],
  pills: [],
  clothing: weaponMastersRegaliaUVI,
  talismans: [metalShardTalismanIII, metalShardTalismanIII],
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
        damageInterceptorEffects: [
          {
            damageModifier: {
              kind: 'multiply',
              value: 0,
            },
            phase: 'beforeGuardian',
          },
        ],
      },
    ],
  },
};
