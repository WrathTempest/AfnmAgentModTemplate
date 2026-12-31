import { automatedCombatants } from './automatedCombatant';
import { azuriteAutomaton } from './azuriteAutomaton';
import { escapedAutomatons } from './escapedAutomaton';
import { forgelordRemains } from './forgelordRemains';
import { jinshuThug } from './jinshuThug';

export const piLipMonsters = [
  ...escapedAutomatons,
  ...automatedCombatants,
  azuriteAutomaton,
  jinshuThug,
  forgelordRemains,
];
