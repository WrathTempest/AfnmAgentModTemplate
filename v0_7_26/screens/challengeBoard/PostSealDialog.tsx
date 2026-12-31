import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import React, { useState } from 'react';
import { Box, Menu, MenuItem, TextField, Typography } from '@mui/material';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { MAX_SUBMITTED_BUILDS } from './constants';
import { t } from '../../util/translation';
import { ChallengeModifiers } from '../../types/buildSubmission';
import { TechniqueElement, elementToName } from '../../types/element';

export interface PostSealDialogProps {
  displayName: string;
  onDisplayNameChange: (name: string) => void;
  combatModifiers: ChallengeModifiers;
  onCombatModifiersChange: (modifiers: ChallengeModifiers) => void;
  submitting: boolean;
  submitError: string | null;
  submittedCount: number;
  onClose: () => void;
  onSubmit: () => void;
}

const MAX_MODIFIERS = 3;

type ModifierType =
  'gracePeriod' | 'schoolVow' | 'disableItems' | 'disableDroplets' | 'shadowSickness';

const MODIFIER_LABELS: Record<ModifierType, string> = {
  gracePeriod: t('Grace Period', {}, 'buff'),
  schoolVow: t('School Vow'),
  disableItems: t('No Items', {}, 'buff'),
  disableDroplets: t('No Droplets', {}, 'buff'),
  shadowSickness: t('Shadow Miasma', {}, 'buff'),
};

const MODIFIER_DESCRIPTIONS: Record<ModifierType, string> = {
  gracePeriod: t('Both sides gain 100% damage resistance for the opening rounds.'),
  schoolVow: t('Both sides are restricted to one technique school.'),
  disableItems: t('All items disabled: pills, concoctions, and consumables cannot be used.'),
  disableDroplets: t('Techniques with qi droplet costs cannot be used.'),
  shadowSickness: t('Both sides gain 1 stack of Shadow Sickness each round.'),
};

// Sub-option sets for modifiers that need a value
const GRACE_OPTIONS: { value: number; label: string }[] = [
  { value: 3, label: t('3 rounds') },
  { value: 9, label: t('9 rounds') },
  { value: 18, label: t('18 rounds') },
];

const VOW_OPTIONS: { value: TechniqueElement; label: string }[] = [
  { value: 'fist', label: t(elementToName['fist'], {}, 'element') },
  { value: 'blood', label: t(elementToName['blood'], {}, 'element') },
  { value: 'blossom', label: t(elementToName['blossom'], {}, 'element') },
  { value: 'cloud', label: t(elementToName['cloud'], {}, 'element') },
  { value: 'celestial', label: t(elementToName['celestial'], {}, 'element') },
  { value: 'weapon', label: t(elementToName['weapon'], {}, 'element') },
  { value: 'none', label: t(elementToName['none'], {}, 'element') },
];

// Which modifier types require a sub-option picker before being added
const NEEDS_SUBOPTION: Set<ModifierType> = new Set(['gracePeriod', 'schoolVow']);

function getActiveChips(modifiers: ChallengeModifiers): { type: ModifierType; label: string }[] {
  const chips: { type: ModifierType; label: string }[] = [];
  if (modifiers.gracePeriodRounds && modifiers.gracePeriodRounds > 0) {
    chips.push({
      type: 'gracePeriod',
      label: t('Grace: {n}r', { n: String(modifiers.gracePeriodRounds) }),
    });
  }
  if (modifiers.schoolVow) {
    chips.push({
      type: 'schoolVow',
      label: t('{school} Vow', {
        school: t(elementToName[modifiers.schoolVow], {}, 'element'),
      }),
    });
  }
  if (modifiers.disableItems) {
    chips.push({ type: 'disableItems', label: MODIFIER_LABELS.disableItems });
  }
  if (modifiers.disableDroplets) {
    chips.push({
      type: 'disableDroplets',
      label: MODIFIER_LABELS.disableDroplets,
    });
  }
  if (modifiers.shadowSickness) {
    chips.push({
      type: 'shadowSickness',
      label: MODIFIER_LABELS.shadowSickness,
    });
  }
  return chips;
}

function isModifierActive(modifiers: ChallengeModifiers, type: ModifierType): boolean {
  switch (type) {
    case 'gracePeriod':
      return (modifiers.gracePeriodRounds ?? 0) > 0;
    case 'schoolVow':
      return !!modifiers.schoolVow;
    case 'disableItems':
      return !!modifiers.disableItems;
    case 'disableDroplets':
      return !!modifiers.disableDroplets;
    case 'shadowSickness':
      return !!modifiers.shadowSickness;
  }
}

