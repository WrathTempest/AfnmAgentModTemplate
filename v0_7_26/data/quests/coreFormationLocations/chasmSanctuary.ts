import { Quest } from '../../../types';
import { thickFur } from '../../items/material/fur';
import { gravitysilk } from '../../items/material/gravitySilk';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { yinyingGlobule } from '../../items/material/yinyingGlobule';
import { zongshiIngot } from '../../items/material/zongshiIngot';
import { shugouChasmName } from '../../locations/locationNames';
import { chasmHomeQuestComplete } from '../questFlags';

export const chasmSanctuary: Quest = {
  name: 'Chasm Sanctuary',
  description:
    'You have discovered an abandoned sanctuary within the Shugou Chasm. With some work, it could be restored to its former glory.',
  category: 'side',
  steps: [
    {
      kind: 'collect',
      item: zongshiIngot.name,
      amount: 20,
      hint: `Acquire 20 ${zongshiIngot.name}s to reinforce the walls of the sanctuary ({held} held).`,
    },
    {
      kind: 'collect',
      item: yinyingGlobule.name,
      amount: 1,
      hint: `Acquire a ${yinyingGlobule.name}s to use to renew the formations ({held} held).`,
    },
    {
      kind: 'collect',
      item: spiritCoreMap.coreFormation.name,
      amount: 5,
      hint: `Acquire 5 ${spiritCoreMap.coreFormation.name}s to power the formations ({held} held).`,
    },
    {
      kind: 'collect',
      item: gravitysilk.name,
      amount: 3,
      hint: `Acquire 3 ${gravitysilk.name} to remake the sanctuary interior ({held} held).`,
    },
    {
      kind: 'collect',
      item: thickFur.name,
      amount: 20,
      hint: `Acquire 20 ${thickFur.name} to remake the sanctuary interior ({held} held).`,
    },
    {
      kind: 'event',
      hint: 'Return to the sanctuary in the Shugou Chasm to restore it to its former glory.',
      event: {
        location: shugouChasmName,
        steps: [
          {
            kind: 'text',
            text: 'Returning to the site of the sanctuary deep within the chasm, you set to work. First, you reinforce the collapsed walls with depths-infused metals, rebuilding its structure and bracing the stone that make up its outer shell.',
          },
          {
            kind: 'removeItem',
            item: {
              name: zongshiIngot.name,
            },
            amount: '20',
          },
          {
            kind: 'text',
            text: 'With the outer frame ready, you set to restoring the formations. The globule of shadow-qi sears the paths into the new-metals, and the spirit cores placed at each focal point flood it with pulses of new power.',
          },
          {
            kind: 'removeItem',
            item: {
              name: yinyingGlobule.name,
            },
            amount: '1',
          },
          {
            kind: 'removeItem',
            item: {
              name: spiritCoreMap.coreFormation.name,
            },
            amount: '5',
          },
          {
            kind: 'text',
            text: 'As soon as the formation flickers back to life, you feel the pressure ease. Breathing your first unrestricted breath in days, you set to work turning the interior of the empty box into a home. Silks and furs quickly cover the stone, and the sanctuary is reborn.',
          },
          {
            kind: 'removeItem',
            item: {
              name: gravitysilk.name,
            },
            amount: '3',
          },
          {
            kind: 'removeItem',
            item: {
              name: thickFur.name,
            },
            amount: '20',
          },
          {
            kind: 'text',
            text: 'Then, finally, it is complete. A sanctuary within the chasm, a place of peace and quiet in the midst of chaos. You have done well.',
          },
          {
            kind: 'flag',
            flag: chasmHomeQuestComplete,
            value: '1',
            global: true,
          },
        ],
      },
    },
  ],
  rewards: [],
};
