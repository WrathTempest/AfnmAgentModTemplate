import { CraftingCharacterInteraction } from '../../../../types/character';
import { feiNaLiName, feiNaLiStarsStudied } from '../feiNaLiFlags';

/**
 * Fei Na Li crafts a recipe the player already knows, using her own craft skill. Her
 * craft power is not fixed by realm: it grows as she studies and takes apart quality
 * gear through her "Study a Garment" service, at 30% of the total quality stars she has
 * broken down (evalExp floors the result). She begins at 0, knowing the work but with
 * nothing studied yet.
 */
export const feiNaLiCraftingInteraction: CraftingCharacterInteraction = {
  condition: '1',
  itemKinds: [
    'clothing',
    'talisman',
    'artefact',
    'cauldron',
    'pill',
    'breakthrough',
    'recuperation',
    'pillar_shard',
    'mount',
    'mystical_key',
    'material',
    'formation',
    'flare',
    'elixir',
    'concoction',
    'consumable',
    'device',
  ],
  craftingPower: `${feiNaLiStarsStudied} * 0.3`,
  introSteps: [
    {
      kind: 'speech',
      character: feiNaLiName,
      text: `"Show me a recipe you know and I'll make it with you. My hands were shaped to craft, so I can manage most things. I go slow and check everything twice."`,
    },
  ],
  exitSteps: [
    {
      kind: 'speech',
      character: feiNaLiName,
      text: `"Bring me the hard pieces when you find them. Anything worn or woven, that's the work I'm best at."`,
    },
  ],
};
