import { recordItemUse } from '../../util/activityMetrics';
import { Box, Divider, Popover, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { ReactNode } from 'react';
import type { RootState } from '../../store';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { updateBuildingState } from '../../store/slices/locationSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { QiDensityFormationItem } from '../../types/item';
import { GameLocation, HouseBuildingState } from '../../types/location';
import { t } from '../../util/translation';

interface FormationPickerProps {
  pickFormation: boolean;
  setPickFormation: (pick: boolean) => void;
  formationRef: React.RefObject<HTMLElement | null>;
  densityFormation?: QiDensityFormationItem;
  houseState: HouseBuildingState;
  location: GameLocation;
}

const FormationPicker: React.FC<FormationPickerProps> = ({
  pickFormation,
  setPickFormation,
  formationRef,
  densityFormation,
  houseState,
  location,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  if (!pickFormation) {
    return null;
  }

  const items = inventory.items
    .map((e) => getFullItem(e))
    .filter(
      (e) =>
        e.kind === 'formation' && e.subkind === 'qiDensity' && e.name !== densityFormation?.name,
    );

  const output: ReactNode[] = [];

  for (let i = realms.length - 1; i >= 0; i--) {
    const realm = realms[i];

    const realmItems = items
      .filter((e) => e.realm === realm)
      .sort((a, b) => a.name.localeCompare(b.name));

    if (realmItems.length === 0) {
      continue;
    }

    output.push(
      <Box
        key={realm}
        sx={{
          display: 'flex',
          mt: 1,
        }}
      >
        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
        </Typography>
        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
      </Box>,
    );

    output.push(
      <Box
        key={realm + 'items'}
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          mr: 1,
          mb: 1,
        }}
      >
        {realmItems.map((e) => (
          <GameTooltip
            key={e.name}
            provider={() => (
              <ItemTooltip
                item={e}
                equipped={densityFormation}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              sx={{
                mt: 1,
                ml: 1,
              }}
            >
              <ItemComponent
                item={e}
                equipped={false}
                onClick={() => {
                  if (densityFormation) {
                    dispatch(addItem({ name: densityFormation.name, stacks: 1 }));
                  }
                  dispatch(removeItem({ name: e.name, stacks: 1 }));
                  recordItemUse(e);

                  const newState = { ...houseState };
                  newState.houseData = { ...newState.houseData };
                  newState.houseData.densityFormation = { name: e.name };

                  dispatch(
                    updateBuildingState({
                      location: location.name,
                      building: 'house',
                      state: newState,
                    }),
                  );

                  playSfx('Equip');
                  setPickFormation(false);
                }}
              />
            </Box>
          </GameTooltip>
        ))}
      </Box>,
    );
  }

  if (densityFormation) {
    output.push(
      <Box
        key="unequip"
        sx={{
          display: 'flex',
          mt: 1,
        }}
      >
        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t('Remove')}
        </Typography>
        <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3 }} />
      </Box>,
    );

    output.push(
      <Box
        key="unequip-item"
        sx={{
          mr: 1,
          mb: 1,
        }}
      >
        <GameTooltip
          key="empty"
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '120%',
                }}
              >
                {t('Empty Formation slot')}
              </Typography>
            </GameTooltipBox>
          )}
        >
          <Box
            role="button"
            tabIndex={0}
            onClick={() => {
              if (densityFormation) {
                dispatch(addItem({ name: densityFormation.name, stacks: 1 }));
              }

              const newState = { ...houseState };
              newState.houseData = { ...newState.houseData };
              newState.houseData.densityFormation = undefined;

              dispatch(
                updateBuildingState({
                  location: location.name,
                  building: 'house',
                  state: newState,
                }),
              );

              playSfx('Equip');
              setPickFormation(false);
            }}
            onMouseEnter={() => {
              playSfx('Hover');
            }}
            style={{
              border: '5px outset ' + getItemBorderCol('formation'),
            }}
            sx={{
              width: '75px',
              height: '75px',
              position: 'relative',
              mt: 1,
              ml: 1,
              cursor: 'pointer',
              background: 'rgb(50,50,50)',

              '&:hover': {
                background: 'rgb(70,70,70)',
              },
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                opacity: 0.3,
                pointerEvents: 'none',
              }}
            >
              <Typography sx={{ color: 'white', textAlign: 'center', opacity: 0.5 }}>
                {t('No Formation')}
              </Typography>
            </Box>
          </Box>
        </GameTooltip>
      </Box>,
    );
  }

  if (output.length === 0) {
    output.push(
      <Typography
        key="nothing"
        sx={{
          fontSize: '120%',
          m: 2,
        }}
      >
        <i>{t('Nothing to set')}</i>
      </Typography>,
    );
  }

  return (
    <Popover
      anchorEl={formationRef.current}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      open={true}
      onClose={() => setPickFormation(false)}
      sx={{ userSelect: 'none' }}
    >
      {output}
    </Popover>
  );
};

export default FormationPicker;
