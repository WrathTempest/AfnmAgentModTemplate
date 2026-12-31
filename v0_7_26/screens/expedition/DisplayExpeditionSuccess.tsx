import { Box, Typography, Divider } from '@mui/material';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { items } from '../../data/items/items';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { t } from '../../util/translation';
import { ItemWCount } from '../../types/expedition';
import { BreakthroughSliceState, PlayerEntity } from '../../types';
import { getCombinedItems, getItemBgCol } from './expeditionUtils';

export const DisplayExpeditionSuccess = (
  finalFound: ItemWCount[],
  finalExtract: ItemWCount[],
  baseFound: ItemWCount[],
  baseExtract: ItemWCount[],
  teamSize: number,
  player: PlayerEntity,
  breakthrough: BreakthroughSliceState,
) => {
  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
          }}
        >
          <Typography
            sx={{
              fontSize: '160%',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              alignSelf: 'center',
              color: '#5bc989',
              fontWeight: 'bold',
            }}
          >
            {t('Expedition cleared!')}
          </Typography>

          <>
            <Typography
              style={{
                color: finalFound.length + finalExtract.length == 0 ? '#be4141' : '#5bc989',
              }}
              sx={{
                fontSize: '220%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                alignSelf: 'center',
                fontWeight: 'bold',
              }}
            >
              {t('{message}', {
                message:
                  teamSize == 0
                    ? finalFound.length + finalExtract.length == 0
                      ? t('No Items Recovered')
                      : t('Recovered Loot')
                    : finalFound.length + finalExtract.length == 0
                      ? t('No Shared Loot')
                      : t('Your Share'),
              })}
            </Typography>
            <Divider></Divider>
            <Box
              style={{
                filter: finalFound.length + finalExtract.length == 0 ? 'grayscale(100%)' : '',
              }}
              sx={{
                display: 'flex',
                alignSelf: 'center',
                flexDirection: 'row',
                flexWrap: 'wrap',
                mt: 1,
                mb: 1,
              }}
            >
              {getCombinedItems(finalFound, finalExtract).map((e) => {
                const item = items.find((w) => w.name === e.item.name);

                if (item) {
                  return (
                    <Box
                      sx={{
                        display: 'flex',
                      }}
                    >
                      <GameTooltip
                        key={item.name + e.count}
                        provider={() => (
                          <>
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={createPlayerCombatEntity(player, breakthrough)}
                              craftingEntity={createPlayerCraftingEntity(player, breakthrough)}
                              player={player}
                            />
                          </>
                        )}
                      >
                        {/* Relative container for image + count */}
                        <Box
                          style={{
                            background: getItemBgCol(item),
                          }}
                          sx={{
                            position: 'relative',
                            mt: '5px',
                            ml: '3px',
                            mr: '3px',
                            height: '45px',
                            width: '45px',
                            borderRadius: '80px',
                            border: '1px solid gold',
                            display: 'inline-block',
                          }}
                        >
                          {/* Image */}
                          <Box
                            component="img"
                            src={item.icon}
                            alt={item.name}
                            sx={{
                              height: '45px',
                              width: '45px',
                              borderRadius: '80px',
                              display: 'block',
                            }}
                          />

                          {/* Count number - absolutely positioned */}
                          <Typography
                            sx={{
                              color: 'white',
                              fontSize: '120%',
                              position: 'absolute',
                              bottom: -10,
                              right: 0,

                              textShadow:
                                '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                              fontWeight: 'bold',
                            }}
                          >
                            {e.count}
                          </Typography>
                        </Box>
                      </GameTooltip>
                    </Box>
                  );
                }
              })}
            </Box>
          </>
        </Box>
      </Box>
    </>
  );
};
