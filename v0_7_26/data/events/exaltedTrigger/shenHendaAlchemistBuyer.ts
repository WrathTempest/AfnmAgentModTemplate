import { LocationEvent } from '../../../types';
import { itemFlag } from '../../../util/flag';
import { genericAlchemistBoy } from '../../characters/genericAlchemistBoy';
import { spiritFlameGrass } from '../../items/material/spiritFlameGrass';
import { greaterSpiritGrass } from '../../items/material/spiritGrass';
import { alchemistBuyerDecline, shenHendaCityExaltedFlag } from './exaltedflags';

export const shenHendaAlchemistBuyerQC: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Walking through the glittering streets, you're stopped by a familar man.`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'smiling',
      text: `"I told you I'd be back for some herbs, and here I am." The man chuckles and continues. "I'll be needing ${greaterSpiritGrass.name}. Seems everything needs it and I never have enough."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here you are." <i>Part with 5 ${greaterSpiritGrass.name}</i>`,
          condition: {
            kind: 'item',
            item: greaterSpiritGrass,
            amount: 5,
          },
          children: [],
        },
        {
          text: `"Sorry, I don't have any."`,
          children: [
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'stern',
              text: `"Gah, what was even the point of giving you that herb garden."`,
            },
            {
              kind: 'flag',
              flag: alchemistBuyerDecline,
              value: alchemistBuyerDecline + 1,
              global: true,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              text: `"If you don't have it, you don't have it, so be it. I hope you've got some next time."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'smiling',
      text: `"Excellent! I won't sell you too short. Here, this should cover the fee, minus the buddy discount." The man winks and dashes off.`,
    },
    {
      kind: 'money',
      amount: `350`,
    },
    {
      kind: 'removeItem',
      item: greaterSpiritGrass,
      amount: `5`,
    },
    {
      kind: 'text',
      text: `Even watching carefully, you still can't quite figure out how he eludes detection during his escape. Shaking your head, you continue with your tasks.`,
    },
  ],
  rarity: 'incandescent',
  cooldown: { key: 'shenHendaAlchemistBuyerCooldown', min: 24, max: 36 },
  condition: `(${shenHendaCityExaltedFlag} == 1) && (realm == qiCondensation) && (${itemFlag(greaterSpiritGrass.name)} >= 5) && (${alchemistBuyerDecline} <= 5)`,
};

export const shenHendaAlchemistBuyerCF: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `Walking through the glittering streets, you're stopped by a familar man.`,
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      text: `"I told you I'd be back for some herbs, and here I am." The man chuckles and continues. "I'll be needing ${spiritFlameGrass.name}. Seems everything needs it and I never have enough."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Here you are." <i>Part with 5 ${spiritFlameGrass.name}</i>`,
          condition: {
            kind: 'item',
            item: spiritFlameGrass,
            amount: 5,
          },
          children: [],
        },
        {
          text: `"Sorry, I don't have any."`,
          children: [
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              pose: 'stern',
              text: `"Gah, what was even the point of giving you that herb garden."`,
            },
            {
              kind: 'flag',
              flag: alchemistBuyerDecline,
              value: alchemistBuyerDecline + 1,
              global: true,
            },
            {
              kind: 'speech',
              character: genericAlchemistBoy.name,
              text: `"If you don't have it, you don't have it, so be it. I hope you've got some next time."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericAlchemistBoy.name,
      pose: 'smiling',
      text: `"Excellent! I won't sell you too short. Here, this should cover the fee, minus the buddy discount." The man winks and dashes off.`,
    },
    {
      kind: 'money',
      amount: `1900`,
    },
    {
      kind: 'removeItem',
      item: spiritFlameGrass,
      amount: `5`,
    },
    {
      kind: 'text',
      text: `Even watching carefully, you still can't quite figure out how he eludes detection during his escape. Shaking your head, you continue with your tasks.`,
    },
  ],
  rarity: 'incandescent',
  cooldown: { key: 'shenHendaAlchemistBuyerCooldown', min: 24, max: 36 },
  condition: `(${shenHendaCityExaltedFlag} == 1) && (realm == coreFormation) && (${itemFlag(spiritFlameGrass.name)} >= 5) && (${alchemistBuyerDecline} <= 5)`,
};
