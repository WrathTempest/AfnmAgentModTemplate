import { useMemo, useRef, useState, type ComponentProps } from 'react';
import { Box, TextField, Typography } from '@mui/material';
import { Add, ArrowBack, Close, Tune } from '@mui/icons-material';
import type { RuleVariable } from '../../../types/entity';
import {
  enemyRealmConditionOptions,
  ruleGroupsToExpression,
  stanceExpressionInputs,
} from '../../../util/storedRuleUtils';
import {
  prepareStanceExpression,
  RULE_VAR_PREFIX,
  testStanceExpression,
  validRuleVariableName,
} from '../../../util/stanceRuleExpression';
import { t } from '../../../util/translation';
import { GameButton } from '../../mui/GameButton';
import { GameIconButton } from '../../mui/GameIconButton';
import { NumericField } from '../../mui/NumericField';
import { SelectField } from '../../mui/SelectField';
import { RuleBlockEditor } from './RuleBlockEditor';
import { RuleSummaryBox } from './RuleSummaryBox';

interface Props extends ComponentProps<typeof RuleBlockEditor> {
  maxCount?: number;
  onMaxCountChange: (count: number | undefined) => void;
  saveLabel: string;
  onSave: () => void;
}

const ExpressionField = ({
  value,
  onChange,
  names,
  label,
}: {
  value: string;
  onChange: (text: string) => void;
  names: string[];
  label: string;
}) => {
  const input = useRef<HTMLTextAreaElement>(null);
  return (
    <Box sx={{ display: 'flex', gap: 1, flex: 1, minWidth: 0, alignItems: 'start' }}>
      <TextField
        label={label}
        size="small"
        inputRef={input}
        multiline
        maxRows={6}
        fullWidth
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{ htmlInput: { spellCheck: false } }}
        sx={{ '& textarea': { fontFamily: 'monospace', fontSize: '90%' } }}
      />
      <SelectField
        label={t('Insert variable')}
        size="small"
        dontSort
        virtualised
        currentValue=""
        values={Object.fromEntries(names.map((name) => [name, { name }]))}
        onSelectionChanged={(name) => {
          const field = input.current;
          if (!field) return;
          const start = field.selectionStart;
          onChange(value.slice(0, start) + name + value.slice(field.selectionEnd));
          requestAnimationFrame(() => {
            field.focus();
            field.setSelectionRange(start + name.length, start + name.length);
          });
        }}
        sx={{ width: 165, flexShrink: 0 }}
      />
    </Box>
  );
};

const sectionStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  color: '#e1be5a',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  '&::after': {
    content: '""',
    flexGrow: 1,
    height: '1px',
    background: 'linear-gradient(90deg, #d4af3766, transparent)',
  },
};

const enumOptionsFor = (key: string) =>
  key === 'Enemy Realm' ? enemyRealmConditionOptions() : undefined;

