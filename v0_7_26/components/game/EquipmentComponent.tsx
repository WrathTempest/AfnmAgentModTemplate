import { getEquippedFlames, flameEquipment } from '../../util/equippedFlames';
import { fitFlames, playerFlameSlots } from '../../util/getFlameSlots';
import { getCorruptionName } from '../../util/itemCorruption';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { equipmentFlow } from '../../mcp/equipmentFlow';
import { determineCurrentScreen } from '../../util/determineCurrentScreen';
import { AttunementGemDialog } from './inventory/dialogs/AttunementGemDialog';
import { hasApplicableAttunementGem, isSocketEquipmentKind } from '../../util/attunementGems';
import { fitArtefactSlots, getArtefactSlots } from '../../util/getArtefactSlots';
import {
  AddOutlined,
  AutorenewOutlined,
  ContentCopy,
  DeleteOutlined,
  Done,
  EditOutlined,
  KeyboardArrowDown,
  KeyboardArrowUp,
} from '@mui/icons-material';
import { Box, Dialog, Divider, IconButton, Popover, TextField, Typography } from '@mui/material';
import React, { ReactNode, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import ItemComponent from './ItemComponent';
import uuid from 'v4-uuid';

import artefactSlotIcon from '../../assets/item/slots/artefactSlot.png';
import cauldronSlotIcon from '../../assets/item/slots/cauldronSlot.png';
import clothingSlotIcon from '../../assets/item/slots/clothingSlot.png';
import flameSlotIcon from '../../assets/item/slots/flameSlot.png';
import mountSlotIcon from '../../assets/item/slots/mountSlot.png';
import talismanSlotIcon from '../../assets/item/slots/talismanSlot.png';
import artSlotIcon from '../../assets/item/slots/artSlot.png';
import { clothingEmptySlot, clothingItem } from '../../data/tutorial/tutorialIds';
import { EnchantmentDesc, Item, ItemDesc, ItemKind } from '../../types/item';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { getPlayerEntityCacheRevision } from '../../util/playerEntityCacheRevision';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { GameTooltip } from '../tooltip/GameTooltip';
import TutorialWrapper from '../tutorial/TutorialWrapper';
import {
  equipArtefact,
  equipCauldron,
  equipClothing,
  equipFlame,
  equipMount,
  equipTalisman,
} from '../../util/equipUtils';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ItemTooltip } from '../tooltip/ItemTooltip';

import { realmToName, realmToTier, realms } from '../../types/realm';
import { usePlaySfx } from '../audio/usePlaySfx';
import { getFullItem } from '../../util/getFullItem';
import { outerDiscipleUniformMap } from '../../data/items/clothing/outerDiscipleUniform';
import {
  addNewEquipmentLoadout,
  deleteEquipmentLoadout,
  reorderEquipmentLoadout,
  updateCurrentEquipmentLoadout,
  updatePlayer,
} from '../../store/slices/playerSlice';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { rarities, StoredEquipmentLoadout } from '../../types';
import { generateEquipmentLoadoutName } from '../../util/generateLoadoutName';
import { PopoverButton } from '../mui/PopoverButton';
import { GameButton } from '../mui/GameButton';
import { GameDialog } from './GameDialog';
import { EnchantItemDialog } from './inventory/dialogs/EnchantItemDialog';
import { enchantmentMap } from '../../data/enchantment/enchantments';
import {
  addItemBatch,
  removeItemBatch,
  toggleFavoriteItem,
} from '../../store/slices/inventorySlice';
import { findMatchingItem, itemsMatch, getItemKey } from '../../util/itemMatching';
import { t } from '../../util/translation';
import { evalExp } from '../../util/evalExpNoFloor';
import { useGameFlags } from '../hooks/useGameFlags';
import { startEvent } from '../../store/slices/event/eventSlice';
import type { PlayerEntity } from '../../types/entity';
import type { BreakthroughState } from '../../types/breakthrough';

export interface EquipmentEditor {
  player: PlayerEntity;
  breakthrough: BreakthroughState;
  items: ItemDesc[];
  onChange: (kind: ItemKind, index: number, item: Item | undefined) => void;
}

interface EquipmentSlotProps {
  editor?: EquipmentEditor;
  index?: number;
  item: ItemDesc | undefined;
  equipped: (ItemDesc | undefined)[];
  otherSlots?: (ItemDesc | undefined)[];
  kind: ItemKind;
  fallbackIcon: string;
  onChange?: (newItem: Item | undefined) => void;
  onEnchant?: (newEnchantment: EnchantmentDesc) => void;
}

