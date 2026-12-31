import type { CurrentCombatState } from '../types/combat';
import type { CombatEntity } from '../types/entity';

/** Replay has captured these messages by the time the screen commits the step. */
export function clearCombatMessages(entity?: CombatEntity): void {
  if (!entity) return;
  if (entity.messages.length) entity.messages = [];
  entity.party?.forEach(clearCombatMessages);
}

/**
 * Throws away the render-only output a round produced: the combat log, and the
 * floating messages and animation cues queued on every entity, party member,
 * artefact and buff.
 *
 * CombatScreen drains all of this after each state update (it turns the entries
 * into React state and clears the arrays), so in a played fight these buffers only
 * ever hold one update's worth. A headless simulation has no screen, so nothing
 * emptied them: a 25-round tournament side match ended up carrying about 7,000 log
 * entries, and `cloneCombatState` copies every one of those arrays once per round,
 * so both the memory and the copying grew with the length of the fight. Nothing
 * reads any of it (only the player's own VictoryDialog analyses a log, from the
 * copy CombatScreen kept), so a headless caller drops it at each round boundary.
 *
 * Messages and animations are deliberately excluded from combat's dev-mode freeze
 * (see mutateCombatEntity), so they can be reassigned directly.
 */
const dropEntityRenderOutput = (entity: CombatEntity | undefined): void => {
  if (!entity) return;

  entity.messages = [];
  entity.animations = [];
  entity.vfxCues = undefined;

  for (const artefact of entity.artefacts) {
    if (artefact.animations?.length) artefact.animations = [];
  }
  for (const buff of entity.buffs) {
    if (buff.combatImage?.animations?.length) buff.combatImage.animations = [];
  }
  for (const member of entity.party ?? []) {
    dropEntityRenderOutput(member);
  }
};

/** Empties every render-only buffer on the state. Call at a round boundary. */
export const dropRenderOutput = (state: CurrentCombatState): void => {
  state.combatLog = [];
  dropEntityRenderOutput(state.playerState);
  dropEntityRenderOutput(state.enemyState);
};