function removeModifier(modifiers: ChallengeModifiers, type: ModifierType): ChallengeModifiers {
  switch (type) {
    case 'gracePeriod':
      return { ...modifiers, gracePeriodRounds: undefined };
    case 'schoolVow':
      return { ...modifiers, schoolVow: null };
    case 'disableItems':
      return { ...modifiers, disableItems: undefined };
    case 'disableDroplets':
      return { ...modifiers, disableDroplets: undefined };
    case 'shadowSickness':
      return { ...modifiers, shadowSickness: undefined };
  }
}

const ALL_MODIFIER_TYPES: ModifierType[] = [
  'gracePeriod',
  'schoolVow',
  'disableItems',
  'disableDroplets',
  'shadowSickness',
];

export const PostSealDialog: React.FC<PostSealDialogProps> = ({
  displayName,
  onDisplayNameChange,
  combatModifiers,
  onCombatModifiersChange,
  submitting,
  submitError,
  submittedCount,
  onClose,
  onSubmit,
}) => {
  const remaining = MAX_SUBMITTED_BUILDS - submittedCount;
  const activeChips = getActiveChips(combatModifiers);
  const activeCount = activeChips.length;
  const atLimit = activeCount >= MAX_MODIFIERS;

  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [pendingType, setPendingType] = useState<ModifierType | null>(null);

  const availableTypes = ALL_MODIFIER_TYPES.filter(
    (type) => !isModifierActive(combatModifiers, type),
  );

  const handleAddClick = (e: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(e.currentTarget);
    setPendingType(null);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setPendingType(null);
  };

  const handleTypeClick = (type: ModifierType) => {
    if (NEEDS_SUBOPTION.has(type)) {
      setPendingType(type);
    } else {
      const updated = { ...combatModifiers };
      if (type === 'disableItems') updated.disableItems = true;
      if (type === 'disableDroplets') updated.disableDroplets = true;
      if (type === 'shadowSickness') updated.shadowSickness = true;
      onCombatModifiersChange(updated);
      setMenuAnchor(null);
      setPendingType(null);
    }
  };

  const handleSubOption = (type: ModifierType, value: number | TechniqueElement) => {
    const updated = { ...combatModifiers };
    if (type === 'gracePeriod') updated.gracePeriodRounds = value as number;
    if (type === 'schoolVow') updated.schoolVow = value as TechniqueElement;
    onCombatModifiersChange(updated);
    setMenuAnchor(null);
    setPendingType(null);
  };

  return (
    <GameDialog
      id="pin-challenge"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="75vh"
      title={t('Post Your Seal')}
    >
      <GameFlowBinding flow={() => defineGameFlow(
        z.object({
          displayName: z.string().trim().min(1).max(64),
          modifiers: z.object({
            gracePeriodRounds: z.union([z.literal(3), z.literal(9), z.literal(18)]).optional(),
            schoolVow: z.enum(['fist', 'blood', 'blossom', 'cloud', 'celestial', 'weapon', 'none']).nullable().optional(),
            disableItems: z.boolean().optional(),
            disableDroplets: z.boolean().optional(),
            shadowSickness: z.boolean().optional(),
          }).strict(),
        }).strict(),
        {
          name: 'prepare_challenge_seal',
          description: 'Set the seal display name and up to three challenge modifiers together. Posting remains the separate Submit action.',
          priority: 0,
          state: { displayName, combatModifiers, submitting, remaining, submitError },
          options: ALL_MODIFIER_TYPES.map(id => ({ id, description: MODIFIER_DESCRIPTIONS[id] })),
          plan(input) {
            if (submitting || remaining <= 0) throw new Error('Seal submission unavailable.');
            if (getActiveChips(input.modifiers).length > MAX_MODIFIERS) throw new Error('At most three modifiers are allowed.');
            return { summary: input, commit: () => {
              onDisplayNameChange(input.displayName);
              onCombatModifiersChange(input.modifiers);
              handleMenuClose();
            } };
          },
        },
      )} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%"
        }}>
        {/* Seal count */}
        <Box
          sx={{
            textAlign: "center",
            pb: 1
          }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "baseline",
              gap: "6px"
            }}>
            <Typography
              sx={{
                fontFamily: "fancyFont",
                fontSize: '310%',
                color: 'goldenrod',
                lineHeight: 1
              }}>
              {remaining}
            </Typography>
            <Typography sx={{ opacity: 0.45 }}>
              {t('of')} {MAX_SUBMITTED_BUILDS}
            </Typography>
          </Box>
          <Typography sx={{ opacity: 0.45, letterSpacing: '2px', mt: '4px' }}>
            {t('SEALS REMAINING')}
          </Typography>
        </Box>

        {/* Name field */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            px: 1,
            pb: 1.5,
            flex: 1
          }}>
          <Typography sx={{ opacity: 0.45, letterSpacing: '2px', mb: '10px', textAlign: 'center' }}>
            {t('NAME ON THE SEAL')}
          </Typography>
          <TextField
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 64 } }}
            variant="standard"
            placeholder={t('Your name')}
            disabled={submitting}
            fullWidth
            autoFocus
            sx={{
              '& .MuiInput-root': {
                fontSize: '180%',
                fontFamily: 'fancyFont',
                '&:before': { borderBottomColor: 'rgba(180,130,40,0.3)' },
                '&:after': { borderBottomColor: 'goldenrod' },
              },
              '& .MuiInput-input': { textAlign: 'center' },
              '& .MuiInput-input::placeholder': { opacity: 0.18 },
            }}
          />
          {submitError !== null && (
            <Typography
              color="error"
              sx={{
                mt: "6px",
                textAlign: "center"
              }}>
              {submitError}
            </Typography>
          )}
        </Box>

        {/* Combat modifiers */}
        <Box
          sx={{
            borderTop: '1px solid rgba(180,130,40,0.18)',
            pt: 1.5,
            mb: 1.5,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.25
            }}>
            <Typography sx={{ opacity: 0.55, letterSpacing: '2px' }}>
              {t('COMBAT MODIFIERS')}
            </Typography>
            <Typography
              style={{
                opacity: atLimit ? 0.8 : 0.35,
                color: atLimit ? 'goldenrod' : 'inherit',
              }}
            >
              {activeCount} / {MAX_MODIFIERS}
            </Typography>
          </Box>

          {/* Active chips row */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.75,
              alignItems: "center",
              mb: activeChips.length > 0 ? 1 : 0
            }}>
            {activeChips.map((chip) => (
              <Box
                key={chip.type}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  pl: 1.5,
                  pr: 0.75,
                  py: '5px',
                  border: '1px solid rgba(180,130,40,0.6)',
                  background: 'rgba(180,130,40,0.15)',
                  color: 'rgba(240,210,120,0.95)',
                }}
              >
                {chip.label}
                <Box
                  role="button"
                  tabIndex={0}
                  component="span"
                  onClick={() =>
                    !submitting &&
                    onCombatModifiersChange(removeModifier(combatModifiers, chip.type))
                  }
                  sx={{
                    opacity: 0.5,
                    lineHeight: 1,
                    cursor: 'pointer',
                    px: '2px',
                    '&:hover': { opacity: 1 },
                  }}
                >
                  ×
                </Box>
              </Box>
            ))}
          </Box>

          {/* Add modifier button + dropdown */}
          {!atLimit && !submitting && (
            <>
              <Typography
                role="button"
                tabIndex={0}
                onClick={handleAddClick}
                sx={{
                  display: 'inline',
                  color: 'rgba(200,175,120,0.55)',
                  cursor: 'pointer',
                  letterSpacing: '1px',
                  userSelect: 'none',
                  '&:hover': { color: 'rgba(220,190,130,0.9)' },
                }}
              >
                {t('+ add modifier')}
              </Typography>

              <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={handleMenuClose}>
                {pendingType === null &&
                  availableTypes.map((type) => (
                    <MenuItem key={type} onClick={() => handleTypeClick(type)}>
                      <Box>
                        <Typography>{MODIFIER_LABELS[type]}</Typography>
                        <Typography sx={{ opacity: 0.5 }}>{MODIFIER_DESCRIPTIONS[type]}</Typography>
                      </Box>
                    </MenuItem>
                  ))}

                {pendingType !== null && (
                  <MenuItem onClick={() => setPendingType(null)} sx={{ opacity: 0.5 }}>
                    ← {t('Back')}
                  </MenuItem>
                )}
                {pendingType === 'gracePeriod' &&
                  GRACE_OPTIONS.map(({ value, label }) => (
                    <MenuItem key={value} onClick={() => handleSubOption('gracePeriod', value)}>
                      {label}
                    </MenuItem>
                  ))}
                {pendingType === 'schoolVow' &&
                  VOW_OPTIONS.map(({ value, label }) => (
                    <MenuItem key={value} onClick={() => handleSubOption('schoolVow', value)}>
                      {label}
                    </MenuItem>
                  ))}
              </Menu>
            </>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 3,
            pt: 2,
            borderTop: '1px solid rgba(180,130,40,0.18)'
          }}>
          <Typography sx={{ opacity: 0.65, lineHeight: 1.6, flex: 1 }}>
            {t(
              'Your current stances, techniques, equipped gear, stats, affinities, and breakthrough bonuses will be recorded. Disciples who answer fight under the same modifiers.',
            )}
          </Typography>
          <GameButton
            onClick={onSubmit}
            disabled={submitting || !displayName.trim()}
            sx={{ flexShrink: 0 }}
          >
            {submitting ? t('Posting...') : t('Post Seal')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
