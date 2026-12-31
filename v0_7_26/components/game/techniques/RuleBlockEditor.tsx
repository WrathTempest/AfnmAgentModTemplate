import { useTheme } from '@mui/material/styles';
import { cssVariableStyle } from '../../../util/inlineStyles';
import React from 'react';
import { Box, Divider, IconButton, Typography } from '@mui/material';
import { AddOutlined, Close, DeleteForever, Functions, PushPin } from '@mui/icons-material';
import { t } from '../../../util/translation';
import type { Translatable } from '../../../types/translatable';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { SelectField } from '../../mui/SelectField';
import { NumericField } from '../../mui/NumericField';
import { RuleBlock, RuleBlocks, RuleCheck, RuleCondition } from '../../../types/entity';
import {
  ANY_INSTANCE_PREFIX,
  INSTANCE_COUNT_PREFIX,
  SELF_EFFECT_KEY,
  conditionalComparisonToName,
  getConditionDisplayName,
  isPercentageCondition,
} from '../../../util/storedRuleUtils';
import { combatStatToName } from '../../../types/stat';
import { RULE_VAR_PREFIX } from '../../../util/stanceRuleExpression';
import { usePlaySfx } from '../../audio/usePlaySfx';

/** All combat stat display names, for translation context lookup. */
const COMBAT_STAT_NAMES: ReadonlySet<string> = new Set(Object.values(combatStatToName));

/** Comparison operators offered in the editor, in display order. */
const CHECK_OPTIONS: RuleCheck[] = ['<', '<=', '==', '!=', '>=', '>'];

/** Comparison operators offered for enum conditions (equality only). */
const ENUM_CHECK_OPTIONS: RuleCheck[] = ['==', '!='];

/**
 * Condition keys that cannot be used as a buff RHS. The (Any) prefix maps to a
 * derived aggregate that does not compose with the buff-RHS rewrite; the auto-use
 * self-reference resolves at expression-build time from context, so its concrete
 * buff name is not knowable here.
 */
const VALUE_BUFF_BLOCKED_PREFIXES: readonly string[] = [ANY_INSTANCE_PREFIX, INSTANCE_COUNT_PREFIX];

/**
 * Condition keys NOT exposed as buff RHS targets because they are aliases that
 * the resolver already covers (Health -> maxhp, Enemy Health -> target.maxhp,
 * Enemy Barrier -> target.maxbarrier).
 * Showing them would just duplicate the rhs-side buff dropdown.
 */
const VALUE_BUFF_REDUNDANT_KEYS: ReadonlySet<string> = new Set([
  'Health',
  'Temporary Health',
  'Total Health',
  'Enemy Health',
  'Enemy Barrier',
  'Toxicity',
  'Barrier',
  'Qi Droplets',
  'Missing Qi Droplets',
  'Qi Droplets Used',
  'Formation Part Recovery',
  'Round',
  'Power',
  SELF_EFFECT_KEY,
]);

/** Grid template shared by every condition row so columns line up across all groups. */
const ROW_GRID = '30px 2fr 1fr 2fr 10px';

const conditionDisplayName = (key: string, override?: Record<string, Translatable>): string => {
  const fromOverride = override?.[key];
  if (fromOverride !== undefined) return t(fromOverride);
  return COMBAT_STAT_NAMES.has(key)
    ? t(key, {}, 'combatStat')
    : getConditionDisplayName(key, override);
};

/**
 * Display name for a buff RHS picker entry. Reuses the same translator the LHS
 * uses, so "Target: Burning Wounds" reads identically whether chosen as LHS or
 * RHS. Kept separate from the LHS name lookup only because future tweaks may
 * want a different label (e.g. stripping the "Target: " prefix for compactness
 * in a small picker cell) without disturbing the LHS row.
 */
const buffValueDisplayName = (key: string, override?: Record<string, Translatable>): string =>
  conditionDisplayName(key, override);

/**
 * The "and" / "or" joiner. Uses the game's established divider-with-centred-label pattern.
 * `strong` is the gold root joiner between groups; the faint variant joins lines within a group.
 */
