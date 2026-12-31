import uuid from 'v4-uuid';
import { AutoUseItem, AutoUseLoadout, RuleBlock, RuleCheck, RuleCondition } from '../types/entity';

/**
 * An auto-use loadout as it travels inside an exported style or crafting loadout
 * file. Ids are deliberately absent: the importing save has its own loadout ids,
 * so the loadout is rebuilt as a new stored entry and re-bound on import rather
 * than reusing the exporter's id.
 */
export interface ExportedAutoUseLoadout {
  name: string;
  autoName?: boolean;
  slots: AutoUseItem[];
}

/** Standalone file format for sharing one auto-use loadout between saves. */
export interface ExportedAutoUseLoadoutFile {
  format: 'afnm-auto-use-loadout';
  version: 1;
  autoUseLoadout: ExportedAutoUseLoadout;
}

/** What an imported auto-use loadout resolves to against the current save. */
export interface AutoUseImportPlan {
  /** Slots that will be applied. */
  kept: AutoUseItem[];
  /** Slots whose item does not resolve here (removed content, or a missing mod). */
  unresolved: AutoUseItem[];
  /** Resolvable slots that fall beyond the player's slot capacity. */
  overflow: AutoUseItem[];
}

/**
 * A summary of how cleanly an {@link AutoUseImportPlan} applies to the current
 * save, used by both style and crafting import dialogs to gate their Confirm
 * button. The import is "strict" only when every slot resolves here, so a
 * missing mod or removed item forces the player to either opt out or cancel.
 */
export interface AutoUseImportValidation {
  /** True when no slot was dropped because of a missing item. */
  strict: boolean;
  /** True when at least one slot survives into the player's loadout. */
  canApply: boolean;
  /** Slots that would be silently dropped (unresolved + overflow). */
  dropped: number;
}

export const validateAutoUseImport = (plan: AutoUseImportPlan): AutoUseImportValidation => {
  const dropped = plan.unresolved.length + plan.overflow.length;
  return {
    strict: plan.unresolved.length === 0,
    canApply: plan.kept.length > 0,
    dropped,
  };
};

const ruleChecks: readonly string[] = ['<', '<=', '==', '!=', '>=', '>'];

