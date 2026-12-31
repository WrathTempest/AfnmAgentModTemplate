import { Box, Portal } from '@mui/material';
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { closeInventoryActionResult, inventoryItemKind } from '../../../data/tutorial/tutorialIds';
import { registerInventoryInspector } from '../../../mod/inventoryInspection';
import type { AppDispatch, RootState } from '../../../store';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import type { ItemDesc } from '../../../types/item';
import { getFullItem } from '../../../util/getFullItem';
import { findMatchingItem } from '../../../util/itemMatching';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';
import { CrystalCrack } from '../../effects/CrystalCrack';
import { GameDialog } from '../GameDialog';
import { GameDialogDepthContext } from '../GameDialogDepthContext';
import { AppearanceChangeDialog } from './dialogs/AppearanceChangeDialog';
import { StatRedistributionDialog } from './dialogs/StatRedistributionDialog';
import { EnchantItemDialog } from './dialogs/EnchantItemDialog';
import { EnchantmentDialog } from './dialogs/EnchantmentDialog';
import { TechniqueCrystalDialog } from './dialogs/TechniqueCrystalDialog';
import {
  InventoryActionDialogsContext,
  opensCrystalDialog,
  type InventoryItemDialog,
} from './inventoryActionDialogs';
import { MemoInventoryItem } from './InventoryItem';
import type { OpenItem } from './itemAction';

function InventoryInspection({ desc, onClose }: { desc: ItemDesc; onClose: () => void }) {
  const owned = useSelector((state: RootState) => findMatchingItem(desc, state.inventory.items));
  const item = useMemo(() => owned && getFullItem(owned), [owned]);
  useEffect(() => {
    if (!owned) onClose();
  }, [owned, onClose]);
  return (
    item && (
      <GameDialog
        id="inventory-inspected-item"
        title={t(item.displayName ?? item.name)}
        showBackdrop
        onClose={onClose}
      >
        <MemoInventoryItem item={item} actionsOnly onClose={onClose} />
      </GameDialog>
    )
  );
}

export function InventoryActionHost({ children }: PropsWithChildren) {
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const parentDialog = useContext(GameDialogDepthContext);
  const { fastRewardAnimations } = useContext(GameSettings);
  const [inspected, setInspected] = useState<ItemDesc>();
  const [result, setResult] = useState<ReactNode>();
  const [dialog, setDialog] = useState<InventoryItemDialog>();
  const [crystals, setCrystals] = useState<OpenItem[]>([]);
  const crystal = crystals[0];
  const openingCrystal = !!crystal;
  const setOpenItem = useCallback(
    (item: OpenItem) => setCrystals((pending) => [...pending, item]),
    [],
  );
  const closeInspection = useCallback(() => setInspected(undefined), []);
  const closeDialog = () => setDialog(undefined);

  useLayoutEffect(
    () =>
      registerInventoryInspector((desc) => {
        const { items, favoritedItems } = store.getState().inventory;
        const owned = findMatchingItem(desc, items);
        if (!owned || openingCrystal) return false;
        const item = getFullItem(owned);
        if (opensCrystalDialog(item, favoritedItems)) {
          setDialog({ kind: 'crystals', item });
        } else {
          setInspected(owned);
        }
        playSfx('OpenEquip');
        dispatch(advanceTutorial(inventoryItemKind + item.kind));
        return true;
      }, parentDialog?.depth ?? 0),
    [store, dispatch, playSfx, openingCrystal, parentDialog],
  );

  useEffect(() => {
    if (!crystal) return;
    const timeout = setTimeout(
      () => {
        crystal.onComplete();
        setCrystals((pending) => pending.slice(1));
      },
      fastRewardAnimations ? 1000 : 3000,
    );
    return () => clearTimeout(timeout);
  }, [crystal, fastRewardAnimations]);

  const dialogs = useMemo(
    () => ({ setResult, setOpenItem, setDialog, openingCrystal }),
    [setOpenItem, openingCrystal],
  );

  return (
    <InventoryActionDialogsContext.Provider value={dialogs}>
      {children}
      {inspected && <InventoryInspection desc={inspected} onClose={closeInspection} />}
      {result != null && (
        <GameDialog
          id="inventory-action-result"
          onClose={() => setResult(undefined)}
          showBackdrop
          width="sm"
          height="50vh"
          closeElementId={closeInventoryActionResult}
          removePad
        >
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              minHeight: 0,
            }}
          >
            <Box
              role="alert"
              aria-live="assertive"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'safe center',
                flexGrow: 1,
                minHeight: 0,
                maxHeight: '100%',
                overflowY: 'auto',
              }}
            >
              {result}
            </Box>
          </Box>
        </GameDialog>
      )}
      {dialog?.kind === 'crystals' && (
        <TechniqueCrystalDialog initialItem={dialog.item} onClose={closeDialog} />
      )}
      {dialog?.kind === 'enchantment' && (
        <EnchantmentDialog item={dialog.item} isOpen onClose={closeDialog} />
      )}
      {dialog?.kind === 'enchantItem' && (
        <EnchantItemDialog item={dialog.item} isOpen onClose={closeDialog} />
      )}
      {dialog?.kind === 'redistribution' &&
        dialog.item.kind === 'pill' &&
        dialog.item.pillKind === 'stat_redistribution' && (
          <StatRedistributionDialog item={dialog.item} onClose={closeDialog} />
        )}
      {dialog?.kind === 'appearance' && (
        <AppearanceChangeDialog
          item={dialog.item}
          isOpen
          onClose={closeDialog}
          onComplete={() => setResult(undefined)}
        />
      )}
      {crystal && (
        <Portal>
          {crystal.kind === 'battleArt' ? (
            <CrystalCrack crystal={crystal.item} battleArt={crystal.data} />
          ) : (
            <CrystalCrack crystal={crystal.item} technique={crystal.data} />
          )}
        </Portal>
      )}
    </InventoryActionDialogsContext.Provider>
  );
}
