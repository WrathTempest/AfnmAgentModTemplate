import { Box, Divider, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { t } from '../../util/translation';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getFullItem } from '../../util/getFullItem';
import { items } from '../../data/items/items';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { groupItemsGrid } from '../../util/groupItems';
import { getTrophyPlayerRealm } from '../../util/getTrophyPlayerRealm';
import { TrophyItem } from '../../types/item';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import GestureGroupedVirtuoso from '../../components/mui/GestureGroupedVirtuoso';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';

interface TrophyDialogProps {
  showTrophy: boolean;
  setShowTrophy: (show: boolean) => void;
  heldTrophies: Set<string>;
}

const TrophyDialog: React.FC<TrophyDialogProps> = ({ showTrophy, setShowTrophy, heldTrophies }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);

  if (!showTrophy) {
    return null;
  }

  const effectiveRealm = getTrophyPlayerRealm(player);
  const playerRealmIndex = realms.indexOf(effectiveRealm);
  const trophies = items
    .map(getFullItem)
    .filter(
      (e) =>
        e.kind === 'trophy' && e.realm !== 'any' && realms.indexOf(e.realm) <= playerRealmIndex,
    );
  const groupedTrophies = groupItemsGrid(trophies, 9, effectiveRealm, 'trophy');

  return (
    <GameDialog
      id="house-trophy-cabinet"
      showBackdrop
      onClose={() => setShowTrophy(false)}
      width="md"
      removePad
      title={t('Trophy Cabinet')}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          mx: 10,
          mt: 5
        }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: 4
          }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {parseTooltipLine(
                    t(
                      'Every trophy collected provides a {bonus} bonus to qi gained when meditating. Currently {current}.',
                      {
                        bonus: '<gold>1%</gold>',
                        current: `<gold>${heldTrophies.size}%</gold>`,
                      },
                    ),
                  )}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                background: 'rgb(40,40,40)',
                alignSelf: 'center',
                borderRadius: '5px',
                border: '2px solid gold'
              }}>
              <Typography
                sx={{
                  pr: 2,
                  lineHeight: "5px",
                  fontSize: "90%",
                  color: 'lightgrey',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000'
                }}>
                {t('Meditation Qi Bonus')}
              </Typography>
              <Typography
                sx={{
                  px: 2,
                  fontSize: "150%",
                  textAlign: "center",
                  color: 'white',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000'
                }}>
                {parseTooltipLine(t('<gold>{percent}%</gold>', { percent: heldTrophies.size }))}
              </Typography>
            </Box>
          </GameTooltip>
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            position: "relative"
          }}>
          <GestureGroupedVirtuoso
            style={{
              width: '100%',
              height: '100%',
              position: 'absolute',
            }}
            groupCounts={groupedTrophies.groups.map((e) => e.count)}
            itemContent={(index, groupIndex) => {
              return (
                <Box
                  key={groupedTrophies.groups[groupIndex].realm + 'items' + index}
                  sx={{
                    display: "flex",
                    gap: "10px"
                  }}>
                  {groupedTrophies.rows[index].map((e) => (
                    <Box key={e.name} sx={{
                      mb: 1
                    }}>
                      {heldTrophies.has(e.name) ? (
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={e}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={getPlayerCraftingEntity()}
                              player={player}
                            />
                          )}
                        >
                          <Box>
                            <ItemComponent
                              key={
                                e.name +
                                e.enchantment?.kind +
                                (e.harmonyAugment?.type ?? '') +
                                (e.harmonyAugment?.quality ?? 0)
                              }
                              item={e}
                              equipped={false}
                            />
                          </Box>
                        </GameTooltip>
                      ) : (
                        <GameTooltip
                          provider={() => (
                            <GameTooltipBox>
                              <Typography sx={{
                                fontSize: "120%"
                              }}>
                                {parseTooltipLine(t((e as TrophyItem).hint))}
                              </Typography>
                            </GameTooltipBox>
                          )}
                        >
                          <Box
                            sx={{
                              width: "75px",
                              height: "75px",
                              minWidth: "75px",
                              minHeight: "75px",
                              position: "relative",
                              border: `5px outset goldenrod`,
                              background: 'black',
                              userSelect: 'none'
                            }}>
                            <Box
                              sx={{
                                position: "absolute",
                                width: "100%",
                                height: "100%",
                                top: 0,
                                left: 0,
                                background: `radial-gradient(circle, white 0%, white 30%, black 100%)`
                              }} />
                            <Box
                              style={{
                                backgroundImage: `url(${safeUrlEncode(e.icon)})`,
                              }}
                              sx={{
                                position: "absolute",
                                width: "100%",
                                height: "100%",
                                top: 0,
                                left: 0,
                                backgroundSize: 'contain',
                                pointerEvents: 'none',
                                filter: 'brightness(0)'
                              }} />
                          </Box>
                        </GameTooltip>
                      )}
                    </Box>
                  ))}
                </Box>
              );
            }}
            groupContent={(i) => (
              <Box
                key={groupedTrophies.groups[i].realm}
                sx={[{
                  display: "flex"
                }, (theme) => ({
                  background: getSeparatorBackground(theme),
                  mx: 2,
                })]}>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                <Typography
                  sx={{
                    fontSize: "90%",
                    alignSelf: "center",
                    opacity: 0.8
                  }}>
                  {t(
                    `${realmToName[groupedTrophies.groups[i].realm]} (${realmToTier[groupedTrophies.groups[i].realm]})`,
                  )}{' '}
                  {
                    groupedTrophies.rows
                      .reduce((total, row) => [...total, ...row], [])
                      .filter((e) => e.realm === groupedTrophies.groups[i].realm)
                      .filter((e) => heldTrophies.has(e.name)).length
                  }{' '}
                  /{' '}
                  {
                    groupedTrophies.rows
                      .reduce((total, row) => [...total, ...row], [])
                      .filter((e) => e.realm === groupedTrophies.groups[i].realm).length
                  }
                </Typography>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
              </Box>
            )}
          />
        </Box>
      </Box>
    </GameDialog>
  );
};

export default TrophyDialog;
