import { Buff, FormationCombatImage } from '../../types/buff';

/**
 * How many orbiting icons a single formation-positioned buff should render, plus
 * how much it should contribute to the formation's total-stack counter used for
 * animation spacing.
 *
 * `showSingleInstance` means "one icon per buff instance regardless of stack
 * count", used by Meteor, Blood Echo, etc. The icon must still depend on the
 * buff being live, so a 0-stack (or undefined-stack) instance contributes 0
 * icons instead of 1. Without that clamp a buff that briefly hits 0 stacks
 * before the combat pipeline removes it (see Meteor's onRoundEffects: damage,
 * negate, then +1 re-summon) keeps its VFX in the DOM while the buff bar
 * correctly hides the zero-stack entry, and the meteor appears to linger after
 * it has already fallen (issue #6661).
 */
export const formationIconCount = (buff: Buff): number => {
  const combatImage = buff.combatImage as FormationCombatImage | undefined;
  if (combatImage?.position !== 'formation') {
    return 0;
  }
  if (combatImage.showSingleInstance) {
    return buff.stacks > 0 ? 1 : 0;
  }
  return Math.max(0, buff.stacks ?? 0);
};
