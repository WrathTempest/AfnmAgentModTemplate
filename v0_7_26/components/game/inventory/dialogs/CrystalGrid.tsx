import {
  Check,
  CheckBox,
  CheckBoxOutlineBlank,
  ExpandMore,
  IndeterminateCheckBox,
  Lock,
  LockOpen,
} from '@mui/icons-material';
import { Box, ButtonBase, Divider, Typography } from '@mui/material';
import { useState } from 'react';
import { elementToName, techniqueElements } from '../../../../types/element';
import type { Item, TechniqueCrystalItem } from '../../../../types/item';
import { formatNumber } from '../../../../util/formatNumber';
import { getItemKey } from '../../../../util/itemMatching';
import { t } from '../../../../util/translation';
import { ResponsiveTypography } from '../../../mui/ResponsiveTypography';
import { ItemPicker } from '../../ItemPicker';

const schoolOrder = techniqueElements.map((element) => elementToName[element]);

function categoryOrder(key: string) {
  const index = schoolOrder.indexOf(key);
  return index < 0 ? schoolOrder.length : index;
}

interface Props {
  total: number;
  initialRealm: Item['realm'];
  crystals: TechniqueCrystalItem[];
  quantities: Map<string, number>;
  lockedKeys: string[];
  allLocked: boolean;
  onToggleLock: () => void;
  onChange: (next: Map<string, number>) => void;
}

