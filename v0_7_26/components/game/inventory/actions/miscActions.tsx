import { recordItemUse } from '../../../../util/activityMetrics';
import { Box, Typography } from '@mui/material';
import { removeItem } from '../../../../store/slices/inventorySlice';
import { addCraftingTechnique } from '../../../../store/slices/playerSlice';
import { navigate } from '../../../../store/slices/screenSlice';
import { changeCurrentLocation } from '../../../../store/slices/locationSlice';
import { setInHouse } from '../../../../store/slices/houseSlice';
import { ItemActionContext, ItemActionResult } from '../itemAction';
import { t } from '../../../../util/translation';
import { OmniSealDialog } from '../dialogs/OmniSealDialog';

export const handleActionItemActions = (context: ItemActionContext): ItemActionResult => {
  const { item, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'action') {
    return { groups: [] };
  }

  return {
    groups: [
      {
        id: 'learn',
        buttons: [
          {
            key: 'learn',
            label: t('Learn {technique}', { technique: item.technique }),
            icon: (
              <Box component="span" sx={{ fontSize: '110%' }}>
                1
              </Box>
            ),
            tooltip: t('Learn this crafting technique'),
            onClick: () => {
              dispatch(addCraftingTechnique(item.technique));
              dispatch(removeItem({ ...item, stacks: 1 }));

              setResult(
                <Typography
                  sx={{
                    fontSize: '150%',
                  }}
                >
                  {t('Learnt {technique}', { technique: item.technique })}
                </Typography>,
              );

              playSfx('Learn');
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};

export const handleTransportSealActions = (context: ItemActionContext): ItemActionResult => {
  const { item, usageRestricted, dispatch, setResult, setClicked, playSfx } = context;

  if (item.kind !== 'transport_seal') {
    return { groups: [] };
  }

  if (item.omni) {
    return {
      groups: [
        {
          id: 'travel',
          buttons: [
            {
              key: 'view-travel',
              label: t('View Travel Options'),
              tooltip: t('Choose where to travel to from any visited location'),
              disabled: usageRestricted,
              onClick: () => {
                setResult(
                  <OmniSealDialog itemName={item.name} usageRestricted={usageRestricted} setResult={setResult} />,
                );

                playSfx('Fly');
                setClicked(false);
              },
            },
          ],
        },
      ],
    };
  } else {
    return {
      groups: [
        {
          id: 'travel',
          buttons: [
            {
              key: 'transport',
              label: t('Travel to {destination}', { destination: item.destination }),
              tooltip: t('Teleport to the marked destination'),
              disabled: usageRestricted,
              onClick: () => {
                dispatch(navigate('map'));
                dispatch(setInHouse(false));
                dispatch(changeCurrentLocation(item.destination));
                recordItemUse(item);
                dispatch(removeItem({ ...item, stacks: 1 }));

                setResult(
                  <Typography
                    sx={{
                      fontSize: '150%',
                    }}
                  >
                    {t('Arrived at {destination}', { destination: item.destination })}
                  </Typography>,
                );

                playSfx('Fly');
                setClicked(false);
              },
            },
          ],
        },
      ],
    };
  }
};

export const handleEnchantmentActions = (context: ItemActionContext): ItemActionResult => {
  const { item, setDoEnchant, setClicked, playSfx } = context;

  if (item.kind !== 'enchantment') {
    return { groups: [] };
  }

  return {
    groups: [
      {
        id: 'apply',
        buttons: [
          {
            key: 'apply-enchantment',
            label: t('Apply Enchantment'),
            tooltip: t('Apply this enchantment to an item'),
            onClick: () => {
              playSfx('Learn');
              setDoEnchant?.(true);
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};

export const handleUpgradeActions = (context: ItemActionContext): ItemActionResult => {
  const { item, setDoUpgrade, setClicked, playSfx } = context;

  if (item.kind !== 'upgrade') {
    return { groups: [] };
  }

  return {
    groups: [
      {
        id: 'apply',
        buttons: [
          {
            key: 'apply-upgrade',
            label: t('Apply Upgrade'),
            tooltip: t('Apply this upgrade to an item'),
            onClick: () => {
              playSfx('Learn');
              setDoUpgrade?.(true);
              setClicked(false);
            },
          },
        ],
      },
    ],
  };
};