const EquipmentSlot: React.FC<EquipmentSlotProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();

  const { flags } = useGameFlags();

  const storedInventoryItems = useSelector((state: RootState) => state.inventory.items);
  const inventoryItems = props.editor?.items ?? storedInventoryItems;
  const inventory = useSelector((state: RootState) => state.inventory);
  const storedPlayer = useSelector((state: RootState) => state.player.player);
  const storedBreakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = props.editor?.player ?? storedPlayer;
  const breakthrough = props.editor?.breakthrough ?? storedBreakthrough;
  const onChange = props.editor
    ? props.kind === 'condensation_art'
      ? undefined
      : (item: Item | undefined) => {
          props.editor?.onChange(props.kind, props.index ?? 0, item);
        }
    : props.onChange;
  const onEnchant = props.editor ? undefined : props.onEnchant;
  const entityRevision = getPlayerEntityCacheRevision();
  const playerState = useMemo(
    () => props.editor ? createPlayerCombatEntity(player, breakthrough) : getPlayerCombatEntity(),
    [player, breakthrough, props.editor, getPlayerCombatEntity, entityRevision],
  );
  const location = useSelector((state: RootState) => state.location.current);
  const dispatch = useDispatch<AppDispatch>();

  const usageRestricted = useSelector((state: RootState) =>
    Boolean(
      state.gameEvent.gameEvent ||
      state.auction.auction ||
      state.mysticalRegion.key ||
      state.expedition.name ||
      state.tournament.currentRound !== undefined,
    ),
  );

  const item = useMemo(() => (props.item ? getFullItem(props.item) : undefined), [props.item]);
  const itemKey = item ? getItemKey(item) : undefined;
  const isFavorited = itemKey ? (inventory.favoritedItems ?? []).includes(itemKey) : false;

  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [showGem, setShowGem] = useState(false);
  const [showEnchant, setShowEnchant] = useState<boolean>(false);
  const ref = useRef(null);

  const canEnchantItem = Boolean(onEnchant && item);
  const canEnchant = useMemo(() => {
    if (!canEnchantItem) return false;
    return inventoryItems.some((entry) => {
      const full = getFullItem(entry);
      return full.kind === 'enchantment' && full.targetKind === props.kind;
    });
  }, [inventoryItems, props.kind, canEnchantItem]);

  const canAttune = useMemo(
    () => Boolean(item && hasApplicableAttunementGem(item, storedInventoryItems)),
    [storedInventoryItems, item],
  );

  // Only compute picker items when the picker is open (lazy loading)
  const pickerItems = useMemo(() => {
    if (!showPicker) {
      return [];
    }
    return inventoryItems
      .map((e) => getFullItem(e))
      .filter((e) => {
        if (e.kind !== props.kind) {
          return false;
        }

        if (props.equipped.find((i) => itemsMatch(i, e))) {
          return false;
        }

        const nameRoot = e.name.split('(')[0];
        const withoutTier = nameRoot.substring(0, nameRoot.length - 3);

        return !props.otherSlots?.find((i) => i?.name.startsWith(withoutTier));
      });
  }, [showPicker, inventoryItems, props.kind, props.equipped, props.otherSlots]);

  // Items of the right kind that are blocked by the uniqueness rule (same base type in another slot)
  const blockedByUniqueRule = useMemo(() => {
    if (!showPicker || !props.otherSlots || props.otherSlots.length === 0) {
      return [];
    }
    return inventoryItems
      .map((e) => getFullItem(e))
      .filter((e) => {
        if (e.kind !== props.kind) {
          return false;
        }
        if (props.equipped.find((i) => itemsMatch(i, e))) {
          return false;
        }
        const nameRoot = e.name.split('(')[0];
        const withoutTier = nameRoot.substring(0, nameRoot.length - 3);
        return Boolean(props.otherSlots?.find((i) => i?.name.startsWith(withoutTier)));
      });
  }, [showPicker, inventoryItems, props.kind, props.equipped, props.otherSlots]);

  const createEmptySlot = (onClick: () => void) => {
    return (
      <GameTooltip
        key="empty"
        provider={() => (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>
              {t('Empty {kind} slot', {
                kind: props.kind.charAt(0).toUpperCase() + props.kind.substring(1),
              })}
            </Typography>
          </GameTooltipBox>
        )}
      >
        <TutorialWrapper elementId={clothingEmptySlot} enabled={Boolean(props.kind === 'clothing')}>
          <Box
            role="button"
            aria-label={t('Empty {kind} slot', {
              kind: props.kind.charAt(0).toUpperCase() + props.kind.substring(1),
            })}
            onClick={() => {
              onClick();
              if (!props.editor) dispatch(advanceTutorial(clothingEmptySlot));
            }}
            onMouseEnter={() => {
              playSfx('Hover');
            }}
            style={{
              border: '5px outset ' + getItemBorderCol(props.kind),
            }}
            sx={{
              width: props.editor ? "44px" : "75px",
              height: props.editor ? "44px" : "75px",
              position: "relative",
              mt: 1,
              mx: 0.5,
              cursor: 'pointer',
              background: 'rgb(50,50,50)',

              '&:hover': {
                background: 'rgb(70,70,70)',
              }
            }}>
            <Box
              component="img"
              src={props.fallbackIcon}
              sx={{
                position: "absolute",
                width: "100%",
                height: "100%",
                top: 0,
                left: 0,
                opacity: 0.3,
                pointerEvents: 'none'
              }} />
          </Box>
        </TutorialWrapper>
      </GameTooltip>
    );
  };

  const createSlot = () => {
    if (!item) {
      return createEmptySlot(() => {
        setShowPicker(true);
        playSfx('OpenEquip');
      });
    } else {
      return (
        <GameTooltip
          key={item.name}
          provider={() => (
            <ItemTooltip
              item={item}
              equipped={undefined}
              entity={playerState}
              craftingEntity={props.editor ? createPlayerCraftingEntity(player, breakthrough) : getPlayerCraftingEntity()}
              player={player}
            />
          )}
        >
          <TutorialWrapper
            elementId={clothingEmptySlot}
            enabled={Boolean(props.kind === 'clothing')}
          >
            <Box
              sx={{
                mx: 0.5,
                mt: 1
              }}>
              <ItemComponent
                item={item}
                size={props.editor ? "44px" : undefined}
                equipped={false}
                onClick={
                  onChange || onEnchant
                    ? () => {
                        setShowPicker(true);
                        playSfx('OpenEquip');
                        if (!props.editor) dispatch(advanceTutorial(clothingEmptySlot));
                      }
                    : undefined
                }
              />
            </Box>
          </TutorialWrapper>
        </GameTooltip>
      );
    }
  };

  const getEquipPicker = () => {
    if (!showPicker) {
      return null;
    }

    const output: ReactNode[] = [];

    if (item) {
      output.push(
        <Box
          key="current-item"
          sx={{
            display: "flex",
            mt: 1,
            alignItems: "center"
          }}>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          <Typography sx={{
            fontSize: "120%"
          }}>{t('Current')}</Typography>
          <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        </Box>,
      );

      output.push(
        <Box
          key="current-item-row"
          sx={{
            display: "flex",
            alignItems: "center",
            mr: 1,
            mb: 1
          }}>
          <GameTooltip
            key={item.name}
            provider={() => (
              <ItemTooltip
                item={item}
                equipped={undefined}
                entity={playerState}
                craftingEntity={props.editor ? createPlayerCraftingEntity(player, breakthrough) : getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              sx={{
                mt: 1,
                ml: 1
              }}>
              <ItemComponent item={item} equipped={true} />
            </Box>
          </GameTooltip>
          {onChange && !props.editor && (
            <Box sx={{
              ml: 1
            }}>
              <GameButton
                onClick={() => {
                  if (itemKey) {
                    dispatch(toggleFavoriteItem(itemKey));
                  }
                  playSfx('SelectItem');
                }}
              >
                {isFavorited ? t('Unfavourite') : t('Favourite')}
              </GameButton>
            </Box>
          )}
          {!props.editor && canAttune && (
            <GameButton onClick={() => { setShowPicker(false); setShowGem(true); }}>
              {t('Apply attunement gem')}
            </GameButton>
          )}
          {canEnchant && (
            <Box sx={{
              ml: 1
            }}>
              <GameButton
                onClick={() => {
                  setShowPicker(false);
                  setShowEnchant(true);
                  playSfx('OpenEquip');
                }}
              >
                {t('Enchant')}
              </GameButton>
            </Box>
          )}
          {!props.editor && item.actions
            ?.filter((e) => !e.condition || evalExp(e.condition, flags))
            .map((e) => (
              <Box sx={{
                ml: 1
              }}>
                <GameButton
                  disabled={usageRestricted}
                  onClick={() => {
                    dispatch(
                      startEvent({
                        player: player,
                        gameEvent: { location: location, steps: e.event },
                      }),
                    );

                    setShowPicker(false);
                    playSfx('OpenEquip');
                  }}
                >
                  {t(e.name)}
                </GameButton>
              </Box>
            ))}
        </Box>,
      );
    }

    if (onChange) {
      for (let i = realms.length - 1; i >= 0; i--) {
        const realm = realms[i];

        const realmItems = pickerItems
          .filter((e) => e.realm === realm)
          .sort(
            (a, b) =>
              rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
              a.name.localeCompare(b.name),
          );

        if (realmItems.length === 0) {
          continue;
        }

        output.push(
          <Box
            key={realm}
            sx={{
              display: "flex",
              mt: 1
            }}>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
            <Typography sx={{
              fontSize: "120%"
            }}>
              {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
            </Typography>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          </Box>,
        );

        output.push(
          <Box
            key={realm + 'items'}
            sx={{
              display: "flex",
              flexWrap: "wrap",
              mr: 1,
              mb: 1
            }}>
            {realmItems.map((e) => (
              <GameTooltip
                key={getItemKey(e)}
                provider={() => (
                  <ItemTooltip
                    item={e}
                    equipped={item}
                    entity={playerState}
                    craftingEntity={props.editor ? createPlayerCraftingEntity(player, breakthrough) : getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <TutorialWrapper
                  elementId={clothingItem}
                  enabled={e.name === outerDiscipleUniformMap.bodyForging.name}
                >
                  <Box
                    sx={{
                      mt: 1,
                      ml: 1
                    }}>
                    <ItemComponent
                      item={e}
                      equipped={false}
                      onClick={() => {
                        setShowPicker(false);
                        onChange?.(e);
                        if (!props.editor) dispatch(advanceTutorial(clothingItem));
                      }}
                    />
                  </Box>
                </TutorialWrapper>
              </GameTooltip>
            ))}
          </Box>,
        );
      }

      if (item && onChange) {
        output.push(
          <Box
            key="unequip"
            sx={{
              display: "flex",
              mt: 1
            }}>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
            <Typography sx={{
              fontSize: "120%"
            }}>{t('Unequip')}</Typography>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          </Box>,
        );

        output.push(
          <Box
            sx={{
              mr: 1,
              mb: 1
            }}>
            {createEmptySlot(() => {
              setShowPicker(false);
              onChange?.(undefined);
            })}
          </Box>,
        );
      }

      if (blockedByUniqueRule.length > 0) {
        output.push(
          <Box
            key="blocked-divider"
            sx={{
              display: "flex",
              mt: 1
            }}>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography>
                    {t(
                      'Each slot must hold a different type of {kind}. Quality tier does not count as a different type.',
                      {
                        kind: props.kind,
                      },
                    )}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Typography
                sx={{
                  fontSize: "120%",
                  opacity: 0.6,
                  cursor: 'default'
                }}>
                {t('Already equipped type')}
              </Typography>
            </GameTooltip>
            <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
          </Box>,
        );
        output.push(
          <Box
            key="blocked-items"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              mr: 1,
              mb: 1
            }}>
            {blockedByUniqueRule.map((e) => (
              <GameTooltip
                key={getItemKey(e)}
                provider={() => (
                  <GameTooltipBox>
                    <Typography>
                      {t('A {kind} of the same type is already equipped in another slot.', {
                        kind: props.kind,
                      })}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <Box
                  sx={{
                    mt: 1,
                    ml: 1,
                    opacity: 0.4
                  }}>
                  <ItemComponent item={e} equipped={false} disabled />
                </Box>
              </GameTooltip>
            ))}
          </Box>,
        );
      }
    }

    if (output.length === 0) {
      output.push(
        <Typography
          sx={{
            fontSize: "120%",
            m: 2
          }}>
          <i>{t('Nothing to equip')}</i>
        </Typography>,
      );
    }

    return (
      <Popover
        anchorEl={ref.current}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        open={true}
        onClose={() => setShowPicker(false)}
        sx={{ userSelect: 'none' }}
      >
        {output}
      </Popover>
    );
  };

  return (
    <>
      <Box ref={ref}>{createSlot()}</Box>
      {showPicker && getEquipPicker()}
      {showGem && item && isSocketEquipmentKind(props.kind) && (
        <AttunementGemDialog equipment={item} slot={{ kind: props.kind, index: props.index }} onClose={() => setShowGem(false)} />
      )}
      {showEnchant && item && onEnchant && (
        <EnchantItemDialog
          item={item}
          isOpen={showEnchant}
          onClose={() => setShowEnchant(false)}
          onApply={(newEnchantment) => {
            onEnchant?.(newEnchantment);
          }}
        />
      )}
    </>
  );
};

export const EquipmentComponent: React.FC<{
  editor?: EquipmentEditor;
  loadoutHeaderMaxWidth?: string;
}> = ({ editor, loadoutHeaderMaxWidth }) => {
  const activityActive = useSelector((state: RootState) => determineCurrentScreen(state) !== state.screen.screen);
  const playSfx = usePlaySfx();

  const storedPlayer = useSelector((state: RootState) => state.player.player);
  const storedBreakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = editor?.player ?? storedPlayer;
  const flames = getEquippedFlames(player);

  const breakthrough = editor?.breakthrough ?? storedBreakthrough;
  const characters = useSelector((state: RootState) => state.characters);
  const flameSlots = useMemo(
    () => editor ? 0 : playerFlameSlots(player, breakthrough, characters),
    [editor, player, breakthrough, characters],
  );
  const inventory = useSelector((state: RootState) => state.inventory);
  const dispatch = useDispatch();

  const [editName, setEditName] = useState<boolean>(false);
  const [currentName, setCurrentName] = useState<string>('');
  const [deletePrompt, setDeletePrompt] = useState<StoredEquipmentLoadout | undefined>(undefined);
  const totalEquipmentLoadouts = player.storedEquipmentLoadouts?.length ?? 0;

  const getEquipmentLoadoutName = () => {
    if (!player.currentEquipmentLoadout || player.currentEquipmentLoadout.autoName) {
      return generateEquipmentLoadoutName({
        clothing: player.clothing,
        talismans: player.talismans,
        artefacts: player.artefacts,
        mount: player.mount,
        cauldron: player.cauldron,
        ...flameEquipment(getEquippedFlames(player)),
      });
    }
    return player.currentEquipmentLoadout.name;
  };

  const updateName = () => {
    setEditName(false);

    if (currentName !== player.currentEquipmentLoadout?.name) {
      playSfx('Select');

      if (currentName) {
        const newLoadout = {
          ...(player.currentEquipmentLoadout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            equipment: {
              clothing: player.clothing,
              talismans: player.talismans,
              artefacts: player.artefacts,
              mount: player.mount,
              cauldron: player.cauldron,
              ...flameEquipment(getEquippedFlames(player)),
            },
          }),
        };
        newLoadout.name = currentName;
        newLoadout.autoName = false;
        dispatch(updateCurrentEquipmentLoadout(newLoadout));
      } else {
        const newLoadout = {
          ...(player.currentEquipmentLoadout ?? {
            name: '',
            id: uuid(),
            autoName: true,
            equipment: {
              clothing: player.clothing,
              talismans: player.talismans,
              artefacts: player.artefacts,
              mount: player.mount,
              cauldron: player.cauldron,
              ...flameEquipment(getEquippedFlames(player)),
            },
          }),
        };
        newLoadout.autoName = true;
        dispatch(updateCurrentEquipmentLoadout(newLoadout));
      }
    }
  };

  const handleChangeLoadout = (loadoutId: string, proposed?: StoredEquipmentLoadout) => {
    const loadoutTemplate = proposed ?? player.storedEquipmentLoadouts?.find((e) => e.id === loadoutId);
    if (!loadoutTemplate || !loadoutTemplate.equipment) return;

    // Collect items to add back to inventory (currently equipped)
    const itemsToAdd: {
      name: string;
      stacks: number;
      enchantment?: EnchantmentDesc;
      harmonyAugment?: ItemDesc['harmonyAugment'];
      attunements?: ItemDesc['attunements'];
      corruption?: ItemDesc['corruption'];
      hiddenPotential?: number;
    }[] = [];
    if (player.clothing) {
      itemsToAdd.push({
        name: player.clothing.name,
        stacks: 1,
        enchantment: player.clothing.enchantment,
        harmonyAugment: player.clothing.harmonyAugment,
        attunements: player.clothing.attunements,
        corruption: getCorruptionName(player.clothing.corruption),
        hiddenPotential: player.clothing.hiddenPotential,
      });
    }
    player.talismans.forEach((t) => {
      if (t) {
        itemsToAdd.push({
          name: t.name,
          stacks: 1,
          enchantment: t.enchantment,
          harmonyAugment: t.harmonyAugment,
          attunements: t.attunements,
          corruption: getCorruptionName(t.corruption),
          hiddenPotential: t.hiddenPotential,
        });
      }
    });
    player.artefacts.forEach((a) => {
      if (a) {
        itemsToAdd.push({
          name: a.name,
          stacks: 1,
          enchantment: a.enchantment,
          harmonyAugment: a.harmonyAugment,
          attunements: a.attunements,
          corruption: getCorruptionName(a.corruption),
          hiddenPotential: a.hiddenPotential,
        });
      }
    });
    if (player.mount) {
      itemsToAdd.push({
        name: player.mount.name,
        stacks: 1,
        enchantment: player.mount.enchantment,
        harmonyAugment: player.mount.harmonyAugment,
        attunements: player.mount.attunements,
        corruption: getCorruptionName(player.mount.corruption),
        hiddenPotential: player.mount.hiddenPotential,
      });
    }
    if (player.cauldron) {
      itemsToAdd.push({
        name: player.cauldron.name,
        stacks: 1,
        enchantment: player.cauldron.enchantment,
        harmonyAugment: player.cauldron.harmonyAugment,
        attunements: player.cauldron.attunements,
        corruption: getCorruptionName(player.cauldron.corruption),
        hiddenPotential: player.cauldron.hiddenPotential,
      });
    }
    for (const flame of flames) {
      if (!flame) continue;
      itemsToAdd.push({
        name: flame.name,
        stacks: 1,
        enchantment: flame.enchantment,
        harmonyAugment: flame.harmonyAugment,
        attunements: flame.attunements,
        corruption: getCorruptionName(flame.corruption),
        hiddenPotential: flame.hiddenPotential,
      });
    }

    // Step 2: Update current loadout with what's currently equipped
    if (player.currentEquipmentLoadout) {
      const updatedCurrent = {
        ...player.currentEquipmentLoadout,
        equipment: {
          clothing: player.clothing,
          talismans: [...player.talismans],
          artefacts: [...player.artefacts],
          mount: player.mount,
          cauldron: player.cauldron,
          ...flameEquipment(getEquippedFlames(player)),
        },
      };
      dispatch(updateCurrentEquipmentLoadout(updatedCurrent));
    }

    // Step 3: Add currently equipped items back to inventory
    if (itemsToAdd.length > 0) {
      dispatch(addItemBatch(itemsToAdd));
    }

    // Step 4: Create a simulated inventory that includes the items we just added
    const simulatedInventory = inventory.items.map((e) => ({ ...e })); // Clone to avoid mutating state
    itemsToAdd.forEach((itemToAdd) => {
      const existing = simulatedInventory.find((e) => itemsMatch(e, itemToAdd));
      if (existing) {
        existing.stacks += itemToAdd.stacks;
      } else {
        simulatedInventory.push({ ...itemToAdd });
      }
    });

    // Step 5: Find best matching items from simulated inventory for each desired slot
    const itemsToRemove: {
      name: string;
      stacks: number;
      enchantment?: EnchantmentDesc;
      harmonyAugment?: ItemDesc['harmonyAugment'];
      attunements?: ItemDesc['attunements'];
      corruption?: ItemDesc['corruption'];
      hiddenPotential?: number;
    }[] = [];

    const actualEquipment: {
      clothing?: ItemDesc;
      talismans: (ItemDesc | undefined)[];
      artefacts: (ItemDesc | undefined)[];
      mount?: ItemDesc;
      cauldron?: ItemDesc;
      flame?: ItemDesc;
      extraFlames?: ItemDesc[];
    } = {
      talismans: [],
      artefacts: [],
    };

    // Find clothing
    if (loadoutTemplate.equipment.clothing) {
      const found = findMatchingItem(loadoutTemplate.equipment.clothing, simulatedInventory);
      if (found) {
        actualEquipment.clothing = {
          name: found.name,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        };
        itemsToRemove.push({
          name: found.name,
          stacks: 1,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        });
        // Remove from simulated inventory
        found.stacks -= 1;
      }
    }

    // Find talismans
    (loadoutTemplate.equipment.talismans ?? []).forEach((desiredTalisman) => {
      if (desiredTalisman) {
        const found = findMatchingItem(desiredTalisman, simulatedInventory);
        if (found) {
          actualEquipment.talismans.push({
            name: found.name,
            enchantment: found.enchantment,
            harmonyAugment: found.harmonyAugment,
            attunements: found.attunements,
            corruption: getCorruptionName(found.corruption),
            hiddenPotential: found.hiddenPotential,
          });
          itemsToRemove.push({
            name: found.name,
            stacks: 1,
            enchantment: found.enchantment,
            harmonyAugment: found.harmonyAugment,
            attunements: found.attunements,
            corruption: getCorruptionName(found.corruption),
            hiddenPotential: found.hiddenPotential,
          });
          // Remove from simulated inventory
          found.stacks -= 1;
        } else {
          actualEquipment.talismans.push(undefined);
        }
      } else {
        actualEquipment.talismans.push(undefined);
      }
    });

    // Find artefacts
    (loadoutTemplate.equipment.artefacts ?? []).forEach((desiredArtefact) => {
      if (desiredArtefact) {
        const found = findMatchingItem(desiredArtefact, simulatedInventory);
        if (found) {
          actualEquipment.artefacts.push({
            name: found.name,
            enchantment: found.enchantment,
            harmonyAugment: found.harmonyAugment,
            attunements: found.attunements,
            corruption: getCorruptionName(found.corruption),
            hiddenPotential: found.hiddenPotential,
          });
          itemsToRemove.push({
            name: found.name,
            stacks: 1,
            enchantment: found.enchantment,
            harmonyAugment: found.harmonyAugment,
            attunements: found.attunements,
            corruption: getCorruptionName(found.corruption),
            hiddenPotential: found.hiddenPotential,
          });
          // Remove from simulated inventory
          found.stacks -= 1;
        } else {
          actualEquipment.artefacts.push(undefined);
        }
      } else {
        actualEquipment.artefacts.push(undefined);
      }
    });

    // Find mount
    if (loadoutTemplate.equipment.mount) {
      const found = findMatchingItem(loadoutTemplate.equipment.mount, simulatedInventory);
      if (found) {
        actualEquipment.mount = {
          name: found.name,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        };
        itemsToRemove.push({
          name: found.name,
          stacks: 1,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        });
        // Remove from simulated inventory
        found.stacks -= 1;
      }
    }

    // Find cauldron
    if (loadoutTemplate.equipment.cauldron) {
      const found = findMatchingItem(loadoutTemplate.equipment.cauldron, simulatedInventory);
      if (found) {
        actualEquipment.cauldron = {
          name: found.name,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        };
        itemsToRemove.push({
          name: found.name,
          stacks: 1,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        });
        // Remove from simulated inventory
        found.stacks -= 1;
      }
    }

    const foundFlames: ItemDesc[] = [];
    for (const requested of getEquippedFlames(loadoutTemplate.equipment)) {
      const found = findMatchingItem(requested, simulatedInventory);
      if (found) {
        foundFlames.push({
          name: found.name,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        });
        itemsToRemove.push({
          name: found.name,
          stacks: 1,
          enchantment: found.enchantment,
          harmonyAugment: found.harmonyAugment,
          attunements: found.attunements,
          corruption: getCorruptionName(found.corruption),
          hiddenPotential: found.hiddenPotential,
        });
        // Remove from simulated inventory
        found.stacks -= 1;
      }
    }

    const fittedFlames = fitFlames(
      { ...player, ...actualEquipment, cauldron: actualEquipment.cauldron, ...flameEquipment(foundFlames) },
      breakthrough,
      characters,
    );
    Object.assign(actualEquipment, fittedFlames.equipment);

    // A saved loadout can be missing the artefact that supplied its extra slot.
    const fitted = fitArtefactSlots({
      ...player,
      artefacts: actualEquipment.artefacts,
    });
    actualEquipment.artefacts = fitted.artefacts;
    for (const displaced of [...fitted.unequipped, ...fittedFlames.removed]) {
      const index = itemsToRemove.findIndex((item) => itemsMatch(item, displaced));
      if (index !== -1) itemsToRemove.splice(index, 1);
    }

    // Step 6: Remove found items from inventory
    if (itemsToRemove.length > 0) {
      dispatch(removeItemBatch(itemsToRemove));
    }

    // Step 7: Create updated loadout with actual items found
    const updatedLoadout: StoredEquipmentLoadout = {
      ...loadoutTemplate,
      equipment: actualEquipment,
    };

    // Step 8: Update player with new equipment
    const newPlayer = {
      ...player,
      clothing: actualEquipment.clothing,
      talismans: [...actualEquipment.talismans],
      artefacts: [...actualEquipment.artefacts],
      mount: actualEquipment.mount,
      cauldron: actualEquipment.cauldron,
      ...flameEquipment(getEquippedFlames(actualEquipment)),
      currentEquipmentLoadout: updatedLoadout,
    };
    dispatch(updatePlayer(newPlayer));
  };

  const createTalismansChips = () => {
    const output: ReactNode[] = [];
    const allowedTalismans = player.socialStats.talismanslots;
    for (let i = 0; i < allowedTalismans; i++) {
      const talisman = i < player.talismans.length ? player.talismans[i] : undefined;
      output.push(
        <EquipmentSlot
          editor={editor}
          index={i}
          key={'talisman' + i}
          item={talisman}
          equipped={player.talismans}
          otherSlots={player.talismans.filter((e) => e !== talisman)}
          kind="talisman"
          fallbackIcon={talismanSlotIcon}
          onChange={(newItem) => {
            equipTalisman(newItem, i, player, dispatch, false, breakthrough, characters);
            playSfx('Equip');
          }}
          onEnchant={
            talisman
              ? (enchantment) => {
                  const full = getFullItem(talisman);
                  if (full.kind !== 'talisman') return;
                  const fullEnchant =
                    enchantmentMap[full.kind + '_' + enchantment.kind + '_' + enchantment.rarity];
                  equipTalisman(
                    { ...full, enchantment: fullEnchant },
                    i,
                    player,
                    dispatch,
                    true,
                    breakthrough,
                    characters,
                  );
                  playSfx('Equip');
                }
              : undefined
          }
        />,
      );
    }

    return output;
  };

  const createArtefactChips = () => {
    const output: ReactNode[] = [];
    const allowedArtefacts = editor ? player.socialStats.artefactslots : getArtefactSlots(player);
    for (let i = 0; i < allowedArtefacts; i++) {
      const artefact = i < player.artefacts.length ? player.artefacts[i] : undefined;
      output.push(
        <EquipmentSlot
          editor={editor}
          index={i}
          key={'artefact' + i}
          item={artefact}
          equipped={player.artefacts}
          otherSlots={player.artefacts.filter((e) => e !== artefact)}
          kind="artefact"
          fallbackIcon={artefactSlotIcon}
          onChange={(newItem) => {
            equipArtefact(newItem, i, player, dispatch, false, breakthrough, characters);
            playSfx('Equip');
          }}
          onEnchant={
            artefact
              ? (enchantment) => {
                  const full = getFullItem(artefact);
                  if (full.kind !== 'artefact') return;
                  const fullEnchant =
                    enchantmentMap[full.kind + '_' + enchantment.kind + '_' + enchantment.rarity];
                  equipArtefact(
                    { ...full, enchantment: fullEnchant },
                    i,
                    player,
                    dispatch,
                    true,
                    breakthrough,
                    characters,
                  );
                  playSfx('Equip');
                }
              : undefined
          }
        />,
      );
    }

    return output;
  };

  const equipmentLoadoutName = getEquipmentLoadoutName();

  return (
    <Box
      data-controller-region="equipment"
      sx={{
        flexGrow: editor ? 0 : 1,
        ...(editor && { flexShrink: 0 }),
        display: "flex",
        flexDirection: "column",
        mx: editor ? 0 : 5
      }}>
      {!editor && !activityActive && <GameFlowBinding flow={() => equipmentFlow({
        player, breakthrough, characters, inventory: inventory.items,
        commit: (name, equipment) => {
          const id = player.currentEquipmentLoadout?.id ?? uuid();
          handleChangeLoadout(id, { id, name, equipment, autoName: false });
          playSfx('Equip');
        },
      })} />}
      {!editor && (
      <Box
        data-controller-region="loadout"
        sx={{
          display: "flex",
          alignItems: "center",
          maxWidth: loadoutHeaderMaxWidth,
          mb: -1.5,
          zIndex: 2,
          '& > .MuiButtonBase-root': {
            flexShrink: 0,
          },
        }}>
        <Typography
          sx={{
            fontSize: "90%",
            opacity: 0.6,
            mr: 1,
            flexShrink: 0,
          }}>
          {t('Loadout:')}
        </Typography>
        <GameTooltip
          disabled={!loadoutHeaderMaxWidth}
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{ fontSize: "120%" }}>{equipmentLoadoutName}</Typography>
            </GameTooltipBox>
          )}
        >
          <Typography
            sx={{
              fontSize: "100%",
              fontWeight: 600,
              mr: 1,
              minWidth: 0,
              flexShrink: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {equipmentLoadoutName}
          </Typography>
        </GameTooltip>
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{
                fontSize: "120%"
              }}>{t('Edit loadout name')}</Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              setEditName(true);
              setCurrentName(player.currentEquipmentLoadout?.name ?? '');
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ p: 0.5 }}
          >
            <EditOutlined sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{
                fontSize: "120%"
              }}>{t('Create new Equipment Loadout')}</Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              // Collect currently equipped items to return to inventory
              const itemsToAdd: {
                name: string;
                stacks: number;
                enchantment?: EnchantmentDesc;
                harmonyAugment?: ItemDesc['harmonyAugment'];
                attunements?: ItemDesc['attunements'];
                corruption?: ItemDesc['corruption'];
                hiddenPotential?: number;
              }[] = [];
              if (player.clothing) {
                itemsToAdd.push({
                  name: player.clothing.name,
                  stacks: 1,
                  enchantment: player.clothing.enchantment,
                  harmonyAugment: player.clothing.harmonyAugment,
                  attunements: player.clothing.attunements,
                  corruption: getCorruptionName(player.clothing.corruption),
                  hiddenPotential: player.clothing.hiddenPotential,
                });
              }
              player.talismans.forEach((t) => {
                if (t) {
                  itemsToAdd.push({
                    name: t.name,
                    stacks: 1,
                    enchantment: t.enchantment,
                    harmonyAugment: t.harmonyAugment,
                    attunements: t.attunements,
                    corruption: getCorruptionName(t.corruption),
                    hiddenPotential: t.hiddenPotential,
                  });
                }
              });
              player.artefacts.forEach((a) => {
                if (a) {
                  itemsToAdd.push({
                    name: a.name,
                    stacks: 1,
                    enchantment: a.enchantment,
                    harmonyAugment: a.harmonyAugment,
                    attunements: a.attunements,
                    corruption: getCorruptionName(a.corruption),
                    hiddenPotential: a.hiddenPotential,
                  });
                }
              });
              if (player.mount) {
                itemsToAdd.push({
                  name: player.mount.name,
                  stacks: 1,
                  enchantment: player.mount.enchantment,
                  harmonyAugment: player.mount.harmonyAugment,
                  attunements: player.mount.attunements,
                  corruption: getCorruptionName(player.mount.corruption),
                  hiddenPotential: player.mount.hiddenPotential,
                });
              }
              if (player.cauldron) {
                itemsToAdd.push({
                  name: player.cauldron.name,
                  stacks: 1,
                  enchantment: player.cauldron.enchantment,
                  harmonyAugment: player.cauldron.harmonyAugment,
                  attunements: player.cauldron.attunements,
                  corruption: getCorruptionName(player.cauldron.corruption),
                  hiddenPotential: player.cauldron.hiddenPotential,
                });
              }
              for (const flame of flames) {
                if (!flame) continue;
                itemsToAdd.push({
                  name: flame.name,
                  stacks: 1,
                  enchantment: flame.enchantment,
                  harmonyAugment: flame.harmonyAugment,
                  attunements: flame.attunements,
                  corruption: getCorruptionName(flame.corruption),
                  hiddenPotential: flame.hiddenPotential,
                });
              }

              // Update current loadout with what's currently equipped before switching
              if (player.currentEquipmentLoadout) {
                const updatedCurrent = {
                  ...player.currentEquipmentLoadout,
                  equipment: {
                    clothing: player.clothing,
                    talismans: [...player.talismans],
                    artefacts: [...player.artefacts],
                    mount: player.mount,
                    cauldron: player.cauldron,
                    ...flameEquipment(getEquippedFlames(player)),
                  },
                };
                dispatch(updateCurrentEquipmentLoadout(updatedCurrent));
              }

              // Add currently equipped items back to inventory
              if (itemsToAdd.length > 0) {
                dispatch(addItemBatch(itemsToAdd));
              }

              // Create new empty loadout
              dispatch(
                addNewEquipmentLoadout({
                  name: '',
                  id: uuid(),
                  autoName: true,
                  equipment: {
                    clothing: undefined,
                    talismans: [],
                    artefacts: [],
                    mount: undefined,
                    cauldron: undefined,
                    flame: undefined,
                    extraFlames: [],
                  },
                }),
              );
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ p: 0.5 }}
          >
            <AddOutlined sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography sx={{
                fontSize: "120%"
              }}>{t('Duplicate Equipment Loadout')}</Typography>
            </GameTooltipBox>
          )}
        >
          <IconButton
            size="small"
            onClick={() => {
              // Update current loadout with what's currently equipped before duplicating
              if (player.currentEquipmentLoadout) {
                const updatedCurrent = {
                  ...player.currentEquipmentLoadout,
                  equipment: {
                    clothing: player.clothing,
                    talismans: [...player.talismans],
                    artefacts: [...player.artefacts],
                    mount: player.mount,
                    cauldron: player.cauldron,
                    ...flameEquipment(getEquippedFlames(player)),
                  },
                };
                dispatch(updateCurrentEquipmentLoadout(updatedCurrent));
              }

              const sourceEquipment = player.currentEquipmentLoadout?.equipment ?? {
                clothing: player.clothing,
                talismans: [...player.talismans],
                artefacts: [...player.artefacts],
                mount: player.mount,
                cauldron: player.cauldron,
                ...flameEquipment(getEquippedFlames(player)),
              };

              const duplicated: StoredEquipmentLoadout = {
                ...(player.currentEquipmentLoadout ?? {
                  name: '',
                  id: uuid(),
                  autoName: true,
                  equipment: sourceEquipment,
                }),
                id: uuid(),
                autoName: true,
                equipment: {
                  clothing: sourceEquipment.clothing,
                  talismans: [...sourceEquipment.talismans],
                  artefacts: [...sourceEquipment.artefacts],
                  mount: sourceEquipment.mount,
                  cauldron: sourceEquipment.cauldron,
                  ...flameEquipment(getEquippedFlames(sourceEquipment)),
                },
              };
              dispatch(addNewEquipmentLoadout(duplicated));
              playSfx('ChangeTab');
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{ p: 0.5 }}
          >
            <ContentCopy sx={{ width: '14px', height: '14px' }} />
          </IconButton>
        </GameTooltip>

        <PopoverButton
          disabled={
            !player.storedEquipmentLoadouts?.length || player.storedEquipmentLoadouts.length === 1
          }
          onMouseEnter={() => playSfx('Hover')}
          buttonContent={
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography sx={{
                    fontSize: "120%"
                  }}>{t('Change Equipment Loadout')}</Typography>
                </GameTooltipBox>
              )}
            >
              <AutorenewOutlined sx={{ width: '14px', height: '14px' }} />
            </GameTooltip>
          }
          buttonStyle="icon"
          size="small"
          sx={{ p: 0.5 }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "5px"
            }}>
            {player.storedEquipmentLoadouts
              ?.map((e, i) => ({ e, i }))
              .map(({ e, i }) => (
                <Box
                  key={i}
                  sx={{
                    display: "flex",
                    p: 1,
                    background: 'rgba(0,0,0,0.1)',
                    cursor: 'pointer',

                    '&:hover': {
                      background: 'rgba(0,0,0,0.2)',
                    },

                    '&:hover .reorderButtons': {
                      opacity: 1,
                    }
                  }}>
                          <Box
                            role="button"
                            tabIndex={0}
                    onClick={() => {
                      handleChangeLoadout(e.id);
                      playSfx('ChangeTab');
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                    sx={{
                      display: "flex",
                      flexGrow: 1,
                      mr: 1
                    }}>
                    <Done
                      sx={{
                        alignSelf: 'center',
                        mr: 1,
                      }}
                      style={{
                        opacity: e.id === player.currentEquipmentLoadout?.id ? 1 : 0,
                      }}
                    />
                    <Typography sx={{ pointerEvents: 'none', alignSelf: 'center' }}>
                      {t(e.name || generateEquipmentLoadoutName(e.equipment))}
                    </Typography>
                  </Box>
                  <Box
                    className="reorderButtons"
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignSelf: "center",
                      width: "24px",
                      position: "relative",
                      height: "48px",
                      opacity: 0
                    }}>
                    <IconButton
                      size="small"
                      disabled={i === 0}
                      onClick={() => {
                        dispatch(
                          reorderEquipmentLoadout({
                            id: e.id,
                            direction: 'up',
                          }),
                        );
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                    >
                      <KeyboardArrowUp sx={{ width: '16px', height: '16px' }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={i === totalEquipmentLoadouts - 1}
                      onClick={() => {
                        dispatch(
                          reorderEquipmentLoadout({
                            id: e.id,
                            direction: 'down',
                          }),
                        );
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                    >
                      <KeyboardArrowDown sx={{ width: '16px', height: '16px' }} />
                    </IconButton>
                  </Box>
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Typography sx={{
                          fontSize: "120%"
                        }}>{t('Delete Loadout')}</Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <IconButton
                      disabled={e.id === player.currentEquipmentLoadout?.id}
                      onClick={() => {
                        setDeletePrompt(e);
                        playSfx('ChangeTab');
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                    >
                      <DeleteOutlined />
                    </IconButton>
                  </GameTooltip>
                </Box>
              ))}
          </Box>
        </PopoverButton>
      </Box>
      )}
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          height: editor ? "78px" : "130px",
          maxHeight: editor ? "78px" : "130px",
          position: "relative"
        }}>
        <Box
          sx={{
            width: "100%",
            height: "100%",
            position: "absolute",
            display: "flex",
            overflowX: 'auto',
            gap: editor ? 2 : 0
          }}>
          {breakthrough.qiCondensation?.art && (
            <Box
              sx={{
                flexGrow: editor ? 0 : 1,
                display: "flex",
                justifyContent: "center"
              }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center"
                }}>
                <EquipmentSlot
                  editor={editor}
                  item={breakthrough.qiCondensation?.art}
                  equipped={[breakthrough.qiCondensation?.art]}
                  kind="condensation_art"
                  fallbackIcon={artSlotIcon}
                  onEnchant={(enchantment) => {
                    const newBt = { ...breakthrough };
                    newBt.qiCondensation = { ...newBt.qiCondensation };
                    newBt.qiCondensation.art = {
                      ...newBt.qiCondensation.art!,
                      enchantment: {
                        kind: enchantment.kind,
                        rarity: enchantment.rarity,
                      },
                    };
                    dispatch(updateBreakthrough(newBt));
                    playSfx('Equip');
                  }}
                />
                <Typography
                  sx={{
                    textAlign: "center",
                    fontSize: editor ? "90%" : "120%",
                    fontWeight: 600
                  }}>
                  {t('Art')}
                </Typography>
              </Box>
            </Box>
          )}
          <Box
            sx={{
              flexGrow: editor ? 0 : 1,
              display: "flex",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <EquipmentSlot
                editor={editor}
                item={player.clothing}
                equipped={[player.clothing]}
                kind="clothing"
                fallbackIcon={clothingSlotIcon}
                onChange={(newItem) => {
                  equipClothing(newItem, player, dispatch, false, breakthrough, characters);
                  playSfx('Equip');
                }}
                onEnchant={
                  player.clothing
                    ? (enchantment) => {
                        const full = getFullItem(player.clothing);
                        if (full.kind !== 'clothing') return;
                        const fullEnchant =
                          enchantmentMap[
                            full.kind + '_' + enchantment.kind + '_' + enchantment.rarity
                          ];
                        equipClothing(
                          { ...full, enchantment: fullEnchant },
                          player,
                          dispatch,
                          true,
                          breakthrough,
                          characters,
                        );
                        playSfx('Equip');
                      }
                    : undefined
                }
              />
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: editor ? "90%" : "120%",
                  fontWeight: 600
                }}>
                {t('Clothing', {}, 'itemKind')}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: editor ? 0 : 1,
              display: "flex",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <Box sx={{
                display: "flex"
              }}>{createTalismansChips()}</Box>
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: editor ? "90%" : "120%",
                  fontWeight: 600
                }}>
                {t('Talismans', undefined, 'itemKindPlural')}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: editor ? 0 : 1,
              display: editor && player.socialStats.artefactslots === 0 ? "none" : "flex",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <Box sx={{
                display: "flex"
              }}>{createArtefactChips()}</Box>
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: editor ? "90%" : "120%",
                  fontWeight: 600
                }}>
                {t('Artefacts', undefined, 'itemKindPlural')}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: editor ? 0 : 1,
              display: editor && !player.mount && !editor.items.some((item) => getFullItem(item).kind === 'mount') ? "none" : "flex",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <EquipmentSlot
                editor={editor}
                item={player.mount}
                equipped={[player.mount]}
                kind="mount"
                fallbackIcon={mountSlotIcon}
                onChange={(newItem) => {
                  equipMount(newItem, player, dispatch, false, breakthrough, characters);
                  playSfx('Equip');
                }}
                onEnchant={
                  player.mount
                    ? (enchantment) => {
                        const full = getFullItem(player.mount);
                        if (full.kind !== 'mount') return;
                        const fullEnchant =
                          enchantmentMap[
                            full.kind + '_' + enchantment.kind + '_' + enchantment.rarity
                          ];
                        equipMount(
                          { ...full, enchantment: fullEnchant },
                          player,
                          dispatch,
                          true,
                          breakthrough,
                          characters,
                        );
                        playSfx('Equip');
                      }
                    : undefined
                }
              />
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: editor ? "90%" : "120%",
                  fontWeight: 600
                }}>
                {t('Mount', undefined, 'itemKind')}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: editor ? 0 : 1,
              display: editor ? "none" : "flex",
              justifyContent: "center"
            }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center"
              }}>
              <Box sx={{
                display: "flex"
              }}>
                <EquipmentSlot
                  editor={editor}
                  item={player.cauldron}
                  equipped={[player.cauldron]}
                  kind="cauldron"
                  fallbackIcon={cauldronSlotIcon}
                  onChange={(newItem) => {
                    equipCauldron(newItem, player, dispatch, false, breakthrough, characters);
                    playSfx('Equip');
                  }}
                  onEnchant={
                    player.cauldron
                      ? (enchantment) => {
                          const full = getFullItem(player.cauldron);
                          if (full.kind !== 'cauldron') return;
                          const fullEnchant =
                            enchantmentMap[
                              full.kind + '_' + enchantment.kind + '_' + enchantment.rarity
                            ];
                          equipCauldron(
                            { ...full, enchantment: fullEnchant },
                            player,
                            dispatch,
                            true,
                            breakthrough,
                            characters,
                          );
                          playSfx('Equip');
                        }
                      : undefined
                  }
                />
                {Array.from({ length: Math.max(flameSlots, flames.length) }, (_, slot) => {
                  const flame = flames[slot];
                  return (
                    <EquipmentSlot
                      key={slot}
                      index={slot}
                      editor={editor}
                      item={flame}
                      equipped={flames}
                      kind="flame"
                      fallbackIcon={flameSlotIcon}
                      onChange={(newItem) => {
                        equipFlame(newItem, player, dispatch, false, breakthrough, characters, slot);
                        playSfx('Equip');
                      }}
                      onEnchant={
                        flame
                          ? (enchantment) => {
                              const full = getFullItem(flame);
                              if (full.kind !== 'flame') return;
                              const fullEnchant =
                                enchantmentMap[
                                  full.kind + '_' + enchantment.kind + '_' + enchantment.rarity
                                ];
                              equipFlame(
                                { ...full, enchantment: fullEnchant },
                                player,
                                dispatch,
                                true,
                                breakthrough,
                                characters,
                                slot,
                              );
                              playSfx('Equip');
                            }
                          : undefined
                      }
                    />
                  );
                })}
              </Box>

              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: "120%",
                  fontWeight: 600
                }}>
                {t('Crafting', undefined, 'itemKind')}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
      {editName && (
        <Dialog
          open={true}
          onClose={() => {
            updateName();
          }}
        >
          <TextField
            autoFocus
            value={currentName}
            onChange={(e) => {
              setCurrentName(e.target.value);
            }}
            sx={{ minWidth: '30vw' }}
          />
        </Dialog>
      )}
      {deletePrompt !== undefined && (
        <GameDialog
          id="equipment-delete-loadout"
          width="sm"
          showBackdrop
          onClose={() => setDeletePrompt(undefined)}
          height="30vh"
          title={t('Delete Loadout')}
        >
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "20px"
            }}>
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "120%"
              }}>
              {t("Are you sure you wish to delete the equipment loadout '{name}'", {
                name: deletePrompt.name,
              })}
            </Typography>
            <GameButton
              onClick={() => {
                dispatch(deleteEquipmentLoadout(deletePrompt.id));
                setDeletePrompt(undefined);
                playSfx('Cancel');
              }}
            >
              {t('Delete Equipment Loadout')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
