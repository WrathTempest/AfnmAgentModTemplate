import { Box, Divider, Typography } from '@mui/material';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { t } from '../../util/translation';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { items } from '../../data/items/items';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { Item, rarityToColour } from '../../types';
import { foundItemsBox } from '../../data/tutorial/tutorialIds';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../util/pillarTileLimits';

export const FoundItemsDisplay: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const expedition = useSelector((state: RootState) => state.expedition);
  const player = useSelector((state: RootState) => state.player.player);
  const { flags } = useGameFlags();
  const pillarBonusTileCapReached =
    getPillarBonusTileCount(flags) >= MAX_PILLAR_BONUS_TILES;

  const getItemBgCol = (item: Item) => {
    let col = rarityToColour[item.rarity];

    if (item.rarity === 'transcendent') {
      col = '#71bfb4';
    }

    return `radial-gradient(circle, ${col} 0%, ${col} 30%,  ${col}22 70%)`;
  };

  return (
    <TutorialWrapper elementId={foundItemsBox}>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          height: '100%',
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'center',
          borderRadius: '16px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            flexBasis: 0,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '150%',
              mt: '15px',
              alignSelf: 'center',
              textAlign: 'center',
            }}
          >
            {t('Recovered Items')}
          </Typography>
          <Divider sx={{ width: '100%' }}></Divider>
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                py: 2,
                overflowY: 'auto',
              }}
            >
              <Box
                sx={{
                  alignSelf: 'center',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                }}
              >
                {expedition.foundItems.map((e) => {
                  const item = items.find((w) => w.name === e.item.name);

                  if (item) {
                    return (
                      <GameTooltip
                        key={item.name + e.count}
                        provider={() => (
                          <>
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={getPlayerCraftingEntity()}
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
                            ml: '2px',
                            mr: '2px',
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

                          {pillarBonusTileCapReached &&
                            item.kind === 'pill' &&
                            item.pillKind === 'consumable' &&
                            item.flagEffect?.flag === 'bonusTiles' && (
                              <Typography
                                sx={{
                                  position: 'absolute',
                                  left: 3,
                                  bottom: 15,
                                  fontSize: '150%',
                                  color: '#ff7070',
                                  fontWeight: 'bold',
                                  textShadow:
                                    '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
                                  transform: 'rotate3d(0,0,1,-0.1turn)',
                                }}
                              >
                                {t('Maxed')}
                              </Typography>
                            )}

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
                    );
                  }
                })}
              </Box>
            </Box>
          </Box>
        </Box>
        {expedition.extractedItems.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              flexBasis: 0,
              width: '200px',
              alignSelf: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
                mt: '5px',
                alignSelf: 'center',
                textAlign: 'center',
              }}
            >
              {t('Extracted Items')}
            </Typography>
            <Divider></Divider>
            <Box
              sx={{
                flexGrow: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  height: '100%',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  py: 2,
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    alignSelf: 'center',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                  }}
                >
                  {expedition.extractedItems.map((e) => {
                    const item = items.find((w) => w.name === e.item.name);

                    if (item) {
                      return (
                        <GameTooltip
                          key={item.name + e.count}
                          provider={() => (
                            <>
                              <ItemTooltip
                                item={item}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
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
                              ml: '2px',
                              mr: '2px',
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
                      );
                    }
                  })}
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </TutorialWrapper>
  );
};
