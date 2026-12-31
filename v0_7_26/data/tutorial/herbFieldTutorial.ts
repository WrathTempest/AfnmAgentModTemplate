import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  herbGardenGrid,
  harvestButton,
  plantButton,
  devicesTab,
  realmFilter,
  cropListGrid,
  expandGardenButton,
  currentHarvestSection,
  deviceListGrid,
} from './tutorialIds';

export const herbFieldTutorial: Tutorial = {
  name: 'herbGardenTutorial',
  autoStart: true,
  contexts: [tutorialContexts.herbGarden],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is your herb garden. Here you can grow spiritual herbs to support your cultivation.',
    },
    {
      kind: 'describe',
      elementId: herbGardenGrid,
      description:
        'Each square is a plot where you can plant a single crop. You start with a small garden, but can expand it later.',
    },
    {
      kind: 'click',
      elementId: plantButton,
      description: 'Click here to see what you can plant.',
    },
    {
      kind: 'describe',
      elementId: cropListGrid,
      description:
        'Each crop shows two soil condition icons. The orange icon with a minus shows what condition this crop needs. The green icon with a plus shows what condition this crop produces.',
    },
    {
      kind: 'general',
      description:
        'A crop can only grow if it is planted next to another crop that produces the condition it needs. For example, a crop requiring Vita must be adjacent to a crop producing Vita.',
    },
    {
      kind: 'general',
      description:
        'To plant a crop, select it from the list and then click to place it in an empty plot. If no adjacent crop is producing the required condition, that crop cannot grow yet.',
    },
    {
      kind: 'describe',
      elementId: realmFilter,
      description:
        'You can filter the crop list by realm. Higher realm crops are more valuable but require rarer conditions.',
    },
    {
      kind: 'click',
      elementId: devicesTab,
      description: 'Now check the Devices tab.',
    },
    {
      kind: 'describe',
      elementId: deviceListGrid,
      description:
        'Devices can be placed on any plot, just like a crop. When you hover over a device on the grid, you will see its area of effect highlighted.',
    },
    {
      kind: 'general',
      description:
        'Different devices provide different benefits. Some accelerate crop growth. Others increase harvest yields. Harvesters automatically collect mature crops nearby and store them internally.',
    },
    {
      kind: 'general',
      description:
        'Each device affects all eight plots adjacent to it. Check the tooltip on each device to see what it does.',
    },
    {
      kind: 'click',
      elementId: plantButton,
      description: 'Return to harvest mode.',
    },
    {
      kind: 'describe',
      elementId: currentHarvestSection,
      description:
        'This panel shows all mature crops ready to collect. The future harvest section below shows crops still growing.',
    },
    {
      kind: 'describe',
      elementId: harvestButton,
      description:
        'Click this button to harvest everything at once. Harvested crops are automatically replanted at zero growth, so they begin growing again immediately.',
    },
    {
      kind: 'describe',
      elementId: expandGardenButton,
      description:
        'When you have enough resources, use this button to expand your garden. Each upgrade adds one row and one column of new plots.',
    },
    {
      kind: 'general',
      description:
        'With patience and planning, even a modest garden can yield the rare herbs needed for your path to immortality.',
    },
  ],
};
