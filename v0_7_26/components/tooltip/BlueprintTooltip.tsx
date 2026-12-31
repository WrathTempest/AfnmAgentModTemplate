import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import { ReactNode } from 'react';
import { Buff } from '../../types/buff';
import { CraftingBuff } from '../../types/craftingBuff';
import { itemKindToName } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { buildingTypeToName } from '../../types/location';
import { BuffTooltip } from './BuffTooltip';
import { CraftingBuffTooltip } from './CraftingBuffTooltip';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { parseTooltipLine } from './tooltipUtils';
import { Diamond } from '@mui/icons-material';
import { defaultProgressState, defaultRecipeStats } from './defaultCraftingState';
import { getIconStroke } from '../../util/getIconStroke';
import type { BlueprintTooltipProps } from '../../types/components';

export const BlueprintTooltip: React.FC<BlueprintTooltipProps> = ({
  blueprint,
  entity,
  craftingEntity,
  alreadyCreated,
  isAux,
}) => {
  const theme = useTheme();
  const buffs: ReactNode[] = [];

  const addBuff = (buff: Buff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={{ ...buff, buffType: 'House' }}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const addCraftingBuff = (buff: CraftingBuff) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      buffs.push(
        <CraftingBuffTooltip
          buff={buff}
          entity={craftingEntity}
          recipe={defaultRecipeStats}
          progressState={defaultProgressState}
          alreadyCreated={alreadyCreated}
          isAux
        />,
      );
    }
  };

  const effects: ReactNode[] = [];

  switch (blueprint.room.kind) {
    case 'buff':
      blueprint.room.buffs.forEach(addBuff);
      effects.push(
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                alignSelf: 'center',
              }}
            >
              {blueprint.room.otherRoomEffectBonus
                ? parseTooltipLine(
                    t("Other rooms' effects: <num>+{power}%</num>", {
                      power: blueprint.room.otherRoomEffectBonus * 100,
                    }),
                  )
                : parseTooltipLine(t('For each day meditating gain:'))}
            </Typography>
            {blueprint.room.buffs.map((e) => (
              <Badge
                badgeContent={
                  <Box
                    sx={{
                      background: 'black',
                      color: 'white',
                      borderRadius: '50%',
                      p: 0.25,
                      marginTop: '-15px',
                      marginRight: '20px',
                      width: '16px',
                      height: '16px',
                      border: '1px outset gold',
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                        fontSize: '90%',
                        lineHeight: '12px',
                        ml: '-1px',
                      }}
                    >
                      {e.stacks}
                    </Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              >
                <Avatar
                  sx={{
                    width: '36px',
                    height: '36px',
                    border: '1px outset gold',
                  }}
                  src={e.icon}
                  style={{
                    background: e.colour ?? 'rgb(50,50,50)',
                  }}
                />
              </Badge>
            ))}
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {parseTooltipLine(
                t('Meditation spirit stone cost per day: <num>{cost}</num>', {
                  cost: blueprint.room.moneyCost,
                }),
              )}
            </Typography>
            <Diamond
              sx={{
                ml: 0.5,
                mr: 1,
                color: 'gold',
                strokeWidth: '1px',
                alignSelf: 'center',
                width: '18px',
                height: '18px',
              }}
              style={{
                stroke: getIconStroke(theme),
              }}
            />
          </Box>
        </>,
      );
      break;
    case 'crafting':
      blueprint.room.buffs.forEach(addCraftingBuff);
      effects.push(
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                alignSelf: 'center',
              }}
            >
              {parseTooltipLine(t('Allows crafting'))}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                alignSelf: 'center',
              }}
            >
              {parseTooltipLine(t('Crafting here is <num>{pct}</num> faster', { pct: '50%' }))}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                alignSelf: 'center',
              }}
            >
              {parseTooltipLine(t('Crafting here gains:'))}
            </Typography>
            {blueprint.room.buffs.map((e) => (
              <Badge
                badgeContent={
                  <Box
                    sx={{
                      background: 'black',
                      color: 'white',
                      borderRadius: '50%',
                      p: 0.25,
                      marginTop: '-15px',
                      marginRight: '20px',
                      width: '16px',
                      height: '16px',
                      border: '1px outset gold',
                    }}
                  >
                    <Typography
                      sx={{
                        textAlign: 'center',
                        fontSize: '90%',
                        lineHeight: '12px',
                        ml: '-1px',
                      }}
                    >
                      {e.stacks}
                    </Typography>
                  </Box>
                }
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              >
                <Avatar
                  sx={{
                    width: '36px',
                    height: '36px',
                    border: '1px outset gold',
                    background: 'rgb(50,50,50)',
                  }}
                  src={e.icon}
                />
              </Badge>
            ))}
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                alignSelf: 'center',
              }}
            >
              {parseTooltipLine(
                t('Crafting here costs <num>{cost}</num> spirit stones', {
                  cost: blueprint.room.moneyCost,
                }),
              )}
            </Typography>
          </Box>
        </>,
      );
      break;
    case 'compendium':
      effects.push(
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {parseTooltipLine(
            t('Allows accessing the <loc>{name}</loc>', {
              name: buildingTypeToName.compendium,
            }),
          )}
        </Typography>,
      );
      break;
    case 'healer':
      effects.push(
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {parseTooltipLine(
            t('Allows healing and reduces healing time by <num>{pct}</num>', {
              pct: '50%',
            }),
          )}
        </Typography>,
      );
      break;
    case 'teleport':
      effects.push(
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {parseTooltipLine(
            t('Allows spending spirit stones to create a <itm>{item}</itm>', {
              item: t(itemKindToName['transport_seal'], {}, 'itemKind'),
            }),
          )}
        </Typography>,
      );
      break;
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {blueprint.realm !== 'any' && (
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <Typography>
                {t(`${realmToName[blueprint.realm]} (${realmToTier[blueprint.realm]})`)}
              </Typography>
            </Box>
          )}
          <ItemHeaderComponent item={blueprint} />
          {effects}
          <Typography
            sx={{
              fontSize: '120%',
              textAlign: 'center',
            }}
          >
            {parseTooltipLine(
              t('Construction Time: <num>{months}</num> [[{months} | 1 : month | months]]', {
                months: blueprint.room.buildMonths,
              }),
            )}
          </Typography>
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>{t(rarityToName[blueprint.rarity], {}, 'rarity')}</Typography>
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
              {t('Room Blueprint')}
            </Typography>
          </Box>
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