const Connector: React.FC<{ word: string; strong?: boolean }> = ({ word, strong }) => {
  const borderColor = strong ? 'rgba(212, 175, 55, 0.4)' : 'rgba(255, 255, 255, 0.12)';
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        width: "100%"
      }}>
      <Divider
        sx={{
          alignSelf: 'center',
          flexGrow: 1,
          borderColor: 'var(--afnm-audit-ruleblockeditor-1-0)',
        }}
        style={cssVariableStyle({
          '--afnm-audit-ruleblockeditor-1-0': borderColor,
        })}
      />
      <Typography
        sx={{
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          userSelect: 'none',
        }}
        style={{
          fontSize: strong ? '95%' : '82%',
          fontWeight: strong ? 700 : 600,
          color: strong ? 'rgba(225, 190, 90, 0.95)' : 'rgba(212, 175, 55, 0.55)',
        }}
      >
        {word}
      </Typography>
      <Divider
        sx={{
          alignSelf: 'center',
          flexGrow: 1,
          borderColor: 'var(--afnm-audit-ruleblockeditor-3-0)',
        }}
        style={cssVariableStyle({
          '--afnm-audit-ruleblockeditor-3-0': borderColor,
        })}
      />
    </Box>
  );
};

/** A selectable value option for an enum condition (value stored, label shown). */
export interface RuleConditionValueOption {
  value: number;
  label: string;
  ordered?: boolean;
}

/**
 * Filter the conditionKeys list down to a sensible RHS buff picker. Strips the
 * (Any) prefix, the auto-use self-reference, and the combat-stat aliases the
 * resolver already exposes as their max variable.
 */
const getValueBuffKeys = (conditionKeys: string[]): string[] =>
  conditionKeys.filter(
    (key) =>
      !VALUE_BUFF_BLOCKED_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
      !VALUE_BUFF_REDUNDANT_KEYS.has(key),
  );

interface ConditionValueCellsProps {
  /** The condition row being edited. */
  cond: RuleCondition;
  blockIndex: number;
  condIndex: number;
  /** Buff keys offered by the RHS picker; empty disables the buff-mode toggle. */
  valueBuffKeys: string[];
  conditionDisplayNames?: Record<string, Translatable>;
  enumOptionsFor?: (condition: string) => RuleConditionValueOption[] | undefined;
  patchCondition: (blockIndex: number, condIndex: number, patch: Partial<RuleCondition>) => void;
  toggleValueBuffMode: (blockIndex: number, condIndex: number, enable: boolean) => void;
}

/**
 * The comparison and value cells of a condition row. Renders the check dropdown
 * plus one of three RHS forms: an enum dropdown, a `multiplier * buff` pair, or
 * a plain number. Two sibling grid cells, so it returns a fragment.
 */
