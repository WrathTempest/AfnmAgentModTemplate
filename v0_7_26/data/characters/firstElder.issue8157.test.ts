/**
 * Tests for issue #8157: "Talking about tidao after killing her".
 *
 * Background: the First Elder offered a choice ("What does Tidao Feng want from
 * me?") that was always visible once the droplet-techniques talk had been had.
 * Even after the player killed Tidao Feng in the final confrontation, the
 * question remained on the menu, which broke immersion (Tidao Feng is dead,
 * the elder has no reason to keep explaining her).
 *
 * The fix is to add a `showCondition` to the choice that hides it once
 * `tidaoFengDefeated` is set. This test pins that behaviour so future edits
 * cannot quietly drop the guard.
 */

import { describe, it, expect } from 'vitest';
import { firstElder } from './firstElder';
import { tidaoFengDefeated } from '../quests/questFlags';
import { evalExp } from '../../util/evalExpNoFloor';
import type { CharacterDefinition, TalkCharacterInteraction } from '../../types/character';

const TIDAO_CHOICE_TEXT = `"What does Tidao Feng want from me?"`;

const findTidaoTalkInteractions = (): TalkCharacterInteraction[] => {
  const definition: CharacterDefinition = firstElder.definitions[0];
  // talkInteraction only exists on NeutralCharacterDefinition and
  // CompanionCharacterDefinition; the First Elder is a neutral character, but
  // guard explicitly so future refactors can't silently break the test.
  if (definition.kind === 'enemy') return [];
  return definition.talkInteraction ?? [];
};

const findTidaoChoice = (): { showCondition: string } | undefined => {
  const talkInteractions = findTidaoTalkInteractions();

  // The choice lives inside the interaction whose condition is the
  // `dropletTechniquesTalkDone` flag (the one that runs after the droplets
  // tutorial on the First Elder).
  for (const interaction of talkInteractions) {
    if (interaction.condition !== 'dropletTechniquesTalkDone') continue;
    for (const step of interaction.event) {
      if (step.kind !== 'choice') continue;
      for (const choice of step.choices) {
        if (choice.text === TIDAO_CHOICE_TEXT) {
          return { showCondition: choice.showCondition ?? '' };
        }
      }
    }
  }

  return undefined;
};

describe('First Elder Tidao Feng dialogue - issue #8157', () => {
  it('hides the choice once Tidao Feng has been defeated', () => {
    const choice = findTidaoChoice();
    expect(choice, `expected to find choice ${TIDAO_CHOICE_TEXT}`).toBeDefined();

    // The choice must have a showCondition string. Without one the choice is
    // unconditionally visible regardless of the tidaoFengDefeated flag, which
    // is the bug the player reported.
    expect(
      choice!.showCondition,
      'choice must have a showCondition, otherwise it shows up after Tidao Feng is killed',
    ).toBeTruthy();

    // With Tidao Feng alive, the choice should evaluate to truthy (visible).
    const visibleWhenAlive = evalExp(choice!.showCondition, { [tidaoFengDefeated]: 0 });
    expect(visibleWhenAlive, 'choice should be visible while Tidao Feng is alive').toBeTruthy();

    // With Tidao Feng defeated, the choice must evaluate to falsy (hidden).
    const visibleWhenDead = evalExp(choice!.showCondition, { [tidaoFengDefeated]: 1 });
    expect(visibleWhenDead, 'choice should be hidden after Tidao Feng is defeated').toBeFalsy();
  });
});