const isRuleCheck = (value: unknown): value is RuleCheck =>
  typeof value === 'string' && ruleChecks.includes(value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseRuleCondition = (value: unknown): RuleCondition | undefined => {
  if (!isRecord(value)) return undefined;
  if (typeof value.condition !== 'string' || !value.condition) return undefined;
  if (!isRuleCheck(value.check)) return undefined;
  if (typeof value.value !== 'number' || !Number.isFinite(value.value)) return undefined;

  const condition: RuleCondition = {
    condition: value.condition,
    check: value.check,
    value: value.value,
  };
  if (typeof value.valueBuff === 'string' && value.valueBuff) {
    condition.valueBuff = value.valueBuff;
  }
  if (typeof value.valueMultiplier === 'number' && Number.isFinite(value.valueMultiplier)) {
    condition.valueMultiplier = value.valueMultiplier;
  }
  return condition;
};

const parseRuleConditions = (value: unknown): RuleCondition[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map(parseRuleCondition)
    .filter((condition): condition is RuleCondition => condition !== undefined);
};

const parseRuleBlocks = (value: unknown): RuleBlock[] => {
  if (!Array.isArray(value)) return [];
  const blocks: RuleBlock[] = [];
  for (const rawBlock of value) {
    if (!isRecord(rawBlock)) continue;
    const conditions = parseRuleConditions(rawBlock.conditions);
    if (conditions.length > 0) {
      blocks.push({ conditions });
    }
  }
  return blocks;
};

const parseRootOperator = (value: unknown): 'AND' | 'OR' | undefined =>
  value === 'AND' || value === 'OR' ? value : undefined;

/**
 * Rebuilds one auto-use slot from untrusted file contents. A slot is only worth
 * importing when it names an item, so empty slots are dropped. Conditions are
 * read from the current two-level `blocks` form, falling back to the legacy
 * always-AND `conditions` list so files written by older builds still import.
 */
const parseAutoUseSlot = (value: unknown): AutoUseItem | undefined => {
  if (!isRecord(value)) return undefined;
  if (typeof value.item !== 'string' || !value.item) return undefined;

  const slot: AutoUseItem = { item: value.item };

  const blocks = parseRuleBlocks(value.blocks);
  if (blocks.length > 0) {
    slot.blocks = blocks;
    slot.rootOperator = parseRootOperator(value.rootOperator) ?? 'AND';
  } else {
    const legacyConditions = parseRuleConditions(value.conditions);
    if (legacyConditions.length > 0) {
      slot.conditions = legacyConditions;
    }
  }

  if (typeof value.maxCount === 'number' && Number.isFinite(value.maxCount)) {
    slot.maxCount = value.maxCount;
  }

  return slot;
};

/**
 * Shapes a stored auto-use loadout for writing into an export file. Empty slots
 * and the loadout id are stripped; item names, conditions and per-combat/craft
 * use caps travel as-is. Returns `undefined` when there is nothing to export, so
 * the caller can leave the field off the file entirely.
 */
export const autoUseLoadoutForExport = (
  loadout: AutoUseLoadout | undefined,
): ExportedAutoUseLoadout | undefined => {
  const slots = (loadout?.slots ?? []).filter((slot) => !!slot.item);
  if (!loadout || slots.length === 0) return undefined;

  return {
    name: loadout.name,
    ...(loadout.autoName !== undefined && { autoName: loadout.autoName }),
    slots: slots.map((slot) => ({ ...slot })),
  };
};

/** Wraps a loadout in the versioned standalone file format. */
export const autoUseLoadoutFileForExport = (
  loadout: AutoUseLoadout | undefined,
): ExportedAutoUseLoadoutFile | undefined => {
  const exported = autoUseLoadoutForExport(loadout);
  if (!exported) return undefined;

  return {
    format: 'afnm-auto-use-loadout',
    version: 1,
    autoUseLoadout: exported,
  };
};

/**
 * Reads the `autoUseLoadout` field of an export file. Anything malformed is
 * dropped rather than thrown on, so a hand-edited or older file still imports
 * whatever slots it does describe. Returns `undefined` when no usable slot
 * survives.
 */
export const parseExportedAutoUseLoadout = (value: unknown): ExportedAutoUseLoadout | undefined => {
  if (!isRecord(value)) return undefined;

  const slots = (Array.isArray(value.slots) ? value.slots : [])
    .map(parseAutoUseSlot)
    .filter((slot): slot is AutoUseItem => slot !== undefined);
  if (slots.length === 0) return undefined;

  return {
    name: typeof value.name === 'string' ? value.name : '',
    ...(typeof value.autoName === 'boolean' && { autoName: value.autoName }),
    slots,
  };
};

/** Reads a versioned standalone item use loadout file. */
export const parseAutoUseLoadoutFile = (value: unknown): ExportedAutoUseLoadout | undefined => {
  if (!isRecord(value)) return undefined;
  if (value.format !== 'afnm-auto-use-loadout' || value.version !== 1) return undefined;
  return parseExportedAutoUseLoadout(value.autoUseLoadout);
};

/**
 * Works out which of an imported loadout's slots can actually be applied, so the
 * import confirmation dialog can show the player exactly what survives. A slot
 * is dropped when its item does not resolve here, or when it sits beyond the
 * player's slot capacity.
 */
export const planAutoUseImport = (
  exported: ExportedAutoUseLoadout,
  isKnownItem: (itemName: string) => boolean,
  maxSlots: number,
): AutoUseImportPlan => {
  const unresolved: AutoUseItem[] = [];
  const resolvable: AutoUseItem[] = [];

  for (const slot of exported.slots) {
    if (slot.item && isKnownItem(slot.item)) {
      resolvable.push(slot);
    } else {
      unresolved.push(slot);
    }
  }

  const limit = Math.max(0, maxSlots);

  return {
    kept: resolvable.slice(0, limit),
    overflow: resolvable.slice(limit),
    unresolved,
  };
};

/**
 * Builds the stored loadout to dispatch for an import. Gets a fresh id so it
 * lands as a new entry beside the player's existing loadouts instead of
 * overwriting one, and keeps the exporter's custom name when they set one.
 */
export const autoUseLoadoutFromImport = (
  exported: ExportedAutoUseLoadout,
  slots: AutoUseItem[],
): AutoUseLoadout => ({
  id: uuid(),
  name: exported.name,
  autoName: exported.autoName ?? !exported.name,
  slots: slots.map((slot) => ({ ...slot })),
});
