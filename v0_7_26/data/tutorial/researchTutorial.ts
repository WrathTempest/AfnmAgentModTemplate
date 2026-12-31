import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import { researchMaterials, researchQueue } from './tutorialIds';

export const researchTutorial: Tutorial = {
  name: 'researchTutorial',
  autoStart: true,
  contexts: [tutorialContexts.research],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the Vault of Infinite Reflections. Here you can research the recipes that could be produced from an item, uncovering secrets that would otherwise be hidden.',
    },
    {
      kind: 'describe',
      elementId: researchMaterials,
      description:
        'These are the materials you hold that still have recipes to uncover. Drag one onto the queue, or click it to add it to the end. The vault keeps hold of the material and returns it once the last recipe is uncovered.',
    },
    {
      kind: 'describe',
      elementId: researchQueue,
      description:
        'The queue runs left to right, and only the first entry is being studied. Each material is followed by one tile per recipe it can unveil. Drag an entry to reorder it, or drag it out of the row to withdraw the material.',
    },
    {
      kind: 'describe',
      elementId: researchQueue,
      description:
        'A tile that turns gold has been uncovered and is waiting for you. Click it, or use the Unveil Discoveries button, to see what the vault found.',
    },
    {
      kind: 'general',
      description:
        'The circles above the queue are the vault formation glyphs, one per harmony you have been taught. Each one completed will speed up research by 30%.',
    },
    {
      kind: 'general',
      description:
        'Experiment, research, and discover recipes that can elevate yourself to even more powerful heights.',
    },
  ],
};
