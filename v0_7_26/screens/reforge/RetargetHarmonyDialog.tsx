import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { HarmonyCard } from '../../components/game/recipes/HarmonySelectDialog';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getUnlockedHarmonies } from '../../harmony';
import type { RecipeHarmonyType } from '../../types/crafting';
import type { Item } from '../../types';
import { getCorruptionName } from '../../util/itemCorruption';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { buildRetargetResultItem, deriveRetargetRequirements } from './equipmentUpgradeUtils';
import { harmonyGrantsEffect } from '../../util/harmonyAugment';

interface RetargetHarmonyDialogProps {
  /** The item whose harmony augment is being changed. */
  item: Item;
  onSelect: (harmony: RecipeHarmonyType) => void;
  onClose: () => void;
}

export const RetargetHarmonyDialog: React.FC<RetargetHarmonyDialogProps> = ({
  item,
  onSelect,
  onClose,
}) => {
  const { flags } = useGameFlags();
  const [showMaximumHarmony, setShowMaximumHarmony] = useState(false);
  const currentHarmony = item.harmonyAugment?.type;
  // Keep the current harmony at the top for comparison, then offer unlocked
  // harmonies that grant this item an effect.
  const harmonies = getUnlockedHarmonies(flags);
  const orderedHarmonies: RecipeHarmonyType[] = [
    ...(currentHarmony ? ([currentHarmony] as RecipeHarmonyType[]) : []),
    ...harmonies.filter(
      (harmony) => harmony !== currentHarmony && harmonyGrantsEffect(item, harmony),
    ),
  ];

  return (
    <GameDialog
      id="retarget-harmony-select"
      showBackdrop
      onClose={onClose}
      closeSfx="BuildingLeave"
      width="md"
      height="80vh"
      title={t('Choose a New Harmony')}
      removePad
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            px: 10,
            pt: 4,
          }}
        >
          <Typography
            sx={{
              textAlign: 'center',
              opacity: 0.9,
            }}
          >
            {t(
              'A harmony is the discipline the item follows to hold its power in balance. Retargeting reworks the item to follow a different one, but half of its current quality is unmade back into hidden potential.',
            )}
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                checked={showMaximumHarmony}
                onChange={(event) => setShowMaximumHarmony(event.target.checked)}
                size="small"
              />
            }
            label={t('Preview at Maximum Harmony Level')}
            sx={{ alignSelf: 'center', mb: -0.5 }}
          />

          <Box sx={{ height: '1px', background: 'rgba(212,175,55,0.35)' }} />
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            flexBasis: 0,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            gap: 2,
            px: 8,
            mt: 2,
          }}
        >
          {orderedHarmonies.map((harmony) => {
            const isCurrent = harmony === currentHarmony;
            // For the current harmony, preview the item as it is now so the
            // player can read its current effects in the tooltip. For retarget
            // candidates, apply the requirement hooks just as the selected
            // operation does, so modded result values appear in this preview.
            const resultItem = isCurrent ? item : buildRetargetResultItem(item, harmony);
            const preview =
              isCurrent || !resultItem
                ? resultItem
                : deriveRetargetRequirements(item, resultItem, flags).resultItem;
            if (!preview) return null;

            const maximumHarmonyPreview = showMaximumHarmony
              ? (() => {
                  const maximumQuality =
                    (preview.harmonyAugment?.quality ?? 0) + (preview.hiddenPotential ?? 0);
                  const maximumItem = getFullItem({
                    name: preview.name,
                    enchantment: preview.enchantment
                      ? {
                          kind: preview.enchantment.kind,
                          rarity: preview.enchantment.rarity,
                        }
                      : undefined,
                    attunements: preview.attunements,
                    corruption:
                      preview.corruption === null ? null : getCorruptionName(preview.corruption),
                    harmonyAugment: preview.harmonyAugment
                      ? { ...preview.harmonyAugment, quality: maximumQuality }
                      : undefined,
                    hiddenPotential: 0,
                    stacks: 1,
                  });
                  return isCurrent
                    ? maximumItem
                    : deriveRetargetRequirements(item, maximumItem, flags).resultItem;
                })()
              : preview;

            return (
              <HarmonyCard
                key={harmony}
                harmony={harmony}
                item={item}
                previewItem={maximumHarmonyPreview}
                compareItem={isCurrent ? undefined : item}
                disabled={isCurrent}
                disabledLabel={isCurrent ? t('Currently Selected') : undefined}
                onSelect={isCurrent ? () => undefined : () => onSelect(harmony)}
              />
            );
          })}
          <Box
            sx={{
              height: '50px',
              minHeight: '50px',
            }}
          />
        </Box>
      </Box>
    </GameDialog>
  );
};
