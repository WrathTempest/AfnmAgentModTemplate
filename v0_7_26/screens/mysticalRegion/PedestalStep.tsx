import { Box, Typography, Divider } from '@mui/material';
import { GameDialog } from '../../components/game/GameDialog';
import ItemComponent from '../../components/game/ItemComponent';
import { ItemPicker } from '../../components/game/ItemPicker';
import { GameButton } from '../../components/mui/GameButton';
import { qiVessel } from '../../data/items/breakthrough/qiCondensation';
import { enchantmentItems } from '../../data/items/enchantment/enchantments';
import { spiritCoreMap } from '../../data/items/material/spiritCore';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { advanceMysticalRegion, setCoreSacrificed } from '../../store/slices/mysticalRegionSlice';
import { MysticalKeyItem, RewardPool, RootState, rarities, rarityToTier } from '../../types';
import { realms } from '../../types/realm';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { getStepImg } from './getStepImg';
import Prando from 'prando';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { AppDispatch } from '../../store';
import React, { useState } from 'react';

import stepReward from '../../assets/screens/mysticalRegion/stepReward.png';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';

interface PedestalStepProps {
  mysticalKey: MysticalKeyItem;
  rng: Prando;
  rewardPools: RewardPool[];
}

export const PedestalStep: React.FC<PedestalStepProps> = ({ mysticalKey, rng, rewardPools }) => {
  const dispatch = useDispatch<AppDispatch>();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const playSfx = usePlaySfx();
  const region = useSelector((state: RootState) => state.mysticalRegion);
  const inventory = useSelector((state: RootState) => state.inventory);
  const [showEnchantmentPicker, setShowEnchantmentPicker] = useState<boolean>(false);

  if (region.coreSacrificed) {
    const chosenRewards: RewardPool[] = [];

    for (let i = 0; i < 3; i++) {
      const weightedRewards: RewardPool[] = [];
      for (const reward of rewardPools) {
        if (chosenRewards.find((e) => e.name === reward.name)) {
          continue;
        }

        const weight = rarities.length - rarities.indexOf(reward.rarity);
        for (let i = 0; i < weight; i++) {
          weightedRewards.push(reward);
        }
      }

      if (weightedRewards.length === 0) {
        break;
      }

      chosenRewards.push(weightedRewards[rng.nextInt(0, weightedRewards.length - 1)]);
    }

    const rewardMaxRarity = mysticalKey.rewardRarities[mysticalKey.rewardRarities.length - 1];
    const rewardMaxRarityIndex = rarities.indexOf(rewardMaxRarity);

    // Cap the maximum upgrade rarity by the realm of the key as well, so enchantments
    // from a higher realm cannot be upgraded using a key of a lower realm.
    const keyRealmIndex = realms.indexOf(mysticalKey.realm as (typeof realms)[number]);

    const maxRarityIndex = rewardMaxRarityIndex;
    const maxEnchantRarity = rarities[maxRarityIndex];

    const isEnchantmentAtKeyRealm = (realm: typeof mysticalKey.realm): boolean => {
      if (realm === 'any') {
        return true;
      }
      return realms.indexOf(realm) <= keyRealmIndex;
    };

    // Check if player has any enchantments that can be upgraded
    const hasUpgradableEnchantments = () => {
      // Check inventory for enchantments that aren't max rarity and aren't above the key's realm
      const inventoryEnchantments = inventory.items
        .map(getFullItem)
        .filter(
          (e) =>
            e.kind === 'enchantment' &&
            rarities.indexOf(e.rarity) < maxRarityIndex &&
            isEnchantmentAtKeyRealm(e.realm),
        );

      // Return true if any upgradable enchantments found
      return inventoryEnchantments.length > 0;
    };

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <Box
          component="img"
          src={getStepImg('pedestal')}
          sx={{
            width: '250px',
            height: '250px',
          }}
        />
        <Box
          sx={{
            position: 'fixed',
            width: '100vw',
            height: '100vh',
            top: 0,
            left: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.3)',
            zIndex: 999999,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              gap: '100px',
              justifyContent: 'center',
            }}
          >
            {mysticalKey.realm === 'qiCondensation' &&
              !breakthrough.qiCondensation?.vessel &&
              !inventory.items.find((e) => e.name === qiVessel.name) && (
                <Box
                  sx={{
                    alignSelf: 'center',
                    animation: 'sacappear 0.5s linear',

                    '@keyframes sacappear': {
                      '0%': { opacity: 0, transform: 'scale3d(0.2,0.2,1)' },
                      '75%': { opacity: 1, transform: 'scale3d(1,1,1)' },
                      '100%': {
                        pointerEvents: 'all',
                      },
                    },
                  }}
                >
                  <Box
                    role="button"
                    tabIndex={0}
                    onMouseEnter={() => {
                      playSfx('Hover');
                    }}
                    onClick={() => {
                      playSfx('TakeItem');
                      dispatch(addItem({ name: qiVessel.name, stacks: 1 }));
                      dispatch(
                        advanceMysticalRegion({
                          newCurses: [],
                          newBlessings: [],
                          newRewards: [],
                        }),
                      );
                    }}
                    sx={{
                      position: 'relative',
                      cursor: 'pointer',

                      '&:hover': {
                        transform: 'scale3d(1.1, 1.1, 1)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        '@keyframes float': {
                          '0%, 100%': {
                            transform: 'translate3d(0px, 0px, 0)',
                          },
                          '50%': {
                            transform: 'translate3d(0px, -5px, 0)',
                          },
                        },
                      }}
                      style={{
                        animation: `float ${rng.next(5, 12)}s linear infinite`,
                        animationDelay: `-${rng.next(0, 30)}s`,
                      }}
                    >
                      <ItemComponent item={qiVessel} equipped={false} size="200px" />
                    </Box>
                    <Box
                      sx={{
                        position: 'absolute',
                        width: '100%',
                        left: 0,
                        bottom: 25,
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          background: 'rgb(20,20,20)',
                          border: '5px outset goldenrod',
                          px: 2,
                          py: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            color: 'white',
                            textAlign: 'center',
                            alignSelf: 'center',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {qiVessel.name}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              )}
            {/* Add enchantment upgrade option if player has upgradable enchantments */}
            {hasUpgradableEnchantments() && (
              <Box
                sx={{
                  animation: 'sacappear 0.5s linear',
                  '@keyframes sacappear': {
                    '0%': { opacity: 0, transform: 'scale3d(0.2,0.2,1)' },
                    '75%': { opacity: 1, transform: 'scale3d(1,1,1)' },
                    '100%': {
                      pointerEvents: 'all',
                    },
                  },
                }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => {
                    playSfx('Hover');
                  }}
                  onClick={() => {
                    playSfx('Crystal');
                    setShowEnchantmentPicker(true);
                  }}
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',

                    '&:hover': {
                      transform: 'scale3d(1.1, 1.1, 1)',
                    },
                  }}
                >
                  <Box
                    style={{
                      animation: `float ${rng.next(5, 12)}s linear infinite`,
                      animationDelay: `-${rng.next(0, 30)}s`,
                    }}
                    sx={{
                      position: 'relative',

                      '@keyframes float': {
                        '0%, 100%': {
                          transform: 'translate3d(0px, 0px, 0)',
                        },
                        '50%': {
                          transform: 'translate3d(0px, -5px, 0)',
                        },
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={
                        enchantmentItems.filter((e) => e.targetKind === 'condensation_art')[0].icon
                      }
                      sx={{
                        objectFit: 'contain',
                      }}
                    />
                  </Box>
                  <Box
                    sx={{
                      position: 'absolute',
                      width: '100%',
                      left: 0,
                      bottom: 25,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        background: 'rgb(20,20,20)',
                        border: '5px outset goldenrod',
                        px: 2,
                        py: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          textAlign: 'center',
                          alignSelf: 'center',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {t('Enchantment Upgrade')}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}
            {chosenRewards.map((e) => (
              <Box
                sx={{
                  animation: 'sacappear 0.5s linear',
                  '@keyframes sacappear': {
                    '0%': { opacity: 0, transform: 'scale3d(0.2,0.2,1)' },
                    '75%': { opacity: 1, transform: 'scale3d(1,1,1)' },
                    '100%': {
                      pointerEvents: 'all',
                    },
                  },
                }}
              >
                <Box
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => {
                    playSfx('Hover');
                  }}
                  onClick={() => {
                    playSfx('TakeItem');
                    dispatch(
                      advanceMysticalRegion({
                        newCurses: [],
                        newBlessings: [],
                        newRewards: [e.name],
                      }),
                    );
                  }}
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',

                    '&:hover': {
                      transform: 'scale3d(1.1, 1.1, 1)',
                    },
                  }}
                >
                  <Box
                    style={{
                      animation: `float ${rng.next(5, 12)}s linear infinite`,
                      animationDelay: `-${rng.next(0, 30)}s`,
                    }}
                    sx={{
                      position: 'relative',

                      '@keyframes float': {
                        '0%, 100%': {
                          transform: 'translate3d(0px, 0px, 0)',
                        },
                        '50%': {
                          transform: 'translate3d(0px, -5px, 0)',
                        },
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={stepReward}
                      sx={{
                        objectFit: 'contain',
                      }}
                    />
                    <Box
                      component="img"
                      src={getFullItem(e.rewards[0].item)?.icon}
                      sx={{
                        width: '100px',
                        height: '100px',
                        position: 'absolute',
                        bottom: '50px',
                        right: 0,
                        objectFit: 'contain',
                      }}
                    />
                  </Box>
                  <Box
                    sx={{
                      position: 'absolute',
                      width: '100%',
                      left: 0,
                      bottom: 25,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        background: 'rgb(20,20,20)',
                        border: '5px outset goldenrod',
                        px: 2,
                        py: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          textAlign: 'center',
                          alignSelf: 'center',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {parseTooltipLine(t(e.displayName ?? e.name))}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Add enchantment picker dialog */}
        {showEnchantmentPicker && (
          <GameDialog
            id="mystical-region-upgrade-enchantment"
            showBackdrop
            onClose={() => setShowEnchantmentPicker(false)}
            title={t('Upgrade Enchantment')}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                flexGrow: 1,
                mt: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '200%',
                    fontWeight: 600,
                  }}
                >
                  {t('Select Enchantment to Upgrade')}
                </Typography>
              </Box>
              <Divider />
              <Typography
                sx={{
                  textAlign: 'center',
                }}
              >
                {t(
                  'Choose an enchantment to upgrade to the next rarity level (Maximum of {tier}).',
                  { tier: rarityToTier[maxEnchantRarity] },
                )}
              </Typography>
              <ItemPicker
                isValid={(e) => {
                  if (e.kind !== 'enchantment') {
                    return false;
                  }

                  if (!isEnchantmentAtKeyRealm(e.realm)) {
                    return false;
                  }

                  if (rarities.indexOf(e.rarity) >= maxRarityIndex) {
                    return false;
                  }

                  const currentRarityIndex = rarities.indexOf(e.rarity);
                  const nextRarity = rarities[currentRarityIndex + 1];
                  const nextItem = enchantmentItems.find(
                    (i) =>
                      i.enchantmentKind ===
                      e.enchantmentKind.replace('_' + e.rarity, '_' + nextRarity),
                  );

                  if (!nextItem || nextItem.name === e.name) {
                    return false;
                  }

                  return true;
                }}
                onClick={(item) => {
                  if (item.kind !== 'enchantment') {
                    return;
                  }

                  // Determine the next rarity level
                  const currentRarityIndex = rarities.indexOf(item.rarity);
                  const nextRarity = rarities[currentRarityIndex + 1];
                  const nextItem = enchantmentItems.find(
                    (e) =>
                      e.enchantmentKind ===
                      item.enchantmentKind.replace('_' + item.rarity, '_' + nextRarity),
                  );

                  if (!nextItem) {
                    console.error('No next item found for', item);
                    return; // No next item found
                  }

                  // Handle inventory items
                  dispatch(removeItem({ name: item.name, stacks: 1 }));
                  dispatch(
                    addItem({
                      name: nextItem.name,
                      stacks: 1,
                    }),
                  );

                  playSfx('TakeItem');

                  // Close picker and advance region
                  setShowEnchantmentPicker(false);
                  dispatch(
                    advanceMysticalRegion({
                      newCurses: [],
                      newBlessings: [],
                      newRewards: [],
                    }),
                  );
                }}
                noValidMessage={t('No valid items to upgrade')}
              />
            </Box>
          </GameDialog>
        )}
      </Box>
    );
  } else {
    const core = spiritCoreMap[mysticalKey.realm];
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '50px',
        }}
      >
        <GameButton
          disabled={!inventory.items.find((e) => e.name === core.name)}
          onClick={() => {
            for (let i = 0; i < 10; i++) {
              setTimeout(() => {
                playSfx('PerfectCraft');
              }, i * 20);
            }

            dispatch(removeItem({ name: core.name, stacks: 1 }));
            dispatch(setCoreSacrificed());
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Sacrifice Spirit Core')}
            </Typography>
            <Typography sx={{ opacity: 0.7, fontSize: '95%' }}>
              {t('Requires {coreName}', { coreName: core.name })}
            </Typography>
          </Box>
        </GameButton>
        <Box
          component="img"
          src={getStepImg('pedestal')}
          sx={{
            width: '250px',
            height: '250px',
            alignSelf: 'center',
          }}
        />
        <GameButton
          onClick={() => {
            playSfx('Cancel');
            dispatch(
              advanceMysticalRegion({
                newCurses: [],
                newBlessings: [],
                newRewards: [],
              }),
            );
          }}
        >
          {t('Skip')}
        </GameButton>
      </Box>
    );
  }
};
