import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { GameTooltip } from '../../../tooltip/GameTooltip';
import { ItemTooltip } from '../../../tooltip/ItemTooltip';
import ItemComponent from '../../ItemComponent';
import { enhancementDust } from '../../../../data/items/technique/dust';
import { techniqueMap } from '../../../../data/techniques/techniques';
import {
  addItem,
  removeItem,
  addItemBatch,
  removeItemBatch,
} from '../../../../store/slices/inventorySlice';
import { addTechnique } from '../../../../store/slices/playerSlice';
import { TechniqueShardItem } from '../../../../types/item';
import { InventoryItemState } from '../../../../types/reduxState';
import { getFullItem } from '../../../../util/getFullItem';
import { itemMap } from '../../../../data/items/items';
import type { ItemActionContext, ItemActionResult } from '../itemAction';
import { t } from '../../../../util/translation';

import { addMetric } from '../../../../util/playerMetrics';

export const handleTechniqueItemActions = (context: ItemActionContext): ItemActionResult => {
  const {
    item,
    player,
    inventory,
    dispatch,
    setResult,
    setClicked,
    playSfx,
  } = context;

  if (item.kind !== 'technique') {
    return { groups: [] };
  }

  if (item.subKind === 'technique') {
    const technique = techniqueMap[item.technique];
    const known = player.knownTechniques.find((e) => e.name === technique.name);

    if (known) {
      return {
        groups: [
          {
            id: 'convert-to-dust',
            buttons: [
              {
                key: 'convert-to-dust',
                label: t('Convert {stacks} to {dust} Dust', {
                  stacks: item.stacks,
                  dust: item.stacks * 2,
                }),
                onClick: () => {
                  const newDust = {
                    ...enhancementDust,
                    stacks: item.stacks * 2,
                  };

                  dispatch(
                    addItem({
                      name: enhancementDust.name,
                      stacks: newDust.stacks,
                    }),
                  );
                  dispatch(removeItem({ ...item, stacks: item.stacks }));

                  setResult(
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column"
                      }}>
                      <Typography
                        sx={{
                          fontSize: "120%",
                          mb: 1
                        }}>
                        {t('Created {name}', { name: enhancementDust.name })}
                      </Typography>
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={newDust}
                            equipped={undefined}
                            entity={undefined}
                            craftingEntity={undefined}
                            player={player}
                          />
                        )}
                      >
                        <Box sx={{
                          alignSelf: "center"
                        }}>
                          <ItemComponent item={newDust} equipped={false} />
                        </Box>
                      </GameTooltip>
                    </Box>,
                  );

                  playSfx('Crystal');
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
            id: 'learn',
            buttons: [
              {
                key: 'learn',
                label: t('Learn {name}', { name: technique.name }),
                onClick: () => {
                  dispatch(addTechnique({ name: technique.name }));
                  dispatch(removeItem({ ...item, stacks: 1 }));

                  setResult(
                    <Typography sx={{
                      fontSize: "150%"
                    }}>
                      {t('Learnt {name}', { name: technique.name })}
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
    }
  } else if (item.subKind === 'crystal') {
    return {
      groups: [
        {
          id: 'use-crystals',
          buttons: [
            {
              key: 'use-crystals',
              label: t('Use'),
              onClick: () => {
                context.openCrystals?.();
                setClicked(false);
              },
            },
          ],
        },
      ],
    };
  } else if (item.subKind === 'shard') {
    const targetCrystals = Math.floor(item.stacks / 10);
    const toCombine = targetCrystals * 10;
    const allCombinable = (inventory.items as InventoryItemState[])
      .filter((e) => e.stacks >= 10 && e.name?.includes('Shard'))
      .map(getFullItem)
      .filter((e) => e.kind === 'technique' && e.subKind === 'shard') as TechniqueShardItem[];

    const combineOneButton = {
      key: 'combine-1',
      label:
        targetCrystals === 0
          ? t('Requires 10 (Held {n})', { n: item.stacks })
          : t('Combine {shards} → {count}', {
              count: targetCrystals,
              shards: toCombine,
            }),
      disabled: toCombine < 1,
      tooltip: t('Combine 10 shards into 1 crystal of this type'),
      onClick: () => {
        const crystal = itemMap[item.crystal];

        if (crystal) {
          const newCrystal = { ...crystal, stacks: targetCrystals };

          dispatch(addItem({ name: crystal.name, stacks: targetCrystals }));
          dispatch(removeItem({ ...item, stacks: toCombine }));
          addMetric('techniqueCrystalsAssembled/' + crystal.name, targetCrystals);
          setResult(
            <Box
              sx={{
                display: "flex",
                flexDirection: "column"
              }}>
              <Typography
                sx={{
                  fontSize: "120%",
                  mb: 1
                }}>
                {t('Created {name}', { name: crystal.name })}
              </Typography>
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={newCrystal}
                    equipped={undefined}
                    entity={undefined}
                    craftingEntity={undefined}
                    player={player}
                  />
                )}
              >
                <Box sx={{
                  alignSelf: "center"
                }}>
                  <ItemComponent item={newCrystal} equipped={false} />
                </Box>
              </GameTooltip>
            </Box>,
          );
        }

        playSfx('Crystal');
        setClicked(false);
      },
    };

    const combineAllButton = {
      key: 'combine-all',
      label: t('Combine All in Ring'),
      icon: (
        <Box component="span" sx={{ fontSize: '110%' }}>
          Σ
        </Box>
      ),
      tooltip: t('Combine every shard stack in your ring into crystals'),
      disabled: allCombinable.length === 0,
      onClick: () => {
        const combineable = allCombinable;

        const createdItems: ReactNode[] = [];
        const itemsToAdd: InventoryItemState[] = [];
        const itemsToRemove: InventoryItemState[] = [];

        for (const shard of combineable) {
          const targetCrystals = Math.floor(shard.stacks / 10);
          const toCombine = targetCrystals * 10;

          const crystal = itemMap[shard.crystal];

          if (crystal) {
            const newCrystal = { ...crystal, stacks: targetCrystals };

            itemsToAdd.push({ name: crystal.name, stacks: targetCrystals });
            itemsToRemove.push({ ...shard, stacks: toCombine });
            createdItems.push(
              <GameTooltip
                key={shard.name}
                provider={() => (
                  <ItemTooltip
                    item={newCrystal}
                    equipped={undefined}
                    entity={undefined}
                    craftingEntity={undefined}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent item={newCrystal} equipped={false} />
                </Box>
              </GameTooltip>,
            );
          }
        }

        // Dispatch batch operations for better state management
        if (itemsToAdd.length > 0) {
          dispatch(addItemBatch(itemsToAdd));
        }
        if (itemsToRemove.length > 0) {
          dispatch(removeItemBatch(itemsToRemove));
          for (const crystal of itemsToAdd) addMetric('techniqueCrystalsAssembled/' + crystal.name, crystal.stacks ?? 1);
        }

        if (createdItems.length === 0) {
          createdItems.push(
            <Typography>
              <i>{t('None')}</i>
            </Typography>,
          );
        }

        setResult(
          <Box
            sx={{
              display: "flex",
              flexDirection: "column"
            }}>
            <Typography
              sx={{
                fontSize: "120%",
                mb: 1
              }}>
              {t('Created crystals')}
            </Typography>
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "10px"
              }}>
              {createdItems}
            </Box>
          </Box>,
        );
        playSfx('Crystal');
        setClicked(false);
      },
    };

    return {
      groups: [
        {
          id: 'combine',
          title: t('Combine {name}', { name: item.displayName ?? item.name }),
          buttons: [combineOneButton, combineAllButton],
        },
      ],
    };
  }

  return { groups: [] };
};
