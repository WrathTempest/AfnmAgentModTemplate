import { useState } from 'react';
import type { PotentialUtil } from '../../types/reforge';
import type { Item } from '../../types';
import { itemMap } from '../../data/items/items';
import { t } from '../../util/translation';
import { potentialConsume } from './potentialConsume';
import { potentialRealmToCost } from './potentialRealmToCost';
import { buildReforgeResultItem, deriveReforgeRequirements } from './equipmentUpgradeUtils';
import { ReforgeAnimationEffect } from './ReforgeAnimationEffect';
import { ReforgeOperationPanel } from './ReforgeOperationPanel';
import { ReforgeItemPicker } from './ReforgeItemPicker';
import { OperationResultDialog } from './OperationResultDialog';
import { useReforgeMode } from './useReforgeMode';
import { REFORGE_ACCENT } from './reforgeAccent';

import reforgeBackground from '../../assets/ui/reforge.png';

interface ReforgeModeScreenProps {
  onClose: () => void;
}

interface CompletedPotentialUnlock {
  from: Item;
  to: Item;
}

const hasHiddenPotential = (item: Item): boolean =>
  item.hiddenPotential !== undefined && item.hiddenPotential > 0;

export const ReforgeModeScreen: React.FC<ReforgeModeScreenProps> = ({ onClose }) => {
  const [selected, setSelected] = useState<PotentialUtil | undefined>(undefined);
  const [pending, setPending] = useState<PotentialUtil | undefined>(undefined);
  const [completedUnlock, setCompletedUnlock] = useState<
    CompletedPotentialUnlock | undefined
  >(undefined);

  const {
    dispatch,
    player,
    breakthrough,
    inventoryAndStorage,
    favoritedItems,
    gameFlags,
    playSfx,
    pickerOpen,
    setPickerOpen,
    showResult,
    setShowResult,
    showAnimation,
    setShowAnimation,
    isPinned,
    pinnedReforgeItems,
    handleClose,
    togglePin,
  } = useReforgeMode('reforge', onClose, selected?.item);

  const handleItemSelect = (item: Item) => {
    const potentialItem = buildReforgeResultItem(item);
    const { costItems, resultItem } = deriveReforgeRequirements(item, potentialItem, gameFlags);
    setSelected({ item, potentialUnlocked: resultItem, costItems });
  };

  return (
    <>
      <ReforgeOperationPanel
        id="reforge-main"
        title={t('Unlock Potential', {}, 'reforge')}
        background={reforgeBackground}
        accentRgb={REFORGE_ACCENT}
        confirmLabel={t('Unlock Potential', {}, 'reforge')}
        tooltipPin={t("Pin this reforge. It will appear in the 'Pinned' tab of Recipes and its materials will be highlighted in shops.")}
        tooltipUnpin={t('Unpin this reforge. It will no longer appear in the Pinned tab.')}
        selectedItem={selected?.item}
        resultItem={selected?.potentialUnlocked}
        costItems={selected?.costItems ?? []}
        player={player}
        breakthrough={breakthrough}
        inventory={inventoryAndStorage}
        isPinned={isPinned}
        onClose={showAnimation ? undefined : handleClose}
        onOpenPicker={() => setPickerOpen(true)}
        onTogglePin={togglePin}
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
      />

      {pickerOpen && (
        <ReforgeItemPicker
          id="reforge-reforge-picker"
          title={t('Reforgable Equipment')}
          noValidMessage={t('No valid items to reforge')}
          isValid={hasHiddenPotential}
          player={player}
          onSelect={handleItemSelect}
          onClose={() => setPickerOpen(false)}
          playSfx={playSfx}
        />
      )}

      {showResult && completedUnlock && (
        <OperationResultDialog
          resultItem={completedUnlock.to}
          resultLabel={t('Enhanced {from} to {to}', {
            from: `<itm>${t(completedUnlock.from.displayName ?? completedUnlock.from.name)}</itm>`,
            to: `<itm>${t(completedUnlock.to.displayName ?? completedUnlock.to.name)}</itm>`,
          })}
          player={player}
          breakthrough={breakthrough}
          onClose={() => {
            setShowResult(false);
            setCompletedUnlock(undefined);
          }}
        />
      )}

      {showAnimation && pending && (
        <ReforgeAnimationEffect
          materials={
            pending.item.realm !== 'any'
              ? [
                  pending.item,
                  ...potentialRealmToCost(pending.item, pending.item.realm).map(
                    (itemDesc) => itemMap[itemDesc.name],
                  ),
                ]
              : [pending.item]
          }
          resultItem={pending.potentialUnlocked}
          onComplete={() => {
            setShowAnimation(false);
            const newItem = potentialConsume(
              pending,
              dispatch,
              inventoryAndStorage,
              player,
              gameFlags,
              favoritedItems,
              pinnedReforgeItems,
            );
            setPending(undefined);
            setCompletedUnlock(newItem ? { from: pending.item, to: newItem } : undefined);
            if (newItem && hasHiddenPotential(newItem)) {
              handleItemSelect(newItem);
            } else {
              setSelected(undefined);
            }
            setShowResult(true);
          }}
        />
      )}
    </>
  );
};
