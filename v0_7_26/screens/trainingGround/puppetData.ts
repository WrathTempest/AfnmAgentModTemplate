import { PuppetType } from '../../types/trainingGround';
import { t } from '../../util/translation';

// Import puppet images
import passiveIcon from '../../assets/monster/techniques/buff4.png';
import dummyImage from '../../assets/monster/woodenPuppet.png';
import woodenPuppetAttackImg from '../../assets/monster/woodenPuppet-offensive.png';
import woodenPuppetHitImg from '../../assets/monster/woodenPuppet-hit.png';
import passivePuppetImg from '../../assets/monster/passivePuppet.png';
import passivePuppetHitImg from '../../assets/monster/passivePuppet-hit.png';
import stonePuppetImg from '../../assets/monster/stonePuppet.png';
import stonePuppetHitImg from '../../assets/monster/stonePuppet-hit.png';
import mercilessImage from '../../assets/monster/mercilessPuppet.png';
import mercilessHitImg from '../../assets/monster/mercilessPuppet-hit.png';
import mercilessOffensiveImg from '../../assets/monster/mercilessPuppet-offensive.png';
import energisedPuppetImg from '../../assets/monster/energisedPuppet.png';
import energisedAggressiveImg from '../../assets/monster/energisedPuppet-aggressive.png';
import energisedHitImg from '../../assets/monster/energisedPuppet-hit.png';
import sappingPuppetImg from '../../assets/monster/sappingPuppet.png';
import sappingDefensiveImg from '../../assets/monster/sappingPuppet-defensive.png';
import sappingOffensiveImg from '../../assets/monster/sappingPuppet-offensive.png';
import sappingHitImg from '../../assets/monster/sappingPuppet-hit.png';

import strikeIcon from '../../assets/monster/techniques/attack1.png';
import strike2Icon from '../../assets/monster/techniques/attack2.png';
import bigStrikeIcon from '../../assets/monster/techniques/attackBig.png';
import defendIcon from '../../assets/monster/techniques/block1.png';

import { Buff, EnemyEntity, Technique } from '../../types';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { puppetBreaker } from '../../data/items/trophies/puppetBreaker';
import { puppetAnnihilator } from '../../data/items/trophies/puppetAnnihilator';
import { cloneDeep } from 'lodash';

