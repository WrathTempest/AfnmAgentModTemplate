import { describe, expect, it } from 'vitest';
import type { NeutralCharacterDefinition, TalkCharacterInteraction } from '../../types/character';
import type { EventStep } from '../../types/event';
import { evalExp } from '../../util/evalExpNoFloor';
import { forgeSpirit } from './forgeSpirit';
import {
  forgelordsWorkshopQuest4,
  spiritCoreGiven,
  spiritCoreIIGiven,
  spiritCoreIIIGiven,
  wastelandIngotQuestOffered,
} from '../quests/forgelordsWorkshop';
import { vaultDiscovered, vaultRepaired } from '../quests/questFlags';

const getDefinition = (condition: string): NeutralCharacterDefinition => {
  const definition = forgeSpirit.definitions.find(
    (entry) => entry.condition === condition && entry.kind === 'neutral',
  );
  if (!definition || definition.kind !== 'neutral') {
    throw new Error(`Forge Spirit definition not found for condition ${condition}`);
  }
  return definition;
};

const getMatchingTalk = (
  definition: NeutralCharacterDefinition,
  flags: Record<string, number>,
): TalkCharacterInteraction | undefined =>
  definition.talkInteraction?.findLast((interaction) => evalExp(interaction.condition, flags));

const baseFlags = (overrides: Record<string, number> = {}): Record<string, number> => ({
  [spiritCoreGiven]: 1,
  [spiritCoreIIGiven]: 1,
  [spiritCoreIIIGiven]: 1,
  [vaultDiscovered]: 1,
  [vaultRepaired]: 0,
  ...overrides,
});

const grantsWastelandIngotQuest = (talk: TalkCharacterInteraction | undefined): boolean =>
  talk?.event.some(
    (step) => step.kind === 'quest' && step.quest === forgelordsWorkshopQuest4.name,
  ) ?? false;

const hasNormalOfferMarker = (steps: EventStep[]): boolean => {
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index];
    const nextStep = steps[index + 1];
    if (
      step.kind === 'quest' &&
      step.quest === forgelordsWorkshopQuest4.name &&
      nextStep?.kind === 'flag' &&
      nextStep.flag === wastelandIngotQuestOffered &&
      nextStep.value === '1'
    ) {
      return true;
    }
    if (
      step.kind === 'choice' &&
      step.choices.some((choice) => hasNormalOfferMarker(choice.children))
    ) {
      return true;
    }
  }
  return false;
};

describe("Forge Spirit's Footsteps IV recovery", () => {
  it('offers Footsteps IV when all cores and the Northern Wastes vault are complete', () => {
    const definition = getDefinition(spiritCoreIIIGiven);
    const talk = getMatchingTalk(definition, baseFlags());

    expect(talk).toBeDefined();
    expect(grantsWastelandIngotQuest(talk)).toBe(true);
  });

  it('offers Footsteps IV only once after the recovery offer', () => {
    const definition = getDefinition(spiritCoreIIIGiven);
    const talk = getMatchingTalk(definition, baseFlags({ [wastelandIngotQuestOffered]: 1 }));

    expect(talk).toBeDefined();
    expect(grantsWastelandIngotQuest(talk)).toBe(false);
  });

  it('does not offer Footsteps IV after the vault has already been repaired', () => {
    const definition = getDefinition(spiritCoreIIIGiven);
    const talk = getMatchingTalk(definition, baseFlags({ [vaultRepaired]: 1 }));

    expect(talk).toBeDefined();
    expect(grantsWastelandIngotQuest(talk)).toBe(false);
  });

  it('marks the normal core handover offer so it is not mistaken for a recovery case', () => {
    const definition = getDefinition(spiritCoreIIGiven);
    const talk = definition.talkInteraction?.find((interaction) =>
      hasNormalOfferMarker(interaction.event),
    );

    expect(talk).toBeDefined();
  });
});