export const StanceConditionEditor = ({
  value,
  onChange,
  conditionKeys,
  conditionDisplayNames,
  maxCount,
  onMaxCountChange,
  saveLabel,
  onSave,
  ...props
}: Props) => {
  const [advanced, setAdvanced] = useState(value.expression !== undefined);
  const [draft, setDraft] = useState<string>();
  const [values, setValues] = useState<Record<string, string>>({});
  const direct = value.expression !== undefined;
  const vars = value.vars ?? [];
  const known = useMemo(() => stanceExpressionInputs(conditionKeys), [conditionKeys]);
  const names = vars
    .map((v) => v.name)
    .filter((name) => validRuleVariableName(name) && !known.has(name));
  const source = value.expression ?? ruleGroupsToExpression(value);
  const usesVariables =
    direct ||
    vars.length > 0 ||
    value.blocks.some((group) =>
      group.conditions.some(
        (c) => c.condition.startsWith(RULE_VAR_PREFIX) || c.valueBuff?.startsWith(RULE_VAR_PREFIX),
      ),
    );
  const prepared = useMemo(
    () => prepareStanceExpression(source, value.vars ?? [], usesVariables ? known : undefined),
    [source, value.vars, usesVariables, known],
  );
  const setVars = (next: RuleVariable[]) =>
    onChange({ ...value, vars: next.length ? next : undefined });
  const editVar = (index: number, patch: Partial<RuleVariable>) =>
    setVars(vars.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  const inputs = 'error' in prepared ? [] : prepared.inputs;
  const test =
    advanced && !('error' in prepared)
      ? testStanceExpression(
          prepared,
          Object.fromEntries(
            inputs.map((name) => [name, Number(values[name]?.replace(',', '.') || 0)]),
          ),
        )
      : undefined;

  return (
    <>
      {!advanced ? (
        <RuleBlockEditor
          {...props}
          value={value}
          onChange={(next) => {
            setDraft(undefined);
            onChange(next);
          }}
          headerAction={
            <GameIconButton
              aria-label={t('Advanced')}
              tooltip={t('Advanced mode for variables, expressions and testing')}
              clickSfx="ChangeTab"
              sx={{ ml: 'auto', width: 32, height: 32, p: 0.5 }}
              onClick={() => {
                if (draft !== undefined) onChange({ ...value, expression: draft });
                setAdvanced(true);
              }}
            >
              <Tune />
            </GameIconButton>
          }
          conditionKeys={[...conditionKeys, ...names.map((name) => RULE_VAR_PREFIX + name)]}
          conditionDisplayNames={conditionDisplayNames}
          enumOptionsFor={enumOptionsFor}
        />
      ) : (
        <Box
          sx={{
            width: '100%',
            maxWidth: 800,
            mx: 'auto',
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            minHeight: 0,
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
            <GameIconButton
              aria-label={t('Back to groups')}
              tooltip={t('Back to groups')}
              clickSfx="ChangeTab"
              sx={{ width: 32, height: 32, p: 0.5 }}
              onClick={() => {
                setDraft(value.expression);
                if (direct) onChange({ ...value, expression: undefined });
                setAdvanced(false);
              }}
            >
              <ArrowBack />
            </GameIconButton>
            <Typography sx={{ fontSize: '130%', color: '#f0e0b8' }}>{t('Advanced')}</Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto',
              gap: 1.75,
              px: 0.5,
              pb: 1,
              '& > *': { flexShrink: 0 },
            }}
          >
            <Box sx={sectionStyle}>
              <Typography>{t('Variables')}</Typography>
              <GameIconButton
                aria-label={t('Add variable')}
                tooltip={t('Add variable')}
                clickSfx="Select"
                sx={{ width: 28, height: 28, p: 0.25 }}
                onClick={() => setVars([...vars, { name: '', expression: '' }])}
              >
                <Add />
              </GameIconButton>
            </Box>
            {!vars.length && (
              <Typography sx={{ fontSize: '90%', color: '#c8bfa9' }}>
                {t('Use + to name a calculation you can use in groups or expressions.')}
              </Typography>
            )}
            {vars.map((variable, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'start' }}>
                <TextField
                  size="small"
                  label={t('Name')}
                  value={variable.name}
                  onChange={(event) => editVar(index, { name: event.target.value })}
                  sx={{ width: '17%' }}
                />
                <Typography sx={{ lineHeight: '40px', color: '#cfb474' }}>=</Typography>
                <ExpressionField
                  label={t('Formula')}
                  value={variable.expression}
                  onChange={(expression) => editVar(index, { expression })}
                  names={[...names.filter((n) => n !== variable.name), ...known]}
                />
                <GameIconButton
                  aria-label={t('Remove variable')}
                  tooltip={t('Remove variable')}
                  sx={{ width: 28, height: 28, mt: 0.75, p: 0.25 }}
                  onClick={() => setVars(vars.filter((_, i) => i !== index))}
                >
                  <Close />
                </GameIconButton>
              </Box>
            ))}
            <Box sx={sectionStyle}>
              <Typography>{t('Condition')}</Typography>
            </Box>
            <ExpressionField
              label={t('Expression')}
              value={source}
              onChange={(expression) => onChange({ ...value, expression })}
              names={[...names, ...known]}
            />
            <Typography sx={{ color: '#c8bfa9', fontSize: '90%', mt: -0.75 }}>
              {direct
                ? t('This expression is active. Go back to use the groups again.')
                : t('This expression comes from your groups. Edit it to use a custom condition.')}
            </Typography>
            <Box sx={sectionStyle}>
              <Typography>{t('Test')}</Typography>
              {test && (
                <Typography
                  role="status"
                  sx={{ color: test.matches ? '#98dc91' : '#ff9485', textTransform: 'none' }}
                >
                  {test.matches ? t('True') : t('False')}
                </Typography>
              )}
            </Box>
            {test && (
              <>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                    gap: 1.5,
                  }}
                >
                  {inputs.map((name) => (
                    <NumericField
                      key={name}
                      size="small"
                      label={name}
                      numericType="double"
                      allowEmpty
                      currentValue={values[name] ?? '0'}
                      onNumericChange={(text) => setValues({ ...values, [name]: text })}
                    />
                  ))}
                </Box>
                {test.variables.length > 0 && (
                  <Typography
                    sx={{ fontFamily: 'monospace', color: '#f0e0b8', overflowWrap: 'anywhere' }}
                  >
                    {test.variables.map(({ name, value }) => name + ' = ' + value).join(', ')}
                  </Typography>
                )}
              </>
            )}
          </Box>
        </Box>
      )}

      {'error' in prepared ? (
        <Typography role="alert" sx={{ color: '#ff9485', overflowWrap: 'anywhere' }}>
          {prepared.error}
        </Typography>
      ) : (
        !advanced && (
          <Box
            sx={{ maxHeight: '18vh', overflowY: 'auto', overflowWrap: 'anywhere', flexShrink: 0 }}
          >
            <RuleSummaryBox value={value} conditionDisplayNames={conditionDisplayNames} />
          </Box>
        )
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: '90%', opacity: 0.6 }}>{t('Max per combat:')}</Typography>
        <NumericField
          allowEmpty
          currentValue={maxCount !== undefined ? String(maxCount) : ''}
          onNumericChange={(text) => onMaxCountChange(text ? Number(text) : undefined)}
          numericType="integer"
          slotProps={{ htmlInput: { placeholder: t('Unlimited') } }}
          sx={{ width: '120px', '& .MuiInputBase-input': { py: '3px' } }}
        />
      </Box>
      <GameButton fancyBorder disabled={'error' in prepared} onClick={onSave}>
        {saveLabel}
      </GameButton>
    </>
  );
};