export const puppetTypes: PuppetType[] = [
  {
    id: 'passive',
    name: 'Iron Puppet',
    description:
      'A puppet that never attacks. Becomes immune to all damage after a number of rounds.',
    image: passivePuppetImg,
    baseMultiplier: 10,
    multiplierGrowth: 1,
    createPuppet: (tier, realm, realmProgress) => {
      const technique: Technique = {
        name: 'Resist',
        icon: passiveIcon,
        type: 'none',
        effects: [],
      };

      const stance: Technique[] = [];
      while (stance.length < getTechniqueSlots(realm)) {
        stance.push(technique);
      }

      const immortalBuff: Buff = {
        name: 'Invulnerability',
        icon: passiveIcon,
        canStack: false,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
          },
        },
        stacks: 1,
      };

      const countdownBuff: Buff = {
        name: 'Immune Countdown',
        icon: passiveIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          "At the end of each round lose a stack. When you don't have any stacks, gain <name>Invulnerability</name>.",
        onRoundEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: 'self',
              mode: 'equal',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: immortalBuff,
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 30 - tier,
      };

      const puppet: EnemyEntity = {
        name: t('Iron Puppet (Tier {tier})', { tier }),
        image: passivePuppetImg,
        hitImage: { image: passivePuppetHitImg, scale: 0.95 },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'medium',
        battleLength: 'verylong',
        stances: [
          {
            name: 'idle',
            techniques: stance,
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'idle',
          },
        ],
        rotationOverrides: [],
        drops: [],
        spawnCondition: {
          hpMult: 1,
          buffs: [countdownBuff],
        },
      };

      return puppet;
    },
  },
  {
    id: 'hard',
    name: 'Wooden Puppet',
    description: 'A puppet that attacks relentlessly, but simply. Grows slowly stronger over time.',
    image: dummyImage,
    baseMultiplier: 0,
    multiplierGrowth: 1,
    createPuppet: (tier, realm, realmProgress) => {
      const technique: Technique = {
        name: 'Strike',
        icon: strikeIcon,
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

      const stance: Technique[] = [];
      while (stance.length < getTechniqueSlots(realm)) {
        stance.push(technique);
      }

      const powerBuff: Buff = {
        name: 'Puppet Power',
        icon: passiveIcon,
        canStack: true,
        stacks: 1,
        stats: {
          power: {
            value: 0.01 * tier,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      };

      const puppet: EnemyEntity = {
        name: t('Wooden Puppet (Tier {tier})', { tier }),
        image: dummyImage,
        hitImage: { image: woodenPuppetHitImg, scale: 1 },
        offensiveImage: { image: woodenPuppetAttackImg, scale: 1 },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'medium',
        battleLength: 'medium',
        stances: [
          {
            name: 'idle',
            techniques: stance,
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'idle',
          },
        ],
        rotationOverrides: [],
        drops: [],
        spawnCondition: {
          hpMult: 1,
          buffs: [powerBuff],
        },
      };

      if (tier >= 7) {
        puppet.drops.push({
          item: puppetBreaker,
          chance: 1,
          amount: 1,
        });
      }

      return puppet;
    },
  },
  {
    id: 'energised',
    name: 'Energised Puppet',
    description:
      'A puppet that continually switches between distruptive, corrupting, and defensive stances.',
    image: energisedPuppetImg,
    baseMultiplier: 0,
    multiplierGrowth: 0.75,
    createPuppet: (tier, realm, realmProgress) => {
      const disrupt: Technique = {
        name: 'Disrupt',
        icon: strikeIcon,
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 1,
              stat: 'power',
            },
            damageType: 'disruption',
          },
          {
            kind: 'damage',
            amount: {
              value: 0.5,
              stat: 'power',
            },
          },
        ],
      };
      const corrupt: Technique = {
        name: 'Corrupt',
        icon: strike2Icon,
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 1,
              stat: 'power',
            },
            damageType: 'corrupt',
          },
        ],
      };
      const defense: Technique = {
        name: 'Protect',
        icon: defendIcon,
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 1,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            amount: {
              value: 1,
              stat: 'power',
            },
          },
        ],
      };

      const stance1: Technique[] = [];
      while (stance1.length < getTechniqueSlots(realm)) {
        stance1.push(disrupt);
      }

      const stance2: Technique[] = [];
      while (stance2.length < getTechniqueSlots(realm)) {
        stance2.push(corrupt);
      }

      const stance3: Technique[] = [];
      while (stance3.length < getTechniqueSlots(realm)) {
        stance3.push(defense);
      }

      const powerBuff: Buff = {
        name: 'Puppet Power',
        icon: passiveIcon,
        canStack: true,
        stacks: 1,
        stats: {
          power: {
            value: 0.01 * tier,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      };

      const puppet: EnemyEntity = {
        name: t('Energised Puppet (Tier {tier})', { tier }),
        image: energisedPuppetImg,
        aggressiveImage: { image: energisedAggressiveImg },
        hitImage: { image: energisedHitImg },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'medium',
        battleLength: 'medium',
        stances: [
          {
            name: 'attack1',
            techniques: stance1,
          },
          {
            name: 'attack2',
            techniques: stance2,
          },
          {
            name: 'defense',
            techniques: stance3,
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
            stance: 'defense',
          },
        ],
        rotationOverrides: [],
        drops: [],
        spawnCondition: {
          hpMult: 1,
          buffs: [powerBuff],
        },
      };

      return puppet;
    },
  },
  {
    id: 'sapping',
    name: 'Sapping Puppet',
    description: 'A puppet that constantly drains the strength from its oppponent.',
    image: sappingPuppetImg,
    baseMultiplier: 0,
    multiplierGrowth: 0.75,
    createPuppet: (tier, realm, realmProgress) => {
      const technique: Technique = {
        name: 'Strike',
        icon: strikeIcon,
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

      const stance: Technique[] = [];
      while (stance.length < getTechniqueSlots(realm)) {
        stance.push(technique);
      }

      const gracePeriodBuff: Buff = {
        name: 'Puppet Resistance',
        icon: sappingPuppetImg,
        canStack: true,
        stats: {
          dr: {
            value: 33,
            stat: undefined,
            scaling: 'stacks',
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
        stacks: 4,
      };

      const powerBuff: Buff = {
        name: 'Sapping Strength',
        icon: passiveIcon,
        canStack: false,
        stacks: 1,
        stats: {},
        onRoundEffects: [
          {
            kind: 'buffTarget',
            buff: {
              name: 'Sapped',
              icon: passiveIcon,
              canStack: true,
              stats: {
                weakness: {
                  value: 1 * tier,
                  stat: undefined,
                  scaling: 'stacks',
                },
                vulnerability: {
                  value: 1 * tier,
                  stat: undefined,
                  scaling: 'stacks',
                },
                barrierMitigation: {
                  value: -1,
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

      const puppet: EnemyEntity = {
        name: t('Sapping Puppet (Tier {tier})', { tier }),
        image: sappingPuppetImg,
        defensiveImage: { image: sappingDefensiveImg },
        offensiveImage: { image: sappingOffensiveImg },
        hitImage: { image: sappingHitImg },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'medium',
        battleLength: 'medium',
        stances: [
          {
            name: 'idle',
            techniques: stance,
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'idle',
          },
        ],
        rotationOverrides: [],
        drops: [],
        spawnCondition: {
          hpMult: 1,
          buffs: [powerBuff, gracePeriodBuff],
        },
      };

      return puppet;
    },
  },
  {
    id: 'merciless',
    name: 'Merciless Puppet',
    description:
      'A puppet with brutal power. It uses heavy strikes to crush its enemies and grows rapidly stronger.',
    image: mercilessImage,
    baseMultiplier: 30,
    multiplierGrowth: 5,
    createPuppet: (tier, realm, realmProgress) => {
      const technique: Technique = {
        name: 'Strike',
        icon: strikeIcon,
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 1 + tier * 0.15,
              stat: 'power',
            },
          },
        ],
      };

      const bigAttack: Technique = {
        name: 'Big Strike',
        icon: bigStrikeIcon,
        type: 'none',
        effects: [
          {
            kind: 'damage',
            amount: {
              value: 4 + tier,
              stat: 'power',
            },
          },
        ],
      };

      const stance: Technique[] = [];
      while (stance.length < getTechniqueSlots(realm)) {
        stance.push(technique);
      }

      const bigAttackStance = cloneDeep(stance);
      bigAttackStance[bigAttackStance.length - 1] = bigAttack;

      const gracePeriodBuff: Buff = {
        name: 'Puppet Resistance',
        icon: mercilessImage,
        canStack: true,
        stats: {
          dr: {
            value: 33,
            stat: undefined,
            scaling: 'stacks',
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
      };

      const powerBuff: Buff = {
        name: 'Puppet Power',
        icon: passiveIcon,
        canStack: true,
        stacks: 1,
        stats: {
          power: {
            value: 0.1 + tier * 0.025,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
      };

      const puppet: EnemyEntity = {
        name: t('Merciless Puppet (Tier {tier})', { tier }),
        image: mercilessImage,
        offensiveImage: { image: mercilessOffensiveImg },
        hitImage: { image: mercilessHitImg },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'idle',
            techniques: stance,
          },
          {
            name: 'bigattack',
            techniques: bigAttackStance,
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'idle',
          },
          {
            kind: 'single',
            stance: 'idle',
          },
          {
            kind: 'single',
            stance: 'bigattack',
          },
        ],
        rotationOverrides: [],
        drops: [
          {
            item: puppetAnnihilator,
            chance: 1,
            amount: 1,
          },
        ],
        spawnCondition: {
          hpMult: 1,
          buffs: [gracePeriodBuff, powerBuff],
        },
      };

      return puppet;
    },
  },
  {
    id: 'stone',
    name: 'Stone Puppet',
    description: 'A puppet that never attacks, but becomes immune after 999 rounds.',
    image: stonePuppetImg,
    baseMultiplier: 10,
    multiplierGrowth: 1,
    createPuppet: (tier, realm, realmProgress) => {
      const technique: Technique = {
        name: 'Resist',
        icon: passiveIcon,
        type: 'none',
        effects: [],
      };

      const stance: Technique[] = [];
      while (stance.length < getTechniqueSlots(realm)) {
        stance.push(technique);
      }

      const immortalBuff: Buff = {
        name: 'Invulnerability',
        icon: passiveIcon,
        canStack: false,
        stats: {
          dr: {
            value: 100,
            stat: undefined,
          },
        },
        stacks: 1,
      };

      const countdownBuff: Buff = {
        name: 'Immune Countdown',
        icon: passiveIcon,
        canStack: true,
        stats: undefined,
        tooltip:
          "At the end of each round lose a stack. When you don't have any stacks, gain <name>Invulnerability</name>.",
        onRoundEffects: [
          {
            kind: 'buffSelf',
            condition: {
              kind: 'buff',
              buff: 'self',
              mode: 'equal',
              count: 1,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
            buff: immortalBuff,
          },
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 999,
      };

      const puppet: EnemyEntity = {
        name: t('Stone Puppet (Tier {tier})', { tier }),
        image: stonePuppetImg,
        hitImage: { image: stonePuppetHitImg, scale: 0.95 },
        imageScale: 1,
        realm: realm,
        realmProgress: realmProgress,
        difficulty: 'medium',
        battleLength: 'verylong++++',
        stances: [
          {
            name: 'idle',
            techniques: stance,
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'idle',
          },
        ],
        rotationOverrides: [],
        drops: [],
        spawnCondition: {
          hpMult: 5 + tier,
          buffs: [countdownBuff],
        },
      };

      return puppet;
    },
  },
];