export function CrystalGrid({
  initialRealm,
  crystals,
  quantities,
  total,
  lockedKeys,
  allLocked,
  onToggleLock,
  onChange,
}: Props) {
  const [showSchools, setShowSchools] = useState(false);
  const groups = new Map<string, TechniqueCrystalItem[]>();
  for (const item of crystals) {
    const key = item.crystalCategory.key;
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  const schools = [...groups.entries()].sort(([a], [b]) => categoryOrder(a) - categoryOrder(b));

  const realmCount = new Set(crystals.map((item) => item.realm)).size;
  const quantity = (item: Item) => Math.min(item.stacks, quantities.get(getItemKey(item)) ?? 0);

  function toggle(items: Item[]) {
    const next = new Map(quantities);
    const clear = items.every((item) => quantity(item) > 0);
    for (const item of items) {
      if (clear) next.delete(getItemKey(item));
      else next.set(getItemKey(item), item.stacks);
    }
    onChange(next);
  }

  function invert() {
    const next = new Map<string, number>();
    for (const item of crystals) {
      const remaining = item.stacks - quantity(item);
      if (remaining) next.set(getItemKey(item), remaining);
    }
    onChange(next);
  }

  function groupButton(label: string, items: Item[], school?: string) {
    const count = items.filter((item) => quantity(item) > 0).length;
    const Icon =
      count === items.length ? CheckBox : count ? IndeterminateCheckBox : CheckBoxOutlineBlank;
    return (
      <ButtonBase
        key={school}
        aria-pressed={count === items.length || (count > 0 && 'mixed')}
        onClick={() => toggle(items)}
        sx={{
          font: 'inherit',
          gap: 0.75,
          px: 1,
          py: 0.25,
          borderRadius: 1,
          '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
        }}
      >
        <Icon fontSize="inherit" />
        {label}
      </ButtonBase>
    );
  }

  function selectionMark(item: Item) {
    const key = getItemKey(item);
    if (!quantities.has(key)) return null;
    const amount = quantity(item);
    const partial = amount < item.stacks;
    const count = partial ? `${amount}/${item.stacks}` : formatNumber(amount);
    return (
      <>
        <Check
          sx={{
            position: 'absolute',
            top: -3,
            right: -3,
            pointerEvents: 'none',
            bgcolor: '#ffdf8c',
            color: '#342110',
            borderRadius: '50%',
            fontSize: 21,
            border: '1px solid #503a19',
            stroke: 'currentColor',
            strokeWidth: 1.5,
          }}
        />
        {item.stacks > 1 && (
          <Box
            sx={{
              position: 'absolute',
              right: 5,
              bottom: 5,
              height: 24,
              width: 65,
              pointerEvents: 'none',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              '&:focus-within > div': { visibility: 'hidden' },
            }}
          >
            <ResponsiveTypography
              aria-hidden
              fontSize="120%"
              sx={{
                color: partial ? '#ffdc74' : 'white',
                whiteSpace: 'nowrap',
                lineHeight: 1,
                textAlign: 'right',
              }}
            >
              {count}
            </ResponsiveTypography>
            <Box
              component="input"
              type="text"
              inputMode="numeric"
              aria-label={t('Quantity of {name}', { name: t(item.displayName ?? item.name) })}
              value={amount || ''}
              onPointerDown={(event) => event.stopPropagation()}
              onFocus={(event) => event.target.select()}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur();
              }}
              onBlur={() => {
                if (!amount) {
                  const next = new Map(quantities);
                  next.delete(key);
                  onChange(next);
                }
              }}
              onChange={(event) => {
                const value = event.target.value;
                if (!/^\d*$/.test(value)) return;
                onChange(new Map(quantities).set(key, Math.min(item.stacks, Number(value))));
              }}
              sx={{
                position: 'absolute',
                right: 0,
                height: '100%',
                width: Math.min(65, Math.max(24, count.length * 12 + 8)),
                pointerEvents: 'auto',
                color: 'white',
                font: 'inherit',
                textShadow: 'inherit',
                p: 0,
                textAlign: 'center',
                background: 'none',
                border: 0,
                '&:focus': { width: '100%', outline: '1px solid #ffdf8c' },
                '&:not(:focus)': { opacity: 0 },
              }}
            />
          </Box>
        )}
      </>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          mt: 2.5,
          mb: 1.5,
          mx: 3,
          gap: 1,
          '@media (max-height: 760px)': { mt: 1.5, mb: 0.5 },
        }}
      >
        <Typography aria-live="polite" sx={{ flexGrow: 1, fontSize: '120%' }}>
          {t('{count} of {total} crystals selected', {
            count: String(total),
            total: String(crystals.reduce((sum, item) => sum + item.stacks, 0)),
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            '& button': { font: 'inherit', px: 1.5, py: 0.5, borderRadius: 1 },
            '& button:hover, & button:focus-visible, & button[aria-expanded=true]': {
              bgcolor: 'action.hover',
            },
          }}
        >
          <ButtonBase
            onClick={() =>
              onChange(new Map(crystals.map((item) => [getItemKey(item), item.stacks])))
            }
          >
            {t('Select All')}
          </ButtonBase>
          <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
          <ButtonBase onClick={invert}>{t('Invert')}</ButtonBase>
          <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
          <ButtonBase onClick={() => onChange(new Map())}>{t('Clear')}</ButtonBase>
          <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
          <ButtonBase aria-expanded={showSchools} onClick={() => setShowSchools(!showSchools)}>
            {t('By School')}
            <ExpandMore sx={{ transform: showSchools ? 'rotate(180deg)' : undefined }} />
          </ButtonBase>
          <Divider
            orientation="vertical"
            flexItem
            sx={{ my: 1, display: { xs: 'none', sm: 'block' } }}
          />
          <ButtonBase
            disabled={!total}
            onClick={onToggleLock}
            sx={{ gap: 0.5, '&:disabled': { opacity: 0.5 } }}
          >
            {allLocked ? <LockOpen fontSize="small" /> : <Lock fontSize="small" />}
            {allLocked ? t('Unlock Stacks') : t('Lock Stacks')}
          </ButtonBase>
        </Box>
      </Box>
      {showSchools && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', mb: 1 }}>
          {schools.map(([key, items]) => groupButton(t(items[0].crystalCategory), items, key))}
        </Box>
      )}
      <Box
        sx={{
          display: 'flex',
          // One 75px tile row and a realm heading. Allow a second row on narrow screens.
          '--realm-height': '132px',
          ...(schools.length > 4 && {
            '@media (max-width: 680px)': { '--realm-height': '215px' },
          }),
          minHeight: 132,
          height: `calc(${realmCount} * var(--realm-height))`,
          maxHeight: 'round(down, min(63vh, 100vh - 240px), var(--realm-height))',
          flexGrow: 1,
        }}
      >
        <ItemPicker
          initialRealm={initialRealm}
          customItems={crystals}
          getItemOrder={(item) =>
            schools.findIndex(([, items]) => items.some((crystal) => crystal === item))
          }
          isValid={(item) => item.kind === 'technique' && item.subKind === 'crystal'}
          onClick={(item) => toggle([item])}
          noValidMessage={t('No technique crystals in your ring.')}
          renderGroupLabel={groupButton}
          renderItemOverlay={selectionMark}
          disableTooltips
          getItemCaption={(item) =>
            lockedKeys.includes(getItemKey(item)) && (
              <Lock
                aria-label={t('Locked against dust conversion')}
                sx={{
                  position: 'absolute',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  left: -4,
                  pointerEvents: 'none',
                  bgcolor: '#342110',
                  color: '#ffdf8c',
                  borderRadius: '50%',
                  fontSize: 21,
                  p: '2px',
                  border: '1px solid #ffdf8c',
                }}
              />
            )
          }
        />
      </Box>
    </>
  );
}
