import { RootState } from '../../..';
import { LearnNpcStancesStep, ManualItem, ManualStance } from '../../../../types';
import { t, tr } from '../../../../util/translation';
import { characterMap } from '../../../../data/characters/characters';
import { evalExp } from '../../../../util/evalExpNoFloor';
import { StanceRule, StoredRule } from '../../../../types/entity';
import { generateStanceName } from '../../../../util/generateTechniqueName';
import { parseNpcCondition } from '../../../../util/parseNpcCondition';
import { resolveGeneratedSectCharacter } from '../../../../util/sectWorldCharacters';

/**
 * Convert an NPC rotationOverride into a StoredRule for the player manual.
 * Repeatable overrides are skipped (player system doesn't support them).
 */
const convertOverrideToStoredRule = (
  rule: StanceRule,
  overrideIndex: number,
): StoredRule | undefined => {
  if (rule.repeatable) {
    return undefined;
  }

  const condition = rule.condition;

  // No condition or always-true → opener
  if (!condition || condition === '1') {
    return {
      kind: 'opener',
      position: overrideIndex,
    };
  }

  // Parse the condition into a ConditionalStoredRule
  const parsed = parseNpcCondition(condition);
  if (!parsed) {
    return undefined;
  }

  return {
    kind: 'conditional',
    conditions: [parsed],
  };
};

const getStanceNameFromRule = (rule: StanceRule): string | undefined => {
  return rule.kind === 'single' ? rule.stance : rule.stances?.[0];
};

/** Produces a stable content key from a set of manual stances for deduplication. */
const computeManualContentKey = (stances: ManualStance[]): string =>
  stances.map((s) => s.stance.join(',')).join('|');

export const handleLearnNpcStances = (state: RootState, nextEvent: LearnNpcStancesStep) => {
  const character =
    characterMap[nextEvent.characterName] ??
    resolveGeneratedSectCharacter(state.sect, nextEvent.characterName);
  if (!character) {
    return true;
  }

  const characterData = state.characters.characterData[character.name];
  const def = character.definitions[characterData?.defIndex ?? 0];

  const flags = state.gameData.flags;
  const statsEntry = def.stats.findLast((s) => evalExp(s.condition, flags));

  if (!statsEntry || statsEntry.stats.stances.length === 0) {
    return true;
  }

  const manualName = `${character.name}'s Manual`;
  const manualDisplayName = tr("{characterName}'s Manual", {
    characterName: character.displayName ?? character.name,
  });
  // Unique key per character definition variant — prevents same-companion different-realm
  // definitions from overwriting each other.
  const manualId = `${character.name}|${def.realm}|${def.realmProgress}`;

  // Convert NPC stances to ManualStance format
  const manualStances: ManualStance[] = [];

  // Process rotationOverrides (openers / conditionals)
  if (statsEntry.stats.rotationOverrides) {
    statsEntry.stats.rotationOverrides.forEach((override, overrideIndex) => {
      const stance = statsEntry.stats.stances.find((s) => s.name === override.stance);
      if (!stance) return;

      const storedRule = convertOverrideToStoredRule(override, overrideIndex);
      if (!storedRule) return;

      const techniqueNames = stance.techniques.map((tech) => tech.name);
      manualStances.push({
        name: generateStanceName({ name: '', techniques: techniqueNames }),
        stance: techniqueNames,
        stanceRule: storedRule,
      });
    });
  }

  // Process stanceRotation (rotation rules)
  statsEntry.stats.stanceRotation.forEach((rotationRule, rotationIndex) => {
    const stanceName = getStanceNameFromRule(rotationRule);
    if (!stanceName) return;

    const stance = statsEntry.stats.stances.find((s) => s.name === stanceName);
    if (!stance) return;

    const techniqueNames = stance.techniques.map((tech) => tech.name);
    manualStances.push({
      name: generateStanceName({ name: '', techniques: techniqueNames }),
      stance: techniqueNames,
      stanceRule: {
        kind: 'rotation',
        position: rotationIndex,
      },
    });
  });

  if (manualStances.length === 0) {
    return true;
  }

  // Deduplicate by exact variant id or by manual content (technique sequences).
  // Content-based dedup prevents multiple identical manuals from generic NPCs that
  // share the same stances but have different internal name suffixes.
  const contentKey = computeManualContentKey(manualStances);
  const existingManual = (state.player.learnedNpcManuals ?? []).find(
    (m) => m.id === manualId || computeManualContentKey(m.style.stances) === contentKey,
  );
  if (existingManual) {
    return true;
  }

  const manualDescription = character.manualDescription
    ? tr(character.manualDescription)
    : tr('A fighting style learned through sparring with {characterName}.', {
        characterName: character.displayName ?? character.name,
      });

  const npcManual: ManualItem = {
    kind: 'manual',
    id: manualId,
    name: manualName,
    displayName: manualDisplayName,
    description: manualDescription,
    icon: character.portrait,
    stacks: 1,
    rarity: 'qitouched',
    realm: def.realm,
    style: {
      name: `${character.name}'s Style`,
      displayName: tr("{characterName}'s Style", {
        characterName: character.displayName ?? character.name,
      }),
      stances: manualStances,
    },
  };

  // Always add as a new entry — deduplication above ensures no exact duplicates
  state.player.learnedNpcManuals = [...(state.player.learnedNpcManuals ?? []), npcManual];
  state.player.knownManuals = [...state.player.knownManuals, { name: manualId }];

  state.gameEvent.textHistory.push({
    text: t('You learned <gold>{manual}</gold>.', { manual: manualDisplayName }),
    sfx: 'Learn',
  });

  return false;
};
