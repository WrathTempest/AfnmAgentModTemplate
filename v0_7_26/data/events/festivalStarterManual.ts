import type { ChoiceStepChoice } from '../../types/event';
import { advancingFistManual } from '../manuals/tutorialManuals/advancingFist';
import { twistedThornsManual } from '../manuals/tutorialManuals/twistedThorns';
import { suddenSquallManual } from '../manuals/tutorialManuals/suddenSquall';
import { lunarEmbraceManual } from '../manuals/tutorialManuals/lunarEmbrace';
import { reAbsorbManual } from '../manuals/tutorialManuals/reAbsorb';
import { dancingArmamentManual } from '../manuals/tutorialManuals/dancingArmament';

const starterManualChoices: ChoiceStepChoice[] = [
  {
    text: `Fist: ${advancingFistManual.name}`,
    children: [{ kind: 'addManual', manual: advancingFistManual.name }],
  },
  {
    text: `Blossom: ${twistedThornsManual.name}`,
    children: [{ kind: 'addManual', manual: twistedThornsManual.name }],
  },
  {
    text: `Cloud: ${suddenSquallManual.name}`,
    children: [{ kind: 'addManual', manual: suddenSquallManual.name }],
  },
  {
    text: `Celestial: ${lunarEmbraceManual.name}`,
    children: [{ kind: 'addManual', manual: lunarEmbraceManual.name }],
  },
  {
    text: `Blood: ${reAbsorbManual.name}`,
    children: [{ kind: 'addManual', manual: reAbsorbManual.name }],
  },
  {
    text: `Weapon: ${dancingArmamentManual.name}`,
    children: [{ kind: 'addManual', manual: dancingArmamentManual.name }],
  },
];

const starterManualRoll = 'openingStarterManualRoll';

export const festivalStarterManualChoices: ChoiceStepChoice[] = [
  ...starterManualChoices,
  {
    text: 'Pick one at random',
    children: [
      {
        kind: 'flag',
        flag: starterManualRoll,
        value: `${starterManualChoices.length} * {rng}`,
        global: false,
      },
      {
        kind: 'conditional',
        branches: starterManualChoices.map(({ children }, index) => ({
          condition:
            index === starterManualChoices.length - 1
              ? '1'
              : `${starterManualRoll} == ${index}`,
          children,
        })),
      },
    ],
  },
];
