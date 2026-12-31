import { getEquippedFlames, flameEquipment } from '../util/equippedFlames';
import { getVariablesFromEntity } from '../util/getVariablesFromEntity';
import { getCraftingVariables } from '../util/craftingUtils';
import { screenTooltipRows } from './gameTooltips';
import { mechanics } from './gameMechanics';
import { currentScreenText } from './gameSurface';
import type { RootState } from '../store';
import { pageGameData, type GameQuery, type GameMcpReply } from '../../shared/gameMcp';
import { itemMap } from '../data/items/items';
import { questMap } from '../data/quests/quests';
import { getCurrentCombatState, getCurrentCombatLog } from '../mod/combatStateRegistry';
import { createPlayerCombatPreview } from '../util/createPlayerCombatEntity';
import { getKnownTechniquePreview } from '../util/techniqueFromKnown';
import { craftingTechniqueFromKnown } from '../util/craftingTechniqueFromKnown';
import { determineCurrentScreen } from '../util/determineCurrentScreen';
import { t } from '../util/translation';
import { getItemKey } from '../util/itemMatching';
import { configurationLimits, stanceConstraints } from './configurationContext';
import {
  enemyRealmConditionOptions,
  getRulePreviewText,
  isPercentageCondition,
} from '../util/storedRuleUtils';
import type { CombatEntity } from '../types/entity';
import type { Translatable } from '../types/translatable';
import { waitAction } from '../data/crafting/waitAction';
import { resolveHistoryText } from '../util/eventHistoryText';
import { compactCraftState, readActiveCraft } from './craftingState';
import { getLastCombatSummary } from './combatSummary';
import { getEquippedAttunements } from '../util/attunements';
import { applyTechniqueAttunements } from '../util/techniqueFromKnown';

const inventoryBags: ('items' | 'storage')[] = ['items', 'storage'];

export interface GameDataRow {
  id: string;
  summary: Record<string, unknown>;
  details: () => Record<string, unknown>;
  searchText?: string;
}
export const plainGameText = (text: Translatable | undefined): string =>
  text === undefined
    ? ''
    : t(text)
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

/** Filter summaries before expanding details. Lists never return recursive definitions. */
export function queryGameRows(rows: GameDataRow[], query: GameQuery): GameMcpReply {
  const terms = query.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (query.id !== undefined) {
    const row = rows.find((entry) => entry.id === query.id);
    if (!row)
      return {
        text: JSON.stringify({
          error: 'unknown_id',
          section: query.section,
          id: query.id,
          hint: 'Search this section for a current ID.',
        }),
        isError: true,
      };
    const expandedQuery =
      query.section === 'skills' && query.offset === 0 ? { ...query, limit: 25 } : query;
    return pageGameData({ id: row.id, ...row.details() }, expandedQuery);
  }
  if (query.path.length)
    return { text: 'Select an id before requesting a detail path.', isError: true };
  const matches = rows.filter((row) => {
    const text =
      `${row.id} ${JSON.stringify(row.summary)} ${row.searchText ?? ''}`.toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  });
  return pageGameData(
    matches.map((row, index) => ({
      id: row.id,
      ...(query.detail && index >= query.offset && index < query.offset + query.limit
        ? row.details()
        : row.summary),
    })),
    query,
  );
}

