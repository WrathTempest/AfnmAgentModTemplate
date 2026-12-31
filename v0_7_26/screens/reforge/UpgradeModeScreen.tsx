import { useState } from 'react';
import { useStore } from 'react-redux';
import type { ReforgeItemSource, UpgradeUtil } from '../../types/reforge';
import type { Item } from '../../types';
import type { RootState } from '../../store';
import { itemMap } from '../../data/items/items';
import { t } from '../../util/translation';
import { findOwnedUpgradeItem, upgradeConsume } from './upgradeConsume';
import { upgradeRealmToCost } from './upgradeRealmToCost';
import {
  buildUpgradeResultItem,
  deriveUpgradeRequirements,
  getUpgradeMap,
} from './equipmentUpgradeUtils';
import { UpgradeAnimationEffect } from './UpgradeAnimationEffect';
import { ReforgeOperationPanel } from './ReforgeOperationPanel';
import { ReforgeItemPicker } from './ReforgeItemPicker';
import { OperationResultDialog } from './OperationResultDialog';
import { useReforgeMode } from './useReforgeMode';
import { UPGRADE_ACCENT } from './reforgeAccent';

import upgradeBackground from '../../assets/ui/upgrade.png';

interface UpgradeModeScreenProps {
  onClose: () => void;
}

interface CompletedUpgrade {
  from: Item;
  to: Item;
}

const isUpgradeable = (item: Item) => getUpgradeMap()[item.name] !== undefined;

export const UpgradeModeScreen: React.FC<UpgradeModeScreenProps> = ({ onClose }) => {
  const [selected, setSelected] = useState<UpgradeUtil | undefined>(undefined);
  const [pending, setPending] = useState<UpgradeUtil | undefined>(undefined);
  const [completedUpgrade, setCompletedUpgrade] = useState<CompletedUpgrade | undefined>(undefined);
  const store = useStore<RootState>();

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
  } = useReforgeMode('upgrade', onClose, selected?.item);

  const handleItemSelect = (item: Item, source: ReforgeItemSource = 'inventory') => {
    const upgradeItem = buildUpgradeResultItem(item);
    if (!upgradeItem) return;
    const { costItems, resultItem } = deriveUpgradeRequirements(item, upgradeItem, gameFlags);
    setSelected({ item, upgrade: resultItem, costItems, source });
  };

  return (
    <>
      <ReforgeOperationPanel
        id="reforge-upgrade"
        title={t('Reforge Realm', {}, 'reforge')}
        background={upgradeBackground}
        accentRgb={UPGRADE_ACCENT}
        confirmLabel={t('Reforge Realm', {}, 'reforge')}
        tooltipPin={t(
          "Pin this upgrade. It will appear in the 'Pinned' tab of Recipes and its materials will be highlighted in shops.",
        )}
        tooltipUnpin={t('Unpin this upgrade. It will no longer appear in the Pinned tab.')}
        selectedItem={selected?.item}
        resultItem={selected?.upgrade}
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
          id="reforge-upgrade-picker"
          title={t('Upgradeable Equipment')}
          noValidMessage={t('No valid items to upgrade')}
          isValid={isUpgradeable}
          player={player}
          onSelect={handleItemSelect}
          onClose={() => setPickerOpen(false)}
          playSfx={playSfx}
        />
      )}

      {showResult && completedUpgrade && (
        <OperationResultDialog
          resultItem={completedUpgrade.to}
          resultLabel={t('Upgraded {from} to {to}', {
            from: `<itm>${t(completedUpgrade.from.displayName ?? completedUpgrade.from.name)}</itm>`,
            to: `<itm>${t(completedUpgrade.to.displayName ?? completedUpgrade.to.name)}</itm>`,
          })}
          player={player}
          breakthrough={breakthrough}
          onClose={() => {
            setShowResult(false);
            setCompletedUpgrade(undefined);
          }}
        />
      )}

      {showAnimation && pending && (
        <UpgradeAnimationEffect
          materials={
            pending.item.realm !== 'any'
              ? [
                  pending.item,
                  ...upgradeRealmToCost(pending.item, pending.item.realm).map(
                    (itemDesc) => itemMap[itemDesc.name],
                  ),
                ]
              : [pending.item]
          }
          resultItem={pending.upgrade}
          onComplete={() => {
            setShowAnimation(false);
            const newItem = upgradeConsume(
              pending,
              dispatch,
              inventoryAndStorage,
              player,
              gameFlags,
              favoritedItems,
              pinnedReforgeItems,
            );
            setPending(undefined);
            const state = store.getState();
            const ownedItem = newItem
              ? findOwnedUpgradeItem(
                  newItem,
                  state.player.player,
                  state.inventory.items,
                  pending.source,
                )
              : undefined;
            const displayedItem = ownedItem?.item ?? newItem;
            setCompletedUpgrade(
              displayedItem ? { from: pending.item, to: displayedItem } : undefined,
            );
            if (ownedItem && isUpgradeable(ownedItem.item)) {
              handleItemSelect(ownedItem.item, ownedItem.source);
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
