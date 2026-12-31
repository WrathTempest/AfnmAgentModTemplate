import { TalismanItem } from '../../../types';
import { celestialRotation } from '../../techniques/celestial/celestial';
import { rot, witheringBlossom } from '../../techniques/blossom/blossom';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/RotCycleSealS.png';

export const rotCycleSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Rot Cycle Seal',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> stack of <name>${rot.name}</name>. At the start of each round, convert all <name>${rot.name}</name> into <name>${witheringBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: rot,
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'merge',
            sourceBuff: rot,
            sourceStacks: { value: 1, stat: undefined },
            targetBuff: witheringBlossom,
            targetStacks: { value: 1, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Rot Cycle Seal',
  description:
    'Celestial qi moves in cycles. Each rotation accumulates sunlight until it converts to moonlight and back, mirroring the turning of the heavens. Blossom qi moves similarly, growth to rot and then to regrowth. There is a symmetry between these two disparate styles of qi, a link that this seal strives to capture.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const rotCycleSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Rot Cycle Seal+',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain <num>1</num> stack of <name>${rot.name}</name>. At the start of each round, convert all <name>${rot.name}</name> into twice as much <name>${witheringBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: rot,
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'merge',
            sourceBuff: rot,
            sourceStacks: { value: 1, stat: undefined },
            targetBuff: witheringBlossom,
            targetStacks: { value: 2, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Rot Cycle Seal+',
  description:
    'Celestial qi moves in cycles. Each rotation accumulates sunlight until it converts to moonlight and back, mirroring the turning of the heavens. Blossom qi moves similarly, growth to rot and then to regrowth. There is a symmetry between these two disparate styles of qi, a link that this seal strives to capture.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const rotCycleSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Rot Cycle Seal S',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you convert between <name>Sunlight</name> and <name>Moonlight</name>, gain {triggered.buffSelf.amount} of <name>${rot.name}</name>. At the start of each round, every {roundStart.merge.sourceStacks} of <name>${rot.name}</name> becomes {roundStart.merge.targetStacks} of <name>${witheringBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: celestialRotation,
            effects: [
              {
                kind: 'buffSelf',
                buff: rot,
                amount: { value: 2, stat: undefined, upgradeKey: 'rotGain' },
              },
            ],
          },
        ],
        onRoundStartEffects: [
          {
            kind: 'merge',
            sourceBuff: rot,
            sourceStacks: { value: 1, stat: undefined },
            targetBuff: witheringBlossom,
            targetStacks: { value: 2, stat: undefined, upgradeKey: 'bloomRatio' },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Rot Cycle Seal S',
  description:
    'Celestial qi moves in cycles. Each rotation accumulates sunlight until it converts to moonlight and back, mirroring the turning of the heavens. Blossom qi moves similarly, growth to rot and then to regrowth. There is a symmetry between these two disparate styles of qi, a link that this seal strives to capture.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatStep('rotGain', 'Rot', 8, {
        step: 1,
        tooltip: 'Increase <name>Rot</name> gained per conversion by <num>{change}</num>',
      }),
    eccentricDecree: harmonyStatStep('bloomRatio', 'Withering Blossom', 8, {
        step: 1,
        tooltip:
          'Increase <name>Withering Blossom</name> produced per <name>Rot</name> by <num>{change}</num>',
      }),
  },
};

export const rotCycleSeals = [rotCycleSeal, rotCycleSealPlus, rotCycleSealS];