const ConditionValueCells: React.FC<ConditionValueCellsProps> = ({
  cond,
  blockIndex,
  condIndex,
  valueBuffKeys,
  conditionDisplayNames,
  enumOptionsFor,
  patchCondition,
  toggleValueBuffMode,
}) => {
  const playSfx = usePlaySfx();

  const enumOptions = enumOptionsFor?.(cond.condition);
  const isOrderedEnum = enumOptions?.some((o) => o.ordered) ?? false;
  const checks = enumOptions && !isOrderedEnum ? ENUM_CHECK_OPTIONS : CHECK_OPTIONS;
  const buffMode = !!cond.valueBuff && !enumOptions;
  const variable = cond.condition.startsWith(RULE_VAR_PREFIX);
  const buffKeysDisabled = valueBuffKeys.length === 0 || cond.condition.startsWith(ANY_INSTANCE_PREFIX);

  return (
    <>
      <SelectField
        dontSort
        size="small"
        currentValue={cond.check}
        onSelectionChanged={(v) => {
          patchCondition(blockIndex, condIndex, { check: v as RuleCheck });
          playSfx('ChangeTab');
        }}
        values={Object.fromEntries(
          checks.map((op) => [op, { name: `${op} ${conditionalComparisonToName(op)}` }]),
        )}
        sx={{ width: '100%' }}
      />
      {enumOptions ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5
          }}>
          <SelectField
            dontSort
            size="small"
            currentValue={'' + cond.value}
            onSelectionChanged={(v) => {
              patchCondition(blockIndex, condIndex, {
                value: parseInt(v) || 0,
              });
              playSfx('ChangeTab');
            }}
            values={Object.fromEntries(
              enumOptions.map((o) => ['' + o.value, { name: t(o.label) }]),
            )}
            sx={{ flexGrow: 1 }}
          />
        </Box>
      ) : buffMode ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5
          }}>
          <NumericField
            currentValue={'' + (cond.valueMultiplier ?? 1)}
            onNumericChange={(v) => {
              const num = parseFloat(v);
              patchCondition(blockIndex, condIndex, {
                valueMultiplier: isNaN(num) ? 1 : num,
              });
              playSfx('ChangeTab');
            }}
            numericType="double"
            sx={{ width: '56px', '& .MuiInputBase-input': { py: '5px' } }}
          />
          <Typography sx={{ fontSize: '110%', color: 'rgba(255,255,255,0.7)' }}>*</Typography>
          <SelectField
            dontSort
            size="small"
            currentValue={cond.valueBuff ?? ''}
            onSelectionChanged={(v) => {
              patchCondition(blockIndex, condIndex, { valueBuff: v });
              playSfx('ChangeTab');
            }}
            values={Object.fromEntries(
              valueBuffKeys.map((key) => [
                key,
                { name: buffValueDisplayName(key, conditionDisplayNames) },
              ]),
            )}
            sx={{ flexGrow: 1, minWidth: 0 }}
          />
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>{t('Compare to a literal number instead')}</Typography>
              </GameTooltipBox>
            )}
          >
            <IconButton
              onClick={() => toggleValueBuffMode(blockIndex, condIndex, false)}
              onMouseEnter={() => playSfx('Hover')}
              size="small"
              sx={{ p: 0.25, color: '#d4af37' }}
            >
              <PushPin sx={{ fontSize: '16px' }} />
            </IconButton>
          </GameTooltip>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5
          }}>
          <NumericField
            currentValue={'' + cond.value}
            onNumericChange={(v) => {
              patchCondition(blockIndex, condIndex, {
                value: variable ? Number(v.replace(',', '.')) : parseInt(v) || 0,
              });
              playSfx('ChangeTab');
            }}
            numericType={variable ? 'double' : 'integer'}
            sx={{ width: '64px', '& .MuiInputBase-input': { py: '5px' } }}
          />
          {isPercentageCondition(cond.condition) && (
            <Typography sx={{ fontSize: '110%', color: 'rgba(255,255,255,0.7)' }}>%</Typography>
          )}
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {buffKeysDisabled
                    ? t('No buff targets available')
                    : valueBuffKeys.some((key) => key.startsWith(RULE_VAR_PREFIX))
                      ? t('Compare to a buff or variable')
                      : t('Compare to another buff (e.g. "5 * Other Buff")')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <span>
              <IconButton
                onClick={() => toggleValueBuffMode(blockIndex, condIndex, true)}
                onMouseEnter={() => playSfx('Hover')}
                size="small"
                disabled={buffKeysDisabled}
                sx={{ p: 0.25, color: '#d4af37' }}
              >
                <Functions sx={{ fontSize: '16px' }} />
              </IconButton>
            </span>
          </GameTooltip>
        </Box>
      )}
    </>
  );
};

interface RuleBlockEditorProps {
  /** The current rule, guaranteed to hold at least one group with one condition (see editableRuleBlocks). */
  value: RuleBlocks;
  onChange: (value: RuleBlocks) => void;
  /** Available condition keys for the condition dropdowns. */
  conditionKeys: string[];
  /**
   * Optional explicit list of keys offered in the buff-RHS dropdown. Defaults
   * to the filtered `conditionKeys` (buffs + element boosts + flags + target.X
   * + guardian groups). Callers can pass a narrower list to limit what the
   * picker shows.
   */
  valueBuffKeys?: string[];
  conditionDisplayNames?: Record<string, Translatable>;
  /** Optional source labels that can be searched alongside each condition name. */
  conditionCategories?: Record<string, string>;
  /** Sentence lead-in, e.g. "Use this stance when". */
  leadIn?: string;
  headerAction?: React.ReactNode;
  /**
   * For enum-valued conditions (e.g. crafting Harmony / Recipe Condition), returns
   * the selectable `{ value, label }` options; the value cell then renders a
   * labelled dropdown and the comparison is limited to `==`/`!=`. Returns
   * `undefined` for numeric conditions, which keep the numeric input.
   */
  enumOptionsFor?: (condition: string) => RuleConditionValueOption[] | undefined;
}

