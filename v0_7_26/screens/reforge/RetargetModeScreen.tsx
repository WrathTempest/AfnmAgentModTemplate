import { useState } from 'react';
import type { RetargetUtil } from '../../types/reforge';
import type { Item } from '../../types';
import type { RecipeHarmonyType } from '../../types/crafting';
import { t } from '../../util/translation';
import { itemKindHasHarmonyStat } from '../../util/harmonyAugment';
import { retargetConsume } from './retargetConsume';
import { buildRetargetResultItem, deriveRetargetRequirements } from './equipmentUpgradeUtils';
import { ReforgeAnimationEffect } from './ReforgeAnimationEffect';
import { ReforgeOperationPanel } from './ReforgeOperationPanel';
import { ReforgeItemPicker } from './ReforgeItemPicker';
import { RetargetHarmonyDialog } from './RetargetHarmonyDialog';
import { OperationResultDialog } from './OperationResultDialog';
import { useReforgeMode } from './useReforgeMode';
import { RETARGET_ACCENT } from './reforgeAccent';
import { harmonyConfigs } from '../../harmony';

import reforgeBackground from '../../assets/ui/reforge.png';
import { Box } from '@mui/material';

interface RetargetModeScreenProps {
  onClose: () => void;
}

const canRetarget = (item: Item): boolean =>
  item.harmonyAugment !== undefined && itemKindHasHarmonyStat(item.kind);

export const RetargetModeScreen: React.FC<RetargetModeScreenProps> = ({ onClose }) => {
  const [selected, setSelected] = useState<RetargetUtil | undefined>(undefined);
  const [pending, setPending] = useState<RetargetUtil | undefined>(undefined);
  // The item chosen in the picker, awaiting a new harmony selection.
  const [harmonyBase, setHarmonyBase] = useState<Item | undefined>(undefined);

  const {
    dispatch,
    player,
    breakthrough,
    inventoryAndStorage,
    favoritedItems,
    pinnedReforgeItems,
    gameFlags,
    playSfx,
    pickerOpen,
    setPickerOpen,
    showResult,
    setShowResult,
    showAnimation,
    setShowAnimation,
    handleClose,
  } = useReforgeMode('retarget', onClose, selected?.item);

  const handleItemSelect = (item: Item) => {
    setHarmonyBase(item);
  };

  const handleHarmonySelect = (harmony: RecipeHarmonyType) => {
    if (!harmonyBase) return;
    const retargeted = buildRetargetResultItem(harmonyBase, harmony);
    if (!retargeted) return;
    const requirements = deriveRetargetRequirements(harmonyBase, retargeted, gameFlags);
    setSelected({
      item: harmonyBase,
      retargeted: requirements.resultItem,
      costItems: requirements.costItems,
    });
    setHarmonyBase(undefined);
    playSfx('Confirm');
  };

  const selectedHarmony = harmonyConfigs[selected?.retargeted.harmonyAugment?.type ?? 'formless'];
  const HarmonyIcon = selectedHarmony.icon;

  return (
    <>
      <ReforgeOperationPanel
        id="reforge-retarget"
        title={t('Retarget', {}, 'reforge')}
        background={reforgeBackground}
        accentRgb={RETARGET_ACCENT}
        confirmLabel={t('Change Harmony')}
        selectedItem={selected?.item}
        resultItem={selected?.retargeted}
        costItems={selected?.costItems ?? []}
        player={player}
        breakthrough={breakthrough}
        inventory={inventoryAndStorage}
        onClose={showAnimation ? undefined : handleClose}
        onOpenPicker={() => setPickerOpen(true)}
        onConfirm={
          showAnimation
            ? undefined
            : () => {
                if (!selected) return;
                playSfx('Confirm');
                setShowAnimation(true);
                setPending(selected);
              }
        }
        playSfx={playSfx}
        actionPreviewComponent={
          <Box
            sx={{
              pointerEvents: 'all',
              position: 'absolute',
              top: '10%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              px: 1,
              whiteSpace: 'nowrap',
              fontFamily: 'fancyFont',
              fontSize: '80%',
            }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                flexShrink: 0,
                borderRadius: '50%',
                border: '2px solid #d4af37',
                background: 'radial-gradient(circle, rgba(0,0,0,0.4), rgba(0,0,0,0.7))',
                boxShadow: 'inset 0 0 8px rgba(0,0,0,0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <HarmonyIcon
                sx={{
                  fontSize: 30,
                  strokeWidth: '1px',
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                }}
                style={{
                  color: selectedHarmony.iconColour,
                  stroke: selectedHarmony.iconBorderColour,
                }}
              />
            </Box>
          </Box>
        }
      />

      {pickerOpen && (
        <ReforgeItemPicker
          id="reforge-retarget-picker"
          title="Augmented Equipment"
          noValidMessage={t('No valid items to retarget')}
          isValid={canRetarget}
          player={player}
          onSelect={handleItemSelect}
          onClose={() => setPickerOpen(false)}
          playSfx={playSfx}
        />
      )}

      {harmonyBase && (
        <RetargetHarmonyDialog
          item={harmonyBase}
          onSelect={handleHarmonySelect}
          onClose={() => setHarmonyBase(undefined)}
        />
      )}

      {showResult && selected && (
        <OperationResultDialog
          resultItem={selected.retargeted}
          resultLabel={t('Retargeted {from} to the {harmony} harmony', {
            from: `<itm>${t(selected.item.displayName ?? selected.item.name)}</itm>`,
            harmony: selected.retargeted.harmonyAugment
              ? t(harmonyConfigs[selected.retargeted.harmonyAugment.type].name)
              : '',
          })}
          player={player}
          breakthrough={breakthrough}
          onClose={() => {
            setShowResult(false);
            setSelected(undefined);
          }}
        />
      )}

      {showAnimation && pending && (
        <ReforgeAnimationEffect
          materials={[pending.item, ...pending.costItems]}
          resultItem={pending.retargeted}
          completeText={t('Retarget Complete!')}
          resultText={(resultItemName) => t('Retargeted into {resultItemName}', { resultItemName })}
          onComplete={() => {
            setShowAnimation(false);
            const finalItem = retargetConsume(
              pending,
              dispatch,
              inventoryAndStorage,
              player,
              gameFlags,
              favoritedItems,
              pinnedReforgeItems,
            );
            if (finalItem) setSelected({ ...pending, retargeted: finalItem });
            setShowResult(true);
            setPending(undefined);
          }}
        />
      )}
    </>
  );
};