function effectSearchText(value: unknown): string {
  const words = new Set<string>();
  const visited = new WeakSet<object>();
  let remaining = 400;
  const visit = (entry: unknown, depth: number) => {
    if (!entry || typeof entry !== 'object' || depth > 8 || remaining-- <= 0 || visited.has(entry))
      return;
    visited.add(entry);
    for (const [key, child] of Object.entries(entry)) {
      words.add(key);
      if (typeof child === 'string') words.add(child);
      else if (typeof child === 'object') visit(child, depth + 1);
    }
  };
  visit(value, 0);
  return [...words].join(' ');
}
function combatant(entity: CombatEntity | undefined, detail: boolean, opponent?: CombatEntity) {
  if (!entity) return null;
  const variables = detail ? getVariablesFromEntity(entity, opponent) : undefined;
  return {
    name: entity.name,
    stats: entity.stats,
    realm: entity.realm,
    realmProgress: entity.realmProgress,
    stance: {
      name: entity.stance.name,
      techniques: entity.stance.techniques.map((technique) => ({
        name: technique.name,
        ...(detail ? mechanics(technique) : {}),
      })),
    },
    buffs: entity.buffs.map((buff, index) => ({
      id: index,
      name: buff.name,
      stacks: buff.stacks,
      ...(detail
        ? {
            mechanics: Object.fromEntries(
              Object.entries(buff).filter(
                ([key]) => !['applicationEntity', 'vfxState'].includes(key),
              ),
            ),
          }
        : {}),
    })),
    ...(detail
      ? {
          effectiveStats: Object.fromEntries(
            Object.keys(entity.stats).map((key) => [key, variables?.get(key)]),
          ),
          stanceRotation: entity.stanceRotation,
          rotationOverrides: entity.rotationOverrides,
          stanceRotationIndex: entity.stanceRotationIndex,
          effectTracking: entity.effectTracking,
        }
      : {}),
  };
}