/**
 * Shared two-level rule editor used by stance conditionals, conditional cycles and auto-use items.
 * Groups are combined at the root with the chosen operator; the conditions inside each group use the
 * opposite operator. Reads as a sentence: "Use this when ALL of these groups match", where a group
 * matches when ANY of its lines is true.
 */
export const RuleBlockEditor: React.FC<RuleBlockEditorProps> = ({
  value,
  onChange,
  conditionKeys,
  valueBuffKeys,
  conditionDisplayNames,
  conditionCategories,
  leadIn = t('Active when'),
  headerAction,
  enumOptionsFor,
}) => {
  const inlineStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  const draggedCondition = React.useRef<{ blockIndex: number; condIndex: number } | undefined>(
    undefined,
  );
  const [draggingCondition, setDraggingCondition] = React.useState<{
    blockIndex: number;
    condIndex: number;
  }>();
  const [dropTarget, setDropTarget] = React.useState<{
    blockIndex: number;
    condIndex: number;
  }>();

  // Buff RHS picker: caller can narrow the list; otherwise derive from
  // conditionKeys (strip (Any) prefix and stat aliases the resolver already
  // covers). When the resolved list is empty, the toggle button is disabled
  // so the player cannot pick a buff mode that has no targets.
  const effectiveValueBuffKeys = valueBuffKeys ?? getValueBuffKeys(conditionKeys);

  // A valid default condition for the first offered key: enum keys default to
  // "== <first option>", numeric keys keep the usual "< 50".
  const createDefaultCondition = (): RuleCondition => {
    const condition = conditionKeys[0] ?? 'Health';
    const options = enumOptionsFor?.(condition);
    if (options && options.length > 0) {
      return { condition, check: '==', value: options[0].value };
    }
    return { condition, check: '<', value: 50 };
  };

  // When switching the condition key, snap check/value so an enum condition
  // always holds a real option value with an equality check, and a numeric
  // condition never inherits a leftover enum index.
  const conditionChangePatch = (
    previous: RuleCondition,
    nextKey: string,
  ): Partial<RuleCondition> => {
    if (nextKey.startsWith(ANY_INSTANCE_PREFIX) && previous.valueBuff) {
      return { condition: nextKey, valueBuff: undefined, valueMultiplier: undefined };
    }
    const nextOptions = enumOptionsFor?.(nextKey);
    if (nextOptions && nextOptions.length > 0) {
      const value = nextOptions.some((o) => o.value === previous.value)
        ? previous.value
        : nextOptions[0].value;
      const ordered = nextOptions.some((o) => o.ordered);
      const check =
        ordered || previous.check === '==' || previous.check === '!=' ? previous.check : '==';
      return { condition: nextKey, check, value, valueBuff: undefined, valueMultiplier: undefined };
    }
    const wasEnum = (enumOptionsFor?.(previous.condition)?.length ?? 0) > 0;
    return wasEnum ? { condition: nextKey, check: '<', value: 50 } : { condition: nextKey };
  };
  const rootOperator = value.rootOperator;
  const withinOperator: 'AND' | 'OR' = rootOperator === 'AND' ? 'OR' : 'AND';

  const rootConnector = rootOperator === 'AND' ? t('and') : t('or');
  const withinConnector = withinOperator === 'AND' ? t('and') : t('or');
  const withinWord = withinOperator === 'OR' ? t('any') : t('all');

  const updateBlocks = (blocks: RuleBlock[]) => onChange({ ...value, blocks });

  const patchCondition = (blockIndex: number, condIndex: number, patch: Partial<RuleCondition>) => {
    updateBlocks(
      value.blocks.map((block, i) =>
        i !== blockIndex
          ? block
          : {
              conditions: block.conditions.map((cond, j) =>
                j !== condIndex ? cond : { ...cond, ...patch },
              ),
            },
      ),
    );
  };

  const ensureNonEmpty = (blocks: RuleBlock[]): RuleBlock[] =>
    blocks.length > 0 ? blocks : [{ conditions: [createDefaultCondition()] }];

  const setRootOperator = (operator: 'AND' | 'OR') => {
    onChange({ ...value, rootOperator: operator });
    playSfx('ChangeTab');
  };

  // In single-group mode the within-operator is the meaningful one, so we
  // surface it directly. It is always the opposite of the stored rootOperator.
  const setWithinOperator = (operator: 'AND' | 'OR') =>
    setRootOperator(operator === 'AND' ? 'OR' : 'AND');

  const singleGroup = value.blocks.length === 1;

  // Switches a row's RHS between a literal number and a buff comparison
  // (`<lhs> <check> <multiplier> * <rhsBuff>`). Toggling clears the unrelated
  // fields so the condition doesn't carry a stale half-built config.
  const toggleValueBuffMode = (blockIndex: number, condIndex: number, enable: boolean): void => {
    if (enable) {
      const firstBuff = effectiveValueBuffKeys[0];
      if (!firstBuff) return; // nothing to switch to
      patchCondition(blockIndex, condIndex, {
        valueBuff: firstBuff,
        valueMultiplier: 1,
      });
      playSfx('ChangeTab');
    } else {
      patchCondition(blockIndex, condIndex, {
        valueBuff: undefined,
        valueMultiplier: undefined,
      });
      playSfx('Cancel');
    }
  };

  const addCondition = (blockIndex: number) => {
    updateBlocks(
      value.blocks.map((block, i) =>
        i !== blockIndex ? block : { conditions: [...block.conditions, createDefaultCondition()] },
      ),
    );
    playSfx('Select');
  };

  const removeCondition = (blockIndex: number, condIndex: number) => {
    const blocks = value.blocks
      .map((block, i) =>
        i !== blockIndex
          ? block
          : { conditions: block.conditions.filter((_, j) => j !== condIndex) },
      )
      .filter((block) => block.conditions.length > 0);
    updateBlocks(ensureNonEmpty(blocks));
    playSfx('Cancel');
  };

  const moveCondition = (blockIndex: number, fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const blocks = value.blocks.map((block, i) => {
      if (i !== blockIndex) return block;
      const conditions = [...block.conditions];
      const [condition] = conditions.splice(fromIndex, 1);
      if (!condition) return block;
      conditions.splice(toIndex, 0, condition);
      return { ...block, conditions };
    });
    updateBlocks(blocks);
    playSfx('Select');
  };

  const finishConditionDrag = () => {
    draggedCondition.current = undefined;
    setDraggingCondition(undefined);
    setDropTarget(undefined);
  };

  const addBlock = () => {
    updateBlocks([...value.blocks, { conditions: [createDefaultCondition()] }]);
    playSfx('Select');
  };

  const removeBlock = (blockIndex: number) => {
    updateBlocks(ensureNonEmpty(value.blocks.filter((_, i) => i !== blockIndex)));
    playSfx('Cancel');
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flexGrow: 1,
        minHeight: 0,
        width: "100%",
        gap: 2
      }}>
      {/* Readable sentence header. In single-group mode the operator refers to the
          lines directly; with multiple groups it refers to the groups, and a
          subtitle explains how each group matches its lines. */}
      <Box
        sx={{
          width: "100%",
          maxWidth: "680px",
          mx: "auto"
        }}>
        {singleGroup ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap"
            }}>
            <Typography sx={{ fontSize: '130%', color: '#f0e0b8' }}>{leadIn}</Typography>
            <SelectField
              dontSort
              size="small"
              currentValue={withinOperator}
              onSelectionChanged={(v) => setWithinOperator(v as 'AND' | 'OR')}
              values={{
                AND: { name: t('ALL') },
                OR: { name: t('ANY') },
              }}
            />
            <Typography sx={{ fontSize: '130%', color: '#f0e0b8' }}>
              {t('of these lines are true:')}
            </Typography>
            {headerAction}
          </Box>
        ) : (
          <>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap"
              }}>
              <Typography sx={{ fontSize: '130%', color: '#f0e0b8' }}>{leadIn}</Typography>
              <SelectField
                dontSort
                size="small"
                currentValue={rootOperator}
                onSelectionChanged={(v) => setRootOperator(v as 'AND' | 'OR')}
                values={{
                  AND: { name: t('ALL') },
                  OR: { name: t('ANY') },
                }}
              />
              <Typography sx={{ fontSize: '130%', color: '#f0e0b8' }}>
                {t('of these groups match:')}
              </Typography>
              {headerAction}
            </Box>
            <Typography sx={{ fontSize: '95%', color: 'rgba(255, 255, 255, 0.5)', mt: 0.75 }}>
              {t('A group matches when {within} of its lines are true.', {
                within: withinWord,
              })}
            </Typography>
          </>
        )}
      </Box>
      {/* Builder: centred column that fills the dialog and scrolls if it overflows. */}
      <Box
        sx={{
          flexGrow: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          overflowY: 'auto'
        }}>
        <Box
          sx={{
            width: "100%",
            maxWidth: "680px",
            display: "flex",
            flexDirection: "column"
          }}>
          {value.blocks.map((block, blockIndex) => (
            <React.Fragment key={blockIndex}>
              {blockIndex > 0 && (
                <Box
                  sx={{
                    px: 2,
                    mt: 6
                  }}>
                  <Connector word={rootConnector} strong />
                </Box>
              )}

              <Box
                sx={{
                  position: 'relative',
                  background: 'rgba(0, 0, 0, 0.15)',
                  border: '1px solid rgba(0, 0, 0, 0.2)',
                  borderRadius: '4px',
                  px: 1.5,
                  py: 1.25,
                }}
                style={{
                  paddingTop: inlineStyleTheme.spacing(value.blocks.length > 1 ? 3 : 1.25),
                }}
              >
                {value.blocks.length > 1 && (
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>{t('Remove this group')}</Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      onClick={() => removeBlock(blockIndex)}
                      onMouseEnter={() => playSfx('Hover')}
                      size="small"
                      sx={{ position: 'absolute', top: 2, right: 2, color: '#ff6b6b' }}
                    >
                      <DeleteForever sx={{ fontSize: '18px' }} />
                    </IconButton>
                  </GameTooltip>
                )}

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                  }}>
                  {block.conditions.map((cond, condIndex) => (
                    <Box
                      key={condIndex}
                      draggable
                      onDragStart={(event) => {
                        const target = event.target;
                        if (
                          target instanceof Element &&
                          target.closest('button, input, [role="combobox"]')
                        ) {
                          event.preventDefault();
                          return;
                        }
                        draggedCondition.current = { blockIndex, condIndex };
                        setDraggingCondition({ blockIndex, condIndex });
                        event.dataTransfer.effectAllowed = 'move';
                        event.dataTransfer.setData('text/plain', 'condition-line');
                      }}
                      onDragOver={(event) => {
                        if (draggedCondition.current?.blockIndex !== blockIndex) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        setDropTarget((current) =>
                          current?.blockIndex === blockIndex && current.condIndex === condIndex
                            ? current
                            : { blockIndex, condIndex },
                        );
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        const source = draggedCondition.current;
                        if (source?.blockIndex === blockIndex) {
                          moveCondition(blockIndex, source.condIndex, condIndex);
                        }
                        finishConditionDrag();
                      }}
                      onDragEnd={finishConditionDrag}
                      style={{
                        gridTemplateColumns: ROW_GRID,
                        opacity:
                          draggingCondition?.blockIndex === blockIndex &&
                          draggingCondition.condIndex === condIndex
                            ? 0.45
                            : 1,
                        backgroundColor:
                          dropTarget?.blockIndex === blockIndex &&
                          dropTarget.condIndex === condIndex
                            ? 'rgba(212, 175, 55, 0.12)'
                            : undefined,
                        borderRadius: '3px',
                      }}
                      sx={{
                        display: 'grid',
                        alignItems: 'center',
                        columnGap: 1,
                        rowGap: 0.75,
                        cursor: 'grab',
                        transition: 'background-color 120ms ease, opacity 120ms ease',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          cursor: 'grab',
                        }}>
                        {condIndex > 0 && (
                          <Typography
                            sx={{
                              fontSize: '82%',
                              fontWeight: 600,
                              textTransform: 'uppercase',
                              color: 'rgba(225, 190, 90, 0.95)',
                              userSelect: 'none',
                            }}
                          >
                            {withinConnector}
                          </Typography>
                        )}
                      </Box>

                      <SelectField
                        dontSort
                        size="small"
                        currentValue={cond.condition}
                        onSelectionChanged={(v) => {
                          patchCondition(blockIndex, condIndex, conditionChangePatch(cond, v));
                          playSfx('ChangeTab');
                        }}
                        values={Object.fromEntries(
                          conditionKeys.map((key) => [
                            key,
                            {
                              name: conditionDisplayName(key, conditionDisplayNames),
                              ...(conditionCategories?.[key]
                                ? { category: t(conditionCategories[key]) }
                                : {}),
                            },
                          ]),
                        )}
                        sx={{ width: '100%' }}
                      />

                      <ConditionValueCells
                        cond={cond}
                        blockIndex={blockIndex}
                        condIndex={condIndex}
                        valueBuffKeys={effectiveValueBuffKeys}
                        conditionDisplayNames={conditionDisplayNames}
                        enumOptionsFor={enumOptionsFor}
                        patchCondition={patchCondition}
                        toggleValueBuffMode={toggleValueBuffMode}
                      />

                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "center"
                        }}>
                        {block.conditions.length > 1 && (
                          <GameTooltip
                            provider={() => (
                              <GameTooltipBox>
                                <Typography sx={{
                                  fontSize: "120%"
                                }}>{t('Remove line')}</Typography>
                              </GameTooltipBox>
                            )}
                          >
                            <IconButton
                              onClick={() => removeCondition(blockIndex, condIndex)}
                              onMouseEnter={() => playSfx('Hover')}
                              size="small"
                              sx={{ p: 0.25, color: '#ff6b6b' }}
                            >
                              <Close sx={{ fontSize: '16px' }} />
                            </IconButton>
                          </GameTooltip>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    mt: 0.75,
                    opacity: 0.4
                  }}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      width: "30px",
                      mr: 1
                    }}>
                    <Typography
                      sx={{
                        fontSize: '82%',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        color: 'rgba(225, 190, 90, 0.95)',
                        userSelect: 'none',
                      }}
                    >
                      {withinConnector}
                    </Typography>
                  </Box>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>
                          {t('Add a line to this group (joined with {connector})', {
                            connector: withinConnector,
                          })}
                        </Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <GameButton
                      onClick={() => addCondition(blockIndex)}
                      onMouseEnter={() => playSfx('Hover')}
                      size="small"
                      sx={{ color: '#d4af37' }}
                    >
                      <Typography sx={{ fontSize: '80%', mx: 1 }}>Add another condition</Typography>
                    </GameButton>
                  </GameTooltip>
                </Box>
              </Box>
            </React.Fragment>
          ))}

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mt: 6,
              opacity: 0.4
            }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                width: "100%"
              }}>
              <Divider
                sx={{ alignSelf: 'center', flexGrow: 1, borderColor: 'rgba(212, 175, 55, 0.4)' }}
              />
              <GameButton onClick={addBlock} sx={{ fontSize: '95%' }}>
                <AddOutlined sx={{ fontSize: '18px', mr: 1 }} />
                {t('Add group ({connector})', { connector: rootConnector })}
              </GameButton>
              <Divider
                sx={{ alignSelf: 'center', flexGrow: 1, borderColor: 'rgba(212, 175, 55, 0.4)' }}
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
