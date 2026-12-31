import { describe, it, expect } from 'vitest';
import { firstElder } from './firstElder';
import { tidaoFengDefeated, tidaoFengFinalQuestAvailable } from '../quests/questFlags';
import { evalExp } from '../../util/evalExpNoFloor';
import type { CharacterDefinition, TalkCharacterInteraction } from '../../types/character';

const TIDAO_CHOICE_TEXT = `"What does Tidao Feng want from me?"`;

const findTidaoTalkInteractions = (): TalkCharacterInteraction[] => {
  const definition: CharacterDefinition = firstElder.definitions[0];
  if (definition.kind === 'enemy') return [];
  return definition.talkInteraction ?? [];
};

const findTidaoChoice = (): { showCondition: string } | undefined => {
  const talkInteractions = findTidaoTalkInteractions();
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

describe('First Elder Tidao Feng dialogue - issue #9167', () => {
  it('hides the choice once Tidao Feng has been banished but not yet defeated', () => {
    const choice = findTidaoChoice();
    expect(choice).toBeDefined();
    expect(choice!.showCondition, 'choice must have a showCondition').toBeTruthy();
    const visibleAfterBanishment = evalExp(choice!.showCondition, {
      [tidaoFengDefeated]: 0,
      [tidaoFengFinalQuestAvailable]: 1,
    });
    expect(visibleAfterBanishment, 'hidden after banishment but before defeat').toBeFalsy();
  });

  it('still hides the choice after Tidao Feng has been defeated', () => {
    const choice = findTidaoChoice();
    expect(choice).toBeDefined();
    const visibleWhenDefeated = evalExp(choice!.showCondition, {
      [tidaoFengDefeated]: 1,
      [tidaoFengFinalQuestAvailable]: 0,
    });
    expect(visibleWhenDefeated, 'hidden after defeat').toBeFalsy();
  });

  it('shows the choice while Tidao Feng is still a sect member', () => {
    const choice = findTidaoChoice();
    expect(choice).toBeDefined();
    const visibleWhileMember = evalExp(choice!.showCondition, {
      [tidaoFengDefeated]: 0,
      [tidaoFengFinalQuestAvailable]: 0,
    });
    expect(visibleWhileMember, 'visible while still a sect member').toBeTruthy();
  });
});
