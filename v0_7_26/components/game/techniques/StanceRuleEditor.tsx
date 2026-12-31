import React, { useState, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { t } from '../../../util/translation';
import { GameDialog } from '../GameDialog';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { SelectField } from '../../mui/SelectField';
import {
  OpenerStoredRule,
  RotationStoredRule,
  ConditionalStoredRule,
  ConditionalRotationStoredRule,
  RuleBlocks,
  StoredRule,
  StoredStance,
  ConditionalCycle,
} from '../../../types/entity';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { editableRuleBlocks, getRulePreviewText } from '../../../util/storedRuleUtils';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { buildConditionDisplayNamesFromStances } from './stanceConditionUtils';
import { StanceConditionEditor } from './StanceConditionEditor';

interface StanceRuleOption {
  rule?: StoredRule;
  id: string;
  displayName: string;
}

interface StanceRuleEditorProps {
  /** The stance being edited */
  currentStance: StoredStance;
  /** All stances (for rule options and conflict detection) */
  allStances: StoredStance[];
  /** Conditional cycles defined in the current style */
  conditionalCycles?: ConditionalCycle[];
  /** Callback when rule changes - receives the new rule and optionally a conflicting stance to clear */
  onRuleChange: (rule: StoredRule | undefined, conflictingStanceIndex?: number) => void;
  /** Callback to open manage conditional cycles dialog */
  onManageCycles?: () => void;
  /** Whether Qi Droplets condition should be available */
  hasQiDroplets?: boolean;
  /** Size of the select field */
  size?: 'small' | 'medium';
  /** Styling for the select field */
  sx?: Record<string, unknown>;
  /** Lifeform evolution path (for figment stances). Used to seed the
   *  condition picker with built-in lifeform buffs. */
  evolutionPath?: string[];
  /** Figment's per-essence assigned tiers (for figment stances). Used to
   *  seed the condition picker with essence-threshold buffs. */
  assignedTiers?: Record<string, number>;
  /** Realm-specific buff sources (pillar shards, condensation art, persistent
   *  buffs). Forwarded into the condition picker so authors can target buffs
   *  that aren't reachable from stance techniques. */
  extraSeedBuffs?: Buff[];
  /** Known techniques with their unlocked mastery effects applied. */
  masteredTechniques?: Technique[];
}

export const StanceRuleEditor: React.FC<StanceRuleEditorProps> = ({
  currentStance,
  allStances,
  conditionalCycles = [],
  onRuleChange,
  onManageCycles,
  hasQiDroplets = false,
  size,
  sx,
  evolutionPath,
  assignedTiers,
  extraSeedBuffs,
  masteredTechniques,
}) => {
  const playSfx = usePlaySfx();

  // Internal state for the conditional dialog
  const [conditionalDialogOpen, setConditionalDialogOpen] = useState(false);
  const [ruleBlocks, setRuleBlocks] = useState<RuleBlocks>(() => editableRuleBlocks(undefined));
  const [localMaxCount, setLocalMaxCount] = useState<number | undefined>(
    (currentStance.stanceRule as ConditionalStoredRule | undefined)?.maxCount,
  );

  const { conditionKeys, conditionDisplayNames, conditionCategories } = useMemo(
    () =>
      buildConditionDisplayNamesFromStances(
        allStances,
        hasQiDroplets,
        evolutionPath,
        assignedTiers,
        extraSeedBuffs,
        masteredTechniques,
      ),
    [allStances, hasQiDroplets, evolutionPath, assignedTiers, extraSeedBuffs, masteredTechniques],
  );

  const stanceRuleToId = (rule: StoredRule | undefined): string => {
    if (!rule) return '---';
    if (rule.kind === 'conditional') return 'conditional';
    if (rule.kind === 'conditionalRotation') {
      return `conditionalRotation-cycle-${rule.cycleId}-${rule.position}`;
    }
    return `${rule.kind}-${rule.position}`;
  };

  const stanceRuleOptions = useMemo<StanceRuleOption[]>(() => {
    const output: StanceRuleOption[] = [{ id: '---', displayName: t('No Rule') }];

    // Count occupied opener positions (contiguous from 0)
    const openerCount = allStances.filter((e) => e.stanceRule?.kind === 'opener').length;

    for (let i = 0; i <= openerCount; i++) {
      const rule: OpenerStoredRule = { kind: 'opener', position: i };
      const usingStance = allStances.find(
        (s) => s.stanceRule?.kind === 'opener' && s.stanceRule.position === i,
      );
      output.push({
        rule,
        id: stanceRuleToId(rule),
        displayName: `${getRulePreviewText(rule, conditionDisplayNames)}${usingStance && usingStance !== currentStance ? ` - ${usingStance.name}` : ''}`,
      });
    }

    // Count occupied rotation positions (contiguous from 0)
    const rotationCount = allStances.filter((e) => e.stanceRule?.kind === 'rotation').length;

    for (let i = 0; i <= rotationCount; i++) {
      const rule: RotationStoredRule = { kind: 'rotation', position: i };
      const usingStance = allStances.find(
        (s) => s.stanceRule?.kind === 'rotation' && s.stanceRule.position === i,
      );
      output.push({
        rule,
        id: stanceRuleToId(rule),
        displayName: `${getRulePreviewText(rule, conditionDisplayNames)}${usingStance && usingStance !== currentStance ? ` - ${usingStance.name}` : ''}`,
      });
    }

    // Add conditional cycle positions (each cycle gets its own set of positions)
    conditionalCycles.forEach((cycle) => {
      const cycleStances = allStances.filter(
        (s) =>
          s.stanceRule?.kind === 'conditionalRotation' &&
          (s.stanceRule as ConditionalRotationStoredRule).cycleId === cycle.id,
      );
      const cycleStanceCount = cycleStances.length;

      for (let i = 0; i <= cycleStanceCount; i++) {
        const rule: ConditionalRotationStoredRule = {
          kind: 'conditionalRotation',
          position: i,
          cycleId: cycle.id,
        };
        const usingStance = allStances.find(
          (s) =>
            s.stanceRule?.kind === 'conditionalRotation' &&
            (s.stanceRule as ConditionalRotationStoredRule).cycleId === cycle.id &&
            s.stanceRule.position === i,
        );
        output.push({
          rule,
          id: stanceRuleToId(rule),
          displayName: `${cycle.name}: ${t('Position {position}', { position: i + 1 })}${usingStance && usingStance !== currentStance ? ` - ${usingStance.name}` : ''}`,
        });
      }
    });

    // Add "Manage Conditional Cycles" option if callback provided
    if (onManageCycles) {
      output.push({
        id: 'manage-cycles',
        displayName: `--- ${t('Manage Conditional Cycles')} ---`,
      });
    }

    if (currentStance.stanceRule?.kind === 'conditional') {
      output.push({
        rule: currentStance.stanceRule,
        id: 'conditional',
        displayName: getRulePreviewText(currentStance.stanceRule, conditionDisplayNames),
      });
    } else {
      output.push({
        rule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Health', check: '<', value: 50 }] }],
          rootOperator: 'AND',
        },
        id: 'conditional',
        displayName: t('Conditional: When ...'),
      });
    }

    return output;
    // currentStance is intentionally included by reference (it changes when
    // the user reorders/edits this stance) so options refresh appropriately.
  }, [allStances, conditionalCycles, currentStance, onManageCycles]);

  const handleRuleSelection = (ruleId: string) => {
    playSfx('ChangeTab');

    if (ruleId === '---') {
      onRuleChange(undefined);
    } else if (ruleId === 'manage-cycles') {
      if (onManageCycles) {
        onManageCycles();
      }
    } else if (ruleId === 'conditional') {
      const selectedRule = stanceRuleOptions.find((e) => e.id === ruleId)
        ?.rule as ConditionalStoredRule;

      setRuleBlocks(editableRuleBlocks(selectedRule));
      setLocalMaxCount(
        currentStance.stanceRule?.kind === 'conditional'
          ? (currentStance.stanceRule as ConditionalStoredRule).maxCount
          : undefined,
      );
      setConditionalDialogOpen(true);
    } else if (ruleId.startsWith('conditionalRotation-cycle-')) {
      const selectedRule = stanceRuleOptions.find((e) => e.id === ruleId)
        ?.rule as ConditionalRotationStoredRule;
      if (selectedRule) {
        const conflictingIndex = allStances.findIndex(
          (s) =>
            s !== currentStance &&
            s.stanceRule?.kind === 'conditionalRotation' &&
            (s.stanceRule as ConditionalRotationStoredRule).cycleId === selectedRule.cycleId &&
            s.stanceRule.position === selectedRule.position,
        );
        onRuleChange(selectedRule, conflictingIndex !== -1 ? conflictingIndex : undefined);
      }
    } else {
      const selectedRule = stanceRuleOptions.find((e) => e.id === ruleId)?.rule;
      if (selectedRule && (selectedRule.kind === 'opener' || selectedRule.kind === 'rotation')) {
        // Find conflicting stance index
        const conflictingIndex = allStances.findIndex(
          (s) =>
            s !== currentStance &&
            s.stanceRule?.kind === selectedRule.kind &&
            s.stanceRule.position === selectedRule.position,
        );
        onRuleChange(selectedRule, conflictingIndex !== -1 ? conflictingIndex : undefined);
      }
    }
  };

  const handleSaveConditional = () => {
    onRuleChange({
      kind: 'conditional',
      ...ruleBlocks,
      maxCount: localMaxCount,
    });
    setConditionalDialogOpen(false);
    playSfx('Select');
  };

  return (
    <>
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {
                stanceRuleOptions.find((e) => e.id === stanceRuleToId(currentStance.stanceRule))
                  ?.displayName
              }
            </Typography>
          </GameTooltipBox>
        )}
      >
        <SelectField
          dontSort
          size={size}
          currentValue={stanceRuleToId(currentStance.stanceRule)}
          onSelectionChanged={handleRuleSelection}
          values={Object.fromEntries(stanceRuleOptions.map((e) => [e.id, { name: e.displayName }]))}
          sx={sx}
        />
      </GameTooltip>

      {conditionalDialogOpen && (
        <GameDialog
          id="stance-rule-editor-conditional"
          title={t('Set Conditional Rule')}
          onClose={() => setConditionalDialogOpen(false)}
          showBackdrop
          width="md"
          removePad
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              minHeight: 0,
              p: 2.5,
              gap: 2,
            }}
          >
            <StanceConditionEditor
              value={ruleBlocks}
              onChange={setRuleBlocks}
              conditionKeys={conditionKeys}
              conditionDisplayNames={conditionDisplayNames}
              conditionCategories={conditionCategories}
              leadIn={t('Use this stance when')}
              maxCount={localMaxCount}
              onMaxCountChange={setLocalMaxCount}
              saveLabel={t('Set Conditional Rule')}
              onSave={handleSaveConditional}
            />
          </Box>
        </GameDialog>
      )}
    </>
  );
};

// The export below is the original non-memoised StanceRuleEditor. The
// expensive options list is memoised above so re-renders are cheap.
