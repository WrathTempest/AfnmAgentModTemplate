import { TalismanItem } from '../../../types';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { rippleForce } from '../../techniques/fist/rippleForce';
import { mistAspect } from '../../techniques/cloud/cloud';
import { harmonyStatStep } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/StormstepSealS.png';

export const stormstepSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stormstep Seal',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of each round, gain {buffSelf.amount} of {buffSelf.buff} per stack of <name>${deadlyFocus.name}</name> you have (Maximum of <num>20</num> stacks).`,
        onRoundEffects: [
          {
            kind: 'buffSelf',
            buff: mistAspect,
            amount: {
              value: 1,
              stat: undefined,
              scaling: deadlyFocus.name,
              max: {
                value: 20,
                stat: undefined,
              },
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormstep Seal',
  description:
    'Many campaigns were led by the Gian in an attempt to cleanse the Yanshi Yun islands of their beast infestation. Though none truly succeeded, many fascinating accounts came out of those efforts. One such event recounts a fist practitioner who, on missing his target with a golden strike instead struck a portion of formation-inscribed wall. The resulting explosion of qi was of cloud, not fist, and the practitioner was found alive but unconscious in the rubble, with a new technique and no memory of how it came to be. The seal is said to be an attempt to replicate that phenomenon, by inscribing those same ancient geometric formation lines.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const stormstepSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stormstep Seal+',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of each round, gain {buffSelf.amount} of {buffSelf.buff} per stack of <name>${deadlyFocus.name}</name> and <name>${rippleForce.name}</name> you have (Maximum of <num>20</num> stacks each).`,
        onRoundEffects: [
          {
            kind: 'buffSelf',
            buff: mistAspect,
            amount: {
              value: 1,
              stat: undefined,
              scaling: deadlyFocus.name,
              max: {
                value: 20,
                stat: undefined,
              },
            },
          },
          {
            kind: 'buffSelf',
            buff: mistAspect,
            amount: {
              value: 1,
              stat: undefined,
              scaling: rippleForce.name,
              max: {
                value: 20,
                stat: undefined,
              },
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormstep Seal+',
  description:
    'Many campaigns were led by the Gian in an attempt to cleanse the Yanshi Yun islands of their beast infestation. Though none truly succeeded, many fascinating accounts came out of those efforts. One such event recounts a fist practitioner who, on missing his target with a golden strike instead struck a portion of formation-inscribed wall. The resulting explosion of qi was of cloud, not fist, and the practitioner was found alive but unconscious in the rubble, with a new technique and no memory of how it came to be. The seal is said to be an attempt to replicate that phenomenon, by inscribing those same ancient geometric formation lines.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const stormstepSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Stormstep Seal S',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of each round, gain {buffSelf.amount} of {buffSelf.buff} per stack of <name>${deadlyFocus.name}</name> and <name>${rippleForce.name}</name> you have (Maximum of {buffSelf.max} each).`,
        onRoundEffects: [
          {
            kind: 'buffSelf',
            buff: mistAspect,
            amount: {
              value: 1,
              stat: undefined,
              scaling: deadlyFocus.name,
              upgradeKey: 'mistGain',
              max: {
                value: 30,
                stat: undefined,
                upgradeKey: 'mistMax',
              },
            },
          },
          {
            kind: 'buffSelf',
            buff: mistAspect,
            amount: {
              value: 1,
              stat: undefined,
              scaling: rippleForce.name,
              upgradeKey: 'mistGain',
              max: {
                value: 30,
                stat: undefined,
                upgradeKey: 'mistMax',
              },
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Stormstep Seal S',
  description:
    'Many campaigns were led by the Gian in an attempt to cleanse the Yanshi Yun islands of their beast infestation. Though none truly succeeded, many fascinating accounts came out of those efforts. One such event recounts a fist practitioner who, on missing his target with a golden strike instead struck a portion of formation-inscribed wall. The resulting explosion of qi was of cloud, not fist, and the practitioner was found alive but unconscious in the rubble, with a new technique and no memory of how it came to be. The seal is said to be an attempt to replicate that phenomenon, by inscribing those same ancient geometric formation lines.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatStep('mistGain', 'Mist Aspect', 13, {
        step: 1,
        tooltip:
          'Increase <name>Mist Aspect</name> gained per stack of <name>Deadly Focus</name> and <name>Ripple Force</name> by <num>{change}</num>',
      }),
    forge: harmonyStatStep('mistMax', 'Mist Aspect', 6, {
        step: 10,
        tooltip:
          'Increase the maximum <name>Mist Aspect</name> gained each round by <num>{change}</num>',
      }),
  },
};

export const stormstepSeals = [stormstepSeal, stormstepSealPlus, stormstepSealS];
