import { addMetric } from '../../../../util/playerMetrics';
import { recordItemUse } from '../../../../util/activityMetrics';
import { Box, Typography } from '@mui/material';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../../store/slices/playerSlice';
import { recordAddQi } from '../../../../store/slices/monthSlice';
import { getQiAbsorptionMultiplier } from '../../../../util/getQiAbsorptionMultiplier';
import { attemptAddQi, getMaxQi } from '../../../../util/getMaxQi';
import { formatNumber } from '../../../../util/formatNumber';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import type { InventoryActionButton } from '../../../../types/inventoryActions';
import { t } from '../../../../util/translation';

export const handleElixirActions = (context: ItemActionContext): ItemActionResult => {
  const { item, player, breakthrough, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'elixir') {
    return { groups: [] };
  }

  const buttons: InventoryActionButton[] = [
    {
      key: 'consume-1',
      label: t('Consume 1'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          1
        </Box>
      ),
      tooltip: t('Drink one elixir to gain qi'),
      disabled: player.qi === getMaxQi(player.realm, player.realmProgress),
      onClick: () => {
        const newPlayer = { ...player };

        const qi = Math.floor(item.qi * getQiAbsorptionMultiplier(player, breakthrough));

        const qiChangeResult = attemptAddQi(qi, newPlayer);

        dispatch(recordAddQi(qiChangeResult.added));
        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem({ ...item, stacks: 1 }));
        recordItemUse(item);
        addMetric('qiOverflowed', qiChangeResult.lost);
        setResult([
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {qiChangeResult.lost > 0
              ? t('Qi: +{added} ({lost} overflowed)', {
                  added: formatNumber(qiChangeResult.added),
                  lost: formatNumber(qiChangeResult.lost),
                })
              : t('Qi: +{added}', { added: formatNumber(qiChangeResult.added) })}
          </Typography>,
        ]);
        playSfx('Drink');
        setClicked(false);
      },
    },
  ];

  if (item.stacks > 1) {
    const maxQi = getMaxQi(player.realm, player.realmProgress);
    const qiNeeded = maxQi - player.qi;
    const qiPerElixir = Math.floor(item.qi * getQiAbsorptionMultiplier(player, breakthrough));
    const stacksToConsume = Math.min(item.stacks, Math.ceil(qiNeeded / qiPerElixir));

    buttons.push({
      key: 'consume-until-max',
      label: t('Drink Until Max'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Drink elixirs from this stack until your qi is full'),
      disabled: player.qi === maxQi,
      onClick: () => {
        const newPlayer = { ...player };

        const qi = qiPerElixir * stacksToConsume;
        const qiChangeResult = attemptAddQi(qi, newPlayer);

        dispatch(recordAddQi(qiChangeResult.added));
        dispatch(updatePlayer(newPlayer));
        dispatch(removeItem({ ...item, stacks: stacksToConsume }));
        recordItemUse(item, stacksToConsume);
        addMetric('qiOverflowed', qiChangeResult.lost);
        setResult([
          <Typography
            sx={{
              fontSize: '150%',
            }}
          >
            {qiChangeResult.lost > 0
              ? t('Qi: +{added} ({lost} overflowed)', {
                  added: formatNumber(qiChangeResult.added),
                  lost: formatNumber(qiChangeResult.lost),
                })
              : t('Qi: +{added}', { added: formatNumber(qiChangeResult.added) })}
          </Typography>,
        ]);
        playSfx('Drink');
        setClicked(false);
      },
    });
  }

  return {
    groups: [
      {
        id: 'consume',
        buttons,
      },
    ],
  };
};
