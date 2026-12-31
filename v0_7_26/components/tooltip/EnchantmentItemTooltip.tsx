import { Box, Typography } from '@mui/material';
import {
  ArtefactEnchantment,
  ClothingEnchantment,
  CondensationArtEnchantment,
  CraftingEquipmentEnchantment,
  itemKindToName,
  MountEnchantment,
  TalismanEnchantment,
} from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { MountEnchantmentTooltip } from './MountEnchantmentTooltip';
import { enchantmentMap } from '../../data/enchantment/enchantments';
import { CondensationArtEnchantmentTooltip } from './CondensationArtEnchantmentTooltip';
import { ClothingEnchantmentTooltip } from './ClothingEnchantmentTooltip';
import { ArtefactEnchantmentTooltip } from './ArtefactEnchantmentTooltip';
import { TalismanEnchantmentTooltip } from './TalismanEnchantmentTooltip';
import { CraftingEquipmentEnchantmentTooltip } from './CraftingEquipmentEnchantmentTooltip';
import type { EnchantmentItemTooltipProps } from '../../types/components';

export const EnchantmentItemTooltip: React.FC<EnchantmentItemTooltipProps> = ({
  item,
  entity,
  alreadyCreated,
}) => {
  const createKindTooltip = () => {
    if (item.targetKind === 'mount') {
      return (
        <MountEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as MountEnchantment
          }
        />
      );
    } else if (item.targetKind === 'condensation_art') {
      return (
        <CondensationArtEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as CondensationArtEnchantment
          }
        />
      );
    } else if (item.targetKind === 'clothing') {
      return (
        <ClothingEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as ClothingEnchantment
          }
          entity={entity}
          alreadyCreated={alreadyCreated}
        />
      );
    } else if (item.targetKind === 'artefact') {
      return (
        <ArtefactEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as ArtefactEnchantment
          }
          entity={entity}
          alreadyCreated={alreadyCreated}
        />
      );
    } else if (item.targetKind === 'talisman') {
      return (
        <TalismanEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as TalismanEnchantment
          }
          entity={entity}
          alreadyCreated={alreadyCreated}
        />
      );
    } else if (item.targetKind === 'cauldron' || item.targetKind === 'flame') {
      return (
        <CraftingEquipmentEnchantmentTooltip
          enchantment={
            enchantmentMap[
              item.targetKind + '_' + item.enchantmentKind + '_' + item.rarity
            ] as CraftingEquipmentEnchantment
          }
        />
      );
    }
  };

  return (
    <>
      <GameTooltipBox>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
          </Box>
          <ItemHeaderComponent item={item} />
          {createKindTooltip()}
          <Box
            sx={{
              display: 'flex',
              mt: 2,
            }}
          >
            <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                ml: 1,
              }}
            >
              {t('{itemKind} Enchantment', {
                itemKind: t(itemKindToName[item.targetKind], {}, 'itemKind'),
              })}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
    </>
  );
};
