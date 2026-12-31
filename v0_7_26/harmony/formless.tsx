import { harmonyStatTables } from './statTables';
import { AllInclusive } from '@mui/icons-material';
import { HarmonyTypeConfig } from '../types/crafting';
import { pathOfSublimeCraftingComplete } from '../data/quests/pathOfSublimeCrafting';

/** The fixed Harmony Formless Way holds, at craft start and after every action. */
const FORMLESS_HARMONY = 33;

// Formless Way runs no player-driven minigame: Harmony is not yours to steer, it
// simply holds at a fixed value (FORMLESS_HARMONY) for the whole craft. Its only
// other difference is a deliberately high complexity multiplier, letting players
// run their normal crafting builds and still produce a sublime output.
export const formlessHarmony: HarmonyTypeConfig = {
  name: 'Formless Way',
  description: `Requires <num>50%</num> more <name>Completion</name> and <name>Perfection</name>.`,
  shortDescription:
    'Craft freely with your usual techniques, holding to no set pattern but meeting a far steeper demand on completion and perfection.',
  processEffect: (_harmonyData, _technique, progressState) => {
    progressState.harmony = FORMLESS_HARMONY;
  },
  initEffect: () => {},
  renderComponent: () => null,
  icon: AllInclusive,
  iconColour: 'rgb(152, 255, 255)',
  iconBorderColour: 'rgb(28, 175, 185)',
  complexityMultiplier: 1.5,
  startingHarmony: FORMLESS_HARMONY,
  unlockFlag: pathOfSublimeCraftingComplete,
  statTable: harmonyStatTables.formless,
};
