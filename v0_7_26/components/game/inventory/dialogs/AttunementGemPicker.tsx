import { Search } from '@mui/icons-material';
import { Box, Chip, Tab, TextField } from '@mui/material';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { craftingTechniqueMap } from '../../../../data/crafting/allActions';
import { techniqueMap } from '../../../../data/techniques/techniques';
import type { RootState } from '../../../../store';
import { craftingTechniqueTypeToName } from '../../../../types/crafting';
import { craftingTechniqueType } from '../../../../types/craftingTechnique';
import { elementToName, techniqueElements } from '../../../../types/element';
import type { EquipmentAttunement, Item } from '../../../../types/item';
import { canSocketAttunementGem } from '../../../../util/attunementGems';
import { getAttunementMastery } from '../../../../util/attunements';
import { getFullItem } from '../../../../util/getFullItem';
import { getCraftingMasteryTooltipString } from '../../../../util/getCraftingMasteryTooltipString';
import { getMasteryTooltipString } from '../../../../util/getMasteryTooltipString';
import { getTechniqueTypes } from '../../../../util/techniqueTypes';
import { t } from '../../../../util/translation';
import { usePlaySfx } from '../../../audio/usePlaySfx';
import { PopoverButton } from '../../../mui/PopoverButton';
import { ScrollableTabs } from '../../../mui/ScrollableTabs';
import { stripCombatLogTags } from '../../../tooltip/tooltipTagExpander';
import { ItemPicker } from '../../ItemPicker';

function gemCategories(entry: EquipmentAttunement): string[] {
  if (entry.crafting) {
    const action = craftingTechniqueMap[entry.technique];
    return action ? [action.type] : [];
  }
  const technique = techniqueMap[entry.technique];
  return technique ? getTechniqueTypes(technique) : [];
}

function matchesText(entry: EquipmentAttunement, query: string) {
  const combat = entry.crafting ? undefined : techniqueMap[entry.technique];
  const action = entry.crafting ? craftingTechniqueMap[entry.technique] : undefined;
  if (
    t(combat?.displayName ?? action?.displayName ?? entry.technique)
      .toLowerCase()
      .includes(query)
  )
    return true;
  const mastery = combat && getAttunementMastery(combat, entry.mastery);
  const craftingMastery = action?.upgradeMasteries?.[entry.mastery]?.incandescent;
  const description = mastery
    ? getMasteryTooltipString(mastery)
    : craftingMastery
      ? getCraftingMasteryTooltipString(craftingMastery)
      : '';
  return stripCombatLogTags(description).toLowerCase().includes(query);
}

export function AttunementGemPicker({
  equipment,
  onClick,
}: {
  equipment: Item;
  onClick: (gem: Item) => void;
}) {
  const inventory = useSelector((state: RootState) => state.inventory.items);
  const gems = useMemo(
    () =>
      inventory
        .filter((item) => (item.stacks ?? 0) > 0 && item.attunements?.length)
        .map(getFullItem)
        .filter((gem) => canSocketAttunementGem(equipment, gem)),
    [inventory, equipment],
  );
  const categories = new Set(gems.flatMap((gem) => gem.attunements?.flatMap(gemCategories) ?? []));
  const tabs =
    equipment.kind === 'cauldron' || equipment.kind === 'flame'
      ? craftingTechniqueType
          .filter((type) => categories.has(type))
          .map((value) => ({
            value,
            label: t(craftingTechniqueTypeToName[value], {}, 'craftingTechniqueType'),
          }))
      : techniqueElements
          .filter((type) => categories.has(type))
          .map((value) => ({ value, label: t(elementToName[value], {}, 'element') }));
  const [category, setCategory] = useState('all');
  const [text, setText] = useState('');
  const selected = categories.has(category) ? category : 'all';
  const query = text.trim().toLowerCase();
  const playSfx = usePlaySfx();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <PopoverButton
          buttonContent={
            <Search titleAccess={t('Filter')} color={query ? 'secondary' : 'inherit'} />
          }
          buttonStyle="icon"
          tooltip={t('Filter')}
        >
          <TextField
            sx={{ m: 1 }}
            autoFocus
            type="search"
            label={t('Search')}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </PopoverButton>
        <ScrollableTabs
          value={selected}
          variant="scrollable"
          scrollButtons="auto"
          indicatorColor="secondary"
          textColor="secondary"
          onChange={(_, value: string) => {
            setCategory(value);
            playSfx('ChangeTab');
          }}
          sx={{ flex: 1, minWidth: 0 }}
        >
          {[{ value: 'all', label: t('All') }, ...tabs].map(({ value, label }) => (
            <Tab key={value} value={value} label={label} onMouseEnter={() => playSfx('Hover')} />
          ))}
        </ScrollableTabs>
      </Box>
      {query && (
        <Chip
          label={t('Filter: {value}', { value: text.trim() })}
          sx={{ alignSelf: 'flex-start', mt: 1, maxWidth: '100%' }}
          onDelete={() => {
            setText('');
            playSfx('ChangeTab');
          }}
        />
      )}
      <ItemPicker
        customItems={gems}
        isValid={(gem) =>
          (selected === 'all' ||
            !!gem.attunements?.some((entry) => gemCategories(entry).includes(selected))) &&
          (!query || !!gem.attunements?.some((entry) => matchesText(entry, query)))
        }
        onClick={onClick}
        noValidMessage={
          query || selected !== 'all' ? t('No matching items') : t('No attunement gems available')
        }
      />
    </Box>
  );
}
