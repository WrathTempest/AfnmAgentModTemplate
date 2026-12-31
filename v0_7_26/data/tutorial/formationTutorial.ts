import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import {
  formationGrid,
  formationRequirements,
  formationFixedNodes,
  formationNodeList,
  formationSidepanel,
} from './tutorialIds';

export const formationTutorial: Tutorial = {
  name: 'formationTutorial',
  autoStart: true,
  contexts: [tutorialContexts.formation],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'Welcome to Formations! Here you can manipulate qi to activate all manner of effects.',
    },
    {
      kind: 'describe',
      elementId: formationGrid,
      description:
        'This is the formation grid. Here you will place the components of your formation. Each formation has a unique grid layout, and may have some pre-placed nodes that you must build around.',
    },
    {
      kind: 'describe',
      elementId: formationRequirements,
      description:
        'Here you can see the glyphs that must be activated to complete the formation. You can do this by connecting qi beams with a sufficient power to them. Each glyph has a different requirement for activation, so be sure to hover over it to check these out before you start placing nodes.',
    },
    {
      kind: 'describe',
      elementId: formationFixedNodes,
      description:
        'The square nodes on the grid are the fixed nodes of the formation. You cannot move or remove these nodes, so plan your placement around them. Only the circular nodes can be placed and moved.',
    },
    {
      kind: 'describe',
      elementId: formationNodeList,
      description:
        'These are your available placeable formation nodes, organized by type. Sources generate qi, Nodes channel and redirect qi, and Glyphs consume qi. Each formation will have a unique set of available nodes.',
    },
    {
      kind: 'describe',
      elementId: formationNodeList,
      description:
        'Click on a node to lift it, then click on an empty circular grid tile to place it. When holding a node, you can rotate it by right-clicking or it will auto-rotate when placed over existing qi beams.',
    },
    {
      kind: 'describe',
      elementId: formationGrid,
      description:
        'Nodes connect through beams of qi. Each node shows arrows for inputs and outputs, plus the beam strength required for activation. Beams cannot exceed a power of 9.',
    },
    {
      kind: 'describe',
      elementId: formationSidepanel,
      description:
        'Once you have activated all the required glyphs, you can inscribe the formation to complete it.',
    },
  ],
};
