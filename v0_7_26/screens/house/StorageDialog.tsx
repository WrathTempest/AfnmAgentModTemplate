import { Box, Divider, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { ReactNode } from 'react';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { ShopComponent } from '../../components/game/ShopComponent';
import { getFullItem } from '../../util/getFullItem';
import { unknownItem } from '../../data/items/unknownItem';
import { sellItemCostMap } from '../../types/item';
import {
  removeItemBatch,
  addStorageItemBatch,
  removeStorageItemBatch,
  addItemBatch,
} from '../../store/slices/inventorySlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';

interface StorageDialogProps {
  showStorage: 'choice' | 'deposit' | 'withdraw' | undefined;
  setShowStorage: (mode: 'choice' | 'deposit' | 'withdraw' | undefined) => void;
}

const StorageDialog: React.FC<StorageDialogProps> = ({ showStorage, setShowStorage }) => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const inventory = useSelector((state: RootState) => state.inventory);

  if (showStorage === undefined) {
    return null;
  }

  let contents: ReactNode = null;

  if (showStorage === 'choice') {
    contents = (
      <Box
        sx={{
          flexGrow: 1,
          display: "flex"
        }}>
        <Box
          sx={{
            flexBasis: 0,
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center"
          }}>
          <GameButton
            onClick={() => {
              setShowStorage('withdraw');
              playSfx('ChangeTab');
            }}
            sx={{ alignSelf: 'center' }}
          >
            <Typography
              sx={{
                fontSize: "300%",
                mx: 3
              }}>
              {t('Withdraw', {}, 'storage')}
            </Typography>
          </GameButton>
        </Box>
        <Divider orientation="vertical" />
        <Box
          sx={{
            flexBasis: 0,
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center"
          }}>
          <GameButton
            onClick={() => {
              setShowStorage('deposit');
              playSfx('ChangeTab');
            }}
            sx={{ alignSelf: 'center' }}
          >
            <Typography
              sx={{
                fontSize: "300%",
                mx: 3
              }}>
              {t('Deposit')}
            </Typography>
          </GameButton>
        </Box>
      </Box>
    );
  } else if (showStorage === 'deposit') {
    contents = (
      <ShopComponent
        items={inventory.items
          .map(getFullItem)
          .filter((e) => e.name !== unknownItem.name)
          .map((e) => ({
            item: e,
            reputation: 0,
            valueModifier: 1,
          }))}
        valueMap={sellItemCostMap}
        money={0}
        moneyName={''}
        moneyIcon={undefined}
        moneyAction={t('Deposit')}
        mode="deposit"
        costMultiplier={1}
        charisma={0}
        onPurchase={(items) => {
          dispatch(removeItemBatch(items));
          dispatch(addStorageItemBatch(items));
          playSfx('Equip');
        }}
        refreshMonths={0}
        reputation={0}
        reputationGroup={''}
        storageMode={true}
      />
    );
  } else if (showStorage === 'withdraw') {
    contents = (
      <ShopComponent
        items={inventory.storage
          .map(getFullItem)
          .filter((e) => e.name !== unknownItem.name)
          .map((e) => ({
            item: e,
            reputation: 0,
            valueModifier: 1,
          }))}
        valueMap={sellItemCostMap}
        money={0}
        moneyName={''}
        moneyIcon={undefined}
        moneyAction={t('Withdraw', {}, 'storage')}
        mode="withdraw"
        costMultiplier={1}
        charisma={0}
        onPurchase={(items) => {
          dispatch(removeStorageItemBatch(items));
          dispatch(addItemBatch(items));
          playSfx('Equip');
        }}
        refreshMonths={0}
        reputation={0}
        reputationGroup={''}
        storageMode={true}
      />
    );
  }

  return (
    <GameDialog
      id="house-storage"
      showBackdrop
      onClose={() => {
        if (showStorage === 'choice') {
          setShowStorage(undefined);
        } else {
          setShowStorage('choice');
        }
      }}
      title={t('Storage Chest')}
    >
      {contents}
    </GameDialog>
  );
};

export default StorageDialog;
