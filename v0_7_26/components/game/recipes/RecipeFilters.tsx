import { Search } from '@mui/icons-material';
import { Box, Checkbox, MenuItem, Select, TextField, Typography } from '@mui/material';
import { PopoverButton } from '../../mui/PopoverButton';
import { GameButton } from '../../mui/GameButton';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { t } from '../../../util/translation';
import { Realm, realmToName } from '../../../types/realm';
import type { RecipeFiltersProps } from '../../../types/components';

const RecipeFilters: React.FC<RecipeFiltersProps> = ({
  hideCompleted,
  setHideCompleted,
  hideLowerRealm,
  setHideLowerRealm,
  showOnlyCraftable,
  setShowOnlyCraftable,
  hideNoCraftSkill,
  setHideNoCraftSkill,
  recipeFilter,
  setRecipeFilter,
  realmFilter,
  setRealmFilter,
  availableRealmOptions,
}) => {
  const playSfx = usePlaySfx();

  return (
    <PopoverButton buttonStyle="icon" buttonContent={<Search />} tooltip={t('Filter recipes')}>
      <Box
        sx={{
          m: 1,
          display: "flex",
          flexDirection: "column",
          gap: 1
        }}>
        <Typography
          sx={{
            fontSize: "150%",
            fontWeight: 600,
            textAlign: "center"
          }}>
          {t('Recipe Filters')}
        </Typography>
        <Box sx={{
          display: "flex"
        }}>
          <Checkbox
            color="secondary"
            checked={hideCompleted}
            onChange={(e) => {
              setHideCompleted(e.target.checked);
              playSfx('ChangeTab');
            }}
          />
          <Typography sx={{
            alignSelf: "center"
          }}>{t('Hide fully completed recipes')}</Typography>
        </Box>
        <Box sx={{
          display: "flex"
        }}>
          <Checkbox
            color="secondary"
            checked={hideLowerRealm}
            onChange={(e) => {
              setHideLowerRealm(e.target.checked);
              playSfx('ChangeTab');
            }}
          />
          <Typography sx={{
            alignSelf: "center"
          }}>{t('Hide lower realm recipes')}</Typography>
        </Box>
        <Box sx={{
          display: "flex"
        }}>
          <Checkbox
            color="secondary"
            checked={showOnlyCraftable}
            onChange={(e) => {
              setShowOnlyCraftable(e.target.checked);
              playSfx('ChangeTab');
            }}
          />
          <Typography sx={{
            alignSelf: "center"
          }}>{t('Only show craftable recipes')}</Typography>
        </Box>
        <Box sx={{
          display: "flex"
        }}>
          <Checkbox
            color="secondary"
            checked={hideNoCraftSkill}
            onChange={(e) => {
              setHideNoCraftSkill(e.target.checked);
              playSfx('ChangeTab');
            }}
          />
          <Typography sx={{
            alignSelf: "center"
          }}>{t('Hide capped recipes')}</Typography>
        </Box>
        <Box sx={{
          display: "flex"
        }}>
          <TextField
            label={t('Recipe Filter')}
            placeholder={t('Type to filter recipes by name')}
            fullWidth
            color="secondary"
            value={recipeFilter}
            onChange={(e) => setRecipeFilter(e.target.value)}
            autoFocus
          />
        </Box>
        <Select
          value={realmFilter}
          size="small"
          fullWidth
          onChange={(e) => {
            setRealmFilter(e.target.value as Realm | 'all');
            playSfx('ChangeTab');
          }}
          displayEmpty
          aria-label={t('Filter recipes by realm')}
        >
          <MenuItem value="all">{t('All Realms')}</MenuItem>
          {availableRealmOptions.map((realm) => (
            <MenuItem key={realm} value={realm}>
              {t(realmToName[realm], {}, 'realm')}
            </MenuItem>
          ))}
        </Select>
        <GameButton
          onClick={() => {
            setHideCompleted(false);
            setHideLowerRealm(false);
            setShowOnlyCraftable(false);
            setHideNoCraftSkill(false);
            setRecipeFilter('');
            setRealmFilter('all');
            playSfx('ChangeTab');
          }}
        >
          {t('Clear Filters')}
        </GameButton>
      </Box>
    </PopoverButton>
  );
};

export default RecipeFilters;