export function readGameState(state: RootState, query: GameQuery): GameMcpReply {
  const player = state.player.player;
  const screen = determineCurrentScreen(state);
  const collection = (rows: GameDataRow[]) => queryGameRows(rows, query);
  const data = (value: unknown) => pageGameData(value, query);
  switch (query.section) {
    case 'overview':
      return data({
        name: `${player.forename} ${player.surname}`.trim(),
        realm: player.realm,
        progress: player.realmProgress,
        screen,
        location: state.location.current,
        date: { year: state.calendar.year, month: state.calendar.month, day: state.calendar.day },
        resources: {
          hp: player.hp,
          qi: player.qi,
          money: state.inventory.money,
          favour: state.inventory.favour,
        },
        counts: {
          inventory: state.inventory.items.length,
          recipes: state.inventory.recipes.length,
          skills: player.knownTechniques.length,
          quests: state.quests.quests.length,
        },
        configuration: configurationLimits(state),
        help: 'Search a section with query. Lists are summaries. Use id for details, then path to expand omitted fields. Discover current screen operations with get_screen_flows, inspect an id with detail=true, then submit a complete decision with perform_screen_flow. Configuration and screen-flow tools support dryRun.',
      });
    case 'character':
      return data({
        name: `${player.forename} ${player.surname}`.trim(),
        realm: player.realm,
        realmProgress: player.realmProgress,
        hp: player.hp,
        qi: player.qi,
        physicalStats: player.physicalStats,
        socialStats: player.socialStats,
        affinities: player.affinities,
        ...(query.detail
          ? {
              calculatedStats: createPlayerCombatPreview(
                player,
                state.breakthrough,
                state.gameData.flags,
              ).stats,
              equipment: {
                clothing: player.clothing,
                talismans: player.talismans,
                artefacts: player.artefacts,
                mount: player.mount,
                cauldron: player.cauldron,
                ...flameEquipment(getEquippedFlames(player)),
              },
            }
          : {}),
      });
    case 'cultivation': {
      const breakthrough = state.breakthrough;
      return data({
        realm: player.realm,
        progress: player.realmProgress,
        qi: player.qi,
        mundane: breakthrough.mundane,
        bodyForging: breakthrough.bodyForging,
        meridianOpening: breakthrough.meridianOpening,
        greaterMeridianOpening: breakthrough.greaterMeridianOpening,
        qiCondensation: breakthrough.qiCondensation,
        coreFormation: breakthrough.coreFormation,
        pillarCreation: breakthrough.pillarCreation,
        previous: breakthrough.previous,
        bottleneck: breakthrough.bottleneck,
      });
    }
    case 'innerWorld': {
      const world = state.breakthrough.lifeFlourishing;
      return data(
        world
          ? {
              worldAspectId: world.worldAspectId,
              slottedAspectIds: world.slottedAspectIds,
              unlockedMinorAspectIds: world.unlockedMinorAspectIds,
              firmamentProgress: world.firmamentProgress,
              lifeformRealm: world.lifeformRealm,
              lifeformRealmStep: world.lifeformRealmStep,
              incursions: world.activeIncursions,
              pendingEssences: world.pendingEssences,
              essenceTiersUnlocked: world.essenceTiersUnlocked,
              unlockedSpecies: world.unlockedSpecies,
              figments: world.storedFigments,
              evokedFigmentId: world.evokedFigmentId,
              manifestation: world.manifestation,
              figmentUpgrades: world.figmentUpgrades,
              pendingReward: world.pendingFigmentUpgrade,
              queuedRewards: world.pendingFigmentUpgradeQueue,
              reductionMonths: world.firmamentReductionMonths,
              autoLull: world.firmamentLullAuto,
            }
          : { active: false },
      );
    }
    case 'expedition': {
      const expedition = state.expedition;
      return data({
        active: !!expedition.name,
        name: expedition.name,
        startDate: expedition.startDate,
        current: expedition.current,
        explored: expedition.explored,
        instability: expedition.instability,
        team: expedition.team,
        foundItems: expedition.foundItems,
        extractedItems: expedition.extractedItems,
        playerShare: expedition.playerShare,
        teamPoints: expedition.teamPoints,
        finished: expedition.finishExpedition,
        failed: expedition.failedExpedition,
      });
    }
    case 'sect':
      return data({
        rank: state.sect.rank,
        services: state.sect.services,
        serviceHistory: state.sect.serviceHistory,
        disciples: state.sect.disciples.map((disciple) => ({
          id: disciple.id,
          name: `${disciple.surname} ${disciple.forename}`,
          rank: disciple.rank,
          realm: disciple.realm,
          progress: disciple.realmProgress,
          school: disciple.school,
          ...(query.detail
            ? { guidance: disciple.guidance }
            : {}),
        })),
      });
    case 'inventory':
      return collection(
        inventoryBags.flatMap((bag) =>
          state.inventory[bag].map((item) => {
            const definition = itemMap[item.name];
            const summary = {
              name: item.name,
              label: plainGameText(definition?.displayName ?? item.name),
              bag,
              quantity: item.stacks,
              kind: definition?.kind,
              realm: definition?.realm,
              rarity: definition?.rarity,
            };
            return {
              id: `${bag}:${getItemKey(item)}`,
              summary,
              searchText: plainGameText(definition?.description),
              details: () => ({
                ...summary,
                properties: item,
                description: plainGameText(definition?.description),
                ...(definition ? mechanics(definition) : {}),
              }),
            };
          }),
        ),
      );
    case 'recipes':
      return collection(
        state.inventory.recipes.map((known) => {
          const recipe = itemMap[known.name];
          const summary = {
            name: known.name,
            realm: recipe?.realm,
            basicDone: known.basicDone,
            perfectDone: known.perfectDone,
            sublimeDone: known.sublimeDone ?? false,
          };
          return {
            id: known.name,
            summary,
            details: () => ({
              ...summary,
              records: known,
              ...(recipe?.kind === 'recipe'
                ? {
                    difficulty: recipe.difficulty,
                    ingredients: recipe.ingredients.map(({ item, quantity }) => ({
                      name: item.name,
                      quantity,
                      owned: state.inventory.items
                        .filter((entry) => entry.name === item.name)
                        .reduce((sum, entry) => sum + entry.stacks, 0),
                    })),
                    results: {
                      basic: recipe.baseItem.name,
                      perfect: recipe.perfectItem.name,
                      sublime: recipe.sublimeItem?.name,
                    },
                    description: plainGameText(recipe.description),
                  }
                : {}),
            }),
          };
        }),
      );
    case 'skills':
      return collection(
        player.knownTechniques.map((known) => {
          const technique = getKnownTechniquePreview(known);
          const summary = {
            name: known.name,
            label: plainGameText(technique.displayName ?? known.name),
            school: technique.type,
            realm: technique.realm,
            maxInstances: technique.stanceRestriction ? 1 : (technique.maxInstances ?? 3),
            restriction: technique.stanceRestriction,
            effects: [...new Set(technique.effects.map((effect) => effect.kind))],
          };
          return {
            id: known.name,
            summary,
            searchText: `${plainGameText(technique.tooltip)} ${effectSearchText({
              effects: technique.effects,
              triggeredEffects: technique.triggeredEffects,
              costs: technique.costs,
              itemCosts: technique.itemCosts,
              dropletCost: technique.dropletCost,
              requirements: technique.requirements,
            })}`,
            details: () => {
              const attunements = getEquippedAttunements(player);
              const activeAttunement = attunements.find(
                (entry) => entry.technique === technique.name,
              );
              const effectiveTechnique = applyTechniqueAttunements(technique, attunements);
              return {
                ...summary,
                costs: technique.costs,
                itemCosts: technique.itemCosts,
                dropletCost: technique.dropletCost,
                requirements: technique.requirements,
                mastery: known.mastery,
                enhancement: known.enhancement,
                ...mechanics(technique),
                ...(activeAttunement
                  ? {
                      effective: mechanics(effectiveTechnique),
                      activeAttunement: activeAttunement.mastery,
                    }
                  : {}),
              };
            },
          };
        }),
      );
    case 'craftingSkills':
      return collection(
        player.craftingTechniques.map((known) => {
          const technique = craftingTechniqueFromKnown(known);
          const summary = {
            name: known.technique,
            loadoutEligible: known.technique !== waitAction.name,
            type: technique.type,
            realm: technique.realm,
            poolCost: technique.poolCost,
            stabilityCost: technique.stabilityCost,
            successChance: technique.successChance,
            cooldown: technique.cooldown,
          };
          return {
            id: known.technique,
            summary,
            searchText: `${plainGameText(technique.tooltip)} ${effectSearchText(technique.effects)}`,
            details: () => ({ ...summary, mastery: known.mastery, ...mechanics(technique) }),
          };
        }),
      );
    case 'stances': {
      const limits = configurationLimits(state);
      return data({
        revision: limits.combatRevision,
        limits: { stances: limits.maxStances, slots: limits.techniqueSlots },
        name: player.currentStyle?.name,
        activeStyleId: player.currentStyle?.id,
        styles: (player.storedStyles ?? [])
          .concat(
            player.currentStyle &&
              !(player.storedStyles ?? []).some((style) => style.id === player.currentStyle?.id)
              ? [player.currentStyle]
              : [],
          )
          .map((style) => ({
            id: style.id,
            name: style.name,
            stanceCount: style.stances.length,
            active: style.id === player.currentStyle?.id,
          })),
        stances: player.stances.map((stance, index) => ({
          index,
          ...stance,
          ruleDescription: stance.stanceRule
            ? getRulePreviewText(stance.stanceRule)
            : 'Manual selection',
        })),
        cycles: player.currentStyle?.conditionalCycles ?? [],
        rules:
          'Positions are zero-based. AND joins blocks whose conditions use OR. OR joins blocks whose conditions use AND. Empty technique slots resolve to Wait. null stanceRule means manual selection only.',
      });
    }
    case 'stanceConditions':
      return collection(
        [...stanceConstraints(state, player.stances).conditions].map((condition) => {
          const summary = {
            condition,
            unit: isPercentageCondition(condition)
              ? 'percent'
              : condition === 'Enemy Realm'
                ? 'realm index (-1=current)'
                : 'value',
          };
          return {
            id: condition,
            summary,
            details: () => ({
              ...summary,
              ...(condition === 'Enemy Realm' ? { values: enemyRealmConditionOptions() } : {}),
            }),
          };
        }),
      );
    case 'craftingLoadout': {
      const limits = configurationLimits(state);
      return data({
        revision: limits.craftingRevision,
        slots: limits.craftingSlots,
        name: player.currentCraftingLoadout?.name,
        techniques: player.craftingLoadout,
      });
    }
    case 'quests':
      return collection(
        state.quests.quests.map((quest) => {
          const definition = questMap[quest.name];
          const summary = {
            name: quest.name,
            category: definition?.category,
            completedSteps: quest.completed.length,
            seenUpTo: quest.seenUpTo,
            deadlineMonth: quest.deadlineMonth,
          };
          return {
            id: quest.name,
            summary,
            searchText: plainGameText(definition?.description),
            details: () => ({
              ...summary,
              description: plainGameText(definition?.description),
              steps: definition?.steps.slice(0, quest.seenUpTo + 1).map((step, index) => ({
                index,
                kind: step.kind,
                hint: plainGameText(step.hint),
                completed: quest.completed.includes(index),
              })),
            }),
          };
        }),
      );
    case 'calendar':
      return collection(
        state.calendar.events.map((event) => {
          const summary = {
            name: event.name,
            year: event.year,
            month: event.month,
            location: event.location,
            recurrenceYears: event.recurrenceYears,
          };
          return {
            id: `${event.name}:${event.year}:${event.month}`,
            summary,
            details: () => ({ ...summary, condition: event.condition, realm: event.realm }),
          };
        }),
      );
    case 'combat': {
      const combat = screen === 'combat' ? getCurrentCombatState() : undefined;
      return data(
        combat
          ? {
              round: combat.roundNum,
              result: combat.combatState,
              player: combatant(combat.playerState, query.detail, combat.enemyState),
              enemy: combatant(combat.enemyState, query.detail, combat.playerState),
              logEntries: getCurrentCombatLog().length,
            }
          : { active: false },
      );
    }
    case 'combatLog':
      return collection(
        Array.from(screen === 'combat' ? getCurrentCombatLog() : [], (entry, index) => {
          const summary = {
            index,
            entity: entry.entity,
            message: plainGameText(entry.message),
            failed: entry.meta?.failed,
          };
          return {
            id: String(index),
            summary,
            details: () => ({ ...summary, effects: entry.effects, meta: entry.meta }),
          };
        }).reverse(),
      );
    case 'combatSummary':
      return data(getLastCombatSummary() ?? { available: false });
    case 'crafting': {
      if (query.compact) {
        const craft = readActiveCraft(state);
        return data({ active: screen === 'crafting', ...(craft && compactCraftState(craft)) });
      }
      const progress = state.crafting.progressState;
      return data({
        active: screen === 'crafting',
        recipe: state.crafting.recipe?.name,
        result: state.crafting.craftResult,
        progress: progress
          ? {
              step: progress.step,
              completion: progress.completion,
              perfection: progress.perfection,
              stability: progress.stability,
              harmony: progress.harmony,
              condition: progress.condition,
            }
          : null,
        stats: state.crafting.player?.stats,
        recipeStats: state.crafting.recipeStats,
        ...(query.detail && state.crafting.player && state.crafting.recipeStats && progress
          ? {
              buffs: state.crafting.player.buffs,
              variables: getCraftingVariables(
                state.crafting.player,
                state.crafting.recipeStats,
                progress,
              ),
            }
          : {}),
      });
    }
    case 'craftingLog':
      return collection(
        (state.crafting.craftingLog ?? [])
          .map((entry, index) => {
            const summary = { index, message: plainGameText(entry) };
            return { id: String(index), summary, details: () => summary };
          })
          .reverse(),
      );
    case 'location':
      return data({ current: state.location.current });
    case 'event': {
      const event = state.gameEvent;
      const current = event.eventStepStack.at(-1)?.[event.indexStack.at(-1) ?? 0];
      return data({
        active: !!event.gameEvent,
        kind: current?.kind,
        speaker: event.character,
        recentText: event.textHistory
          .slice(-5)
          .map((entry) => plainGameText(resolveHistoryText(entry.text, player))),
        next: 'list_game_actions returns currently available choices and continue actions.',
      });
    }
    case 'screen':
      return data({ screen: state.screen.screen, activeScreen: screen });
    case 'screenTooltips':
      return collection(screenTooltipRows());
    case 'screenText':
      return collection(
        currentScreenText().map((row) => ({
          id: row.id,
          summary: { text: row.text, kind: row.kind },
          details: () => ({ text: row.text, kind: row.kind }),
        })),
      );
  }
}
