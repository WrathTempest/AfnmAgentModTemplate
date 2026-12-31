import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { masteryFlow } from '../../../mcp/masteryFlow';
import { cssVariableStyle } from '../../../util/inlineStyles';
import { DoubleArrow, FastForward, FastRewind, Undo, SyncAlt } from '@mui/icons-material';
import { Box, IconButton, Typography, useTheme } from '@mui/material';
import React, { ReactNode, useContext, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  masteryConfirm,
  masteryUpgrade,
  revertMasteryButton,
} from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { Rarity, rarities, rarityToTier } from '../../../types/rarity';
import { Realm, realms } from '../../../types/realm';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { GameDialog } from '../GameDialog';
import { formatMasteryPointsRemaining } from '../../../util/formatMasteryPointsRemaining';
import { t } from '../../../util/translation';
import { GameSettings } from '../../contexts/gameSettings/gameSettingsContext';

export interface RolledMasteryBase {
  rolledRarity: Rarity;
  rarity: Rarity;
  realm: Realm;
  usedMasteryPoints: number;
}

export interface MasteryRollDialogProps<T extends RolledMasteryBase, M> {
  showDialog: boolean;
  newMastery: T[];
  revertMastery: boolean[];
  originalMasteries: M[] | undefined;
  totalPoints: number;
  maxRealm: Realm;
  title: string;
  header?: ReactNode;
  renderMastery: (mastery: M, disabled: boolean, index: number, rolled?: T) => ReactNode;
  getUpgradeCost: (rarity: Rarity, realm: Realm) => number;
  onConfirm: (finalMastery: T[], revertFlags: boolean[]) => void;
  onUpdateMastery: (mastery: T[]) => void;
  onUpdateRevert: (revert: boolean[]) => void;
}

interface MasteryConfirmButtonProps {
  disabled: boolean;
  onClick: () => void;
}

const MasteryConfirmButton: React.FC<MasteryConfirmButtonProps> = ({ disabled, onClick }) => {
  const { confirmUnlockDelayMs } = useContext(GameSettings);
  const [delayElapsed, setDelayElapsed] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDelayElapsed(true), confirmUnlockDelayMs);
    return () => window.clearTimeout(timeout);
  }, [confirmUnlockDelayMs]);

  return (
    <GameButton
      keybinding="Enter"
      disabled={disabled || !delayElapsed}
      onClick={onClick}
      sx={{ px: 2 }}
    >
      {t('Confirm')}
    </GameButton>
  );
};

export function MasteryRollDialog<T extends RolledMasteryBase, M>({
  showDialog,
  newMastery,
  revertMastery,
  originalMasteries,
  totalPoints,
  maxRealm,
  title,
  header,
  renderMastery,
  getUpgradeCost,
  onConfirm,
  onUpdateMastery,
  onUpdateRevert,
}: MasteryRollDialogProps<T, M>): ReactNode {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const tutorial = useSelector((state: RootState) => state.tutorial);

  if (!showDialog) {
    return null;
  }

  let usedPoints = 0;
  for (let i = 0; i < newMastery.length; i++) {
    if (!revertMastery[i]) {
      usedPoints += newMastery[i].usedMasteryPoints;
    }
  }

  const output: ReactNode[] = [];
  const maxRarity =
    realms.indexOf(maxRealm) >= realms.indexOf('pillarCreation') ? 'transcendent' : 'incandescent';
  const maxRarityIndex = rarities.indexOf(maxRarity);

  for (let i = 0; i < newMastery.length; i++) {
    const animation = {
      opacity: 0,
      animation: '0.3s masteryappear forwards',
      animationDelay: `${i * 250}ms`,
      '@keyframes masteryappear': {
        '0%': {
          background: 'white',
          transform: 'scale3d(0,1,1)',
          opacity: 0,
          filter: 'brightness(10) blur(10px)',
        },
        '50%': {
          opacity: 1,
        },
        '80%': {
          transform: 'scale3d(1.3,1,1)',
        },
        '100%': {
          background: 'transparent',
          transform: 'scale3d(1,1,1)',
          filter: 'brightness(1) blur(0px)',
          opacity: 1,
        },
      },
    };

    const m = newMastery[i];
    const rolled = m;
    const upgradeCost = getUpgradeCost(rolled.rarity, rolled.realm);
    const canUpgrade =
      rarities.indexOf(rolled.rarity) < maxRarityIndex && usedPoints + upgradeCost <= totalPoints;

    const upgradeMastery = (upgradeAsFarAsPossible: boolean) => {
      const newRolled = { ...rolled } as T;
      let pointsUsed = usedPoints;
      let upgraded = false;

      do {
        const rarityIndex = rarities.indexOf(newRolled.rarity);
        const nextUpgradeCost = getUpgradeCost(newRolled.rarity, newRolled.realm);
        if (rarityIndex >= maxRarityIndex || pointsUsed + nextUpgradeCost > totalPoints) {
          break;
        }

        newRolled.usedMasteryPoints += nextUpgradeCost;
        newRolled.rarity = rarities[rarityIndex + 1];
        pointsUsed += nextUpgradeCost;
        upgraded = true;
      } while (upgradeAsFarAsPossible);

      if (!upgraded) {
        return;
      }

      const mastery = [...newMastery];
      mastery[i] = newRolled;
      onUpdateMastery(mastery);
      playSfx('Select');
      dispatch(advanceTutorial(masteryUpgrade));
    };

    const upgradeControls = (
      <>
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            alignSelf: "center",
            width: "48px",
            height: "48px"
          }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {t('Use {upgradeCost} points to increase mastery rarity to {computed_value}', {
                    upgradeCost: upgradeCost,
                    computed_value: rarityToTier[rarities[rarities.indexOf(rolled.rarity) + 1]],
                  })}
                </Typography>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {t('Right-click or Ctrl+Click to upgrade as far as your mastery points allow')}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={masteryUpgrade}>
              <IconButton
                disabled={!canUpgrade}
                onClick={(event) => {
                  upgradeMastery(event.ctrlKey);
                }}
                onContextMenu={(event) => {
                  event.preventDefault();
                  upgradeMastery(true);
                }}
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  width: '48px',
                  height: '48px',
                  color: 'var(--afnm-masteryrolldialog-6-0)',
                }}
                style={cssVariableStyle({
                  '--afnm-masteryrolldialog-6-0':
                    theme.palette.mode === 'dark' ? 'goldenrod' : undefined,
                })}
              >
                <DoubleArrow sx={{ transform: 'rotate(-90deg)' }} />
              </IconButton>
            </TutorialWrapper>
          </GameTooltip>
          <Typography
            style={{
              opacity: canUpgrade ? undefined : 0.5,
            }}
            sx={{
              fontWeight: 600,
              position: "absolute",
              bottom: -5,
              left: "50%",
              transform: 'translate(-50%, 0)',
              pointerEvents: 'none'
            }}>
            {rarities.indexOf(rolled.rarity) >= maxRarityIndex ? '-' : upgradeCost}
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            alignSelf: "center",
            width: "48px",
            height: "48px"
          }}>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography sx={{
                  fontSize: "120%"
                }}>
                  {t(
                    'Reset rarity to {rarityToTier_rolled_rolledRarity} and refund {rolled_usedMasteryPoints} points',
                    {
                      rarityToTier_rolled_rolledRarity: rarityToTier[rolled.rolledRarity],
                      rolled_usedMasteryPoints: rolled.usedMasteryPoints,
                    },
                  )}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={revertMasteryButton}>
              <IconButton
                disabled={rolled.rarity === rolled.rolledRarity}
                onClick={() => {
                  const newRolled = { ...rolled } as T;
                  newRolled.usedMasteryPoints = 0;
                  newRolled.rarity = newRolled.rolledRarity;

                  const mastery = [...newMastery];
                  mastery[i] = newRolled;
                  onUpdateMastery(mastery);
                  playSfx('Failed');
                }}
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  width: '48px',
                  height: '48px',
                  color: 'var(--afnm-masteryrolldialog-14-0)',
                }}
                style={cssVariableStyle({
                  '--afnm-masteryrolldialog-14-0':
                    theme.palette.mode === 'dark' ? 'goldenrod' : undefined,
                })}
              >
                <Undo />
              </IconButton>
            </TutorialWrapper>
          </GameTooltip>
        </Box>
      </>
    );

    if (originalMasteries && i < originalMasteries.length) {
      const reverted = revertMastery[i];
      output.push(
        <Box
          key={'mastery-row-' + i}
          sx={{
            display: 'grid',
            width: '100%',
            pt: 1,
            gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
            ...(tutorial.currentTutorial ? {} : animation),
          }}
        >
          <Box sx={{
            display: "flex"
          }}>{renderMastery(originalMasteries[i], !reverted, -1)}</Box>
          {reverted ? (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography sx={{
                    fontSize: "120%"
                  }}>{t('Replace with new mastery')}</Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                sx={{
                  mx: 1,
                  width: '48px',
                  height: '48px',
                  alignSelf: 'center',
                  color: 'var(--afnm-masteryrolldialog-21-0)',
                }}
                onClick={() => {
                  const newReverted = [...revertMastery];
                  newReverted[i] = false;
                  onUpdateRevert(newReverted);
                  playSfx('Cancel');
                }}
                onMouseEnter={() => playSfx('Hover')}
                style={cssVariableStyle({
                  '--afnm-masteryrolldialog-21-0':
                    theme.palette.mode === 'dark' ? 'goldenrod' : undefined,
                })}
              >
                <FastRewind />
              </IconButton>
            </GameTooltip>
          ) : (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography sx={{
                    fontSize: "120%"
                  }}>{t('Revert to old mastery')}</Typography>
                </GameTooltipBox>
              )}
            >
              <IconButton
                sx={{
                  mx: 1,
                  width: '48px',
                  height: '48px',
                  alignSelf: 'center',
                  color: 'var(--afnm-masteryrolldialog-26-0)',
                }}
                onClick={() => {
                  const newReverted = [...revertMastery];
                  newReverted[i] = true;
                  onUpdateRevert(newReverted);

                  const newRolled = { ...m } as T;
                  newRolled.usedMasteryPoints = 0;
                  newRolled.rarity = newRolled.rolledRarity;

                  const mastery = [...newMastery];
                  mastery[i] = newRolled;
                  onUpdateMastery(mastery);
                  playSfx('Cancel');
                }}
                onMouseEnter={() => playSfx('Hover')}
                style={cssVariableStyle({
                  '--afnm-masteryrolldialog-26-0':
                    theme.palette.mode === 'dark' ? 'goldenrod' : undefined,
                })}
              >
                <FastForward />
              </IconButton>
            </GameTooltip>
          )}
          <Box sx={{
            display: "flex"
          }}>
            {renderMastery(originalMasteries[i], reverted, i, rolled)}
            {!reverted && upgradeControls}
          </Box>
        </Box>,
      );
    } else {
      output.push(
        <Box
          key={'mastery-row-' + i}
          sx={{
            display: 'grid',
            width: '100%',
            pt: 1,
            gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
            ...(tutorial.currentTutorial ? {} : animation),
          }}
        >
          <Box />
          <IconButton
            sx={{
              mx: 1,
              width: '48px',
              height: '48px',
              alignSelf: 'center',
              opacity: 0,
              pointerEvents: 'none',
            }}
          >
            <FastRewind />
          </IconButton>
          <Box sx={{
            display: "flex"
          }}>
            {renderMastery(originalMasteries?.[i] as M, false, i, rolled)}
            {upgradeControls}
          </Box>
        </Box>,
      );
    }
  }

  return (
    <GameDialog id="mastery-roll" showBackdrop removePad title={title} height="90vh">
      <GameFlowBinding flow={() => masteryFlow({ rolls: newMastery, originals: originalMasteries, reverted: revertMastery, totalPoints, maxRealm, getUpgradeCost, commit: (rolls, reverted) => {
        onUpdateMastery(rolls);
        onUpdateRevert(reverted);
        dispatch(advanceTutorial(masteryUpgrade));
        playSfx('Select');
      } })} />
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}>
        {header && (
          <Box
            sx={{
              mt: 3,
              mx: 3
            }}>
            {header}
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            mt: 1
          }}>
          <Box sx={{
            flexGrow: 1
          }} />
          <Typography>{t('Revert')}</Typography>
          <Box sx={{
            flexGrow: 1
          }} />
        </Box>
        <Box
          sx={{
            flex: '1 1 0',
            minHeight: 0,
            overflowX: 'hidden',
            overflowY: 'auto',
          }}
        >
          {output}
        </Box>
        {originalMasteries &&
          originalMasteries.length > 0 &&
          newMastery.length > 0 &&
          originalMasteries.length === newMastery.length && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 1,
                mb: 2
              }}>
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <Typography sx={{
                      fontSize: "120%"
                    }}>
                      {revertMastery.every((r) => r)
                        ? t('Replace all with new masteries')
                        : revertMastery.every((r) => !r)
                          ? t('Revert all to old masteries')
                          : t('Toggle all masteries')}
                    </Typography>
                  </GameTooltipBox>
                )}
              >
                <IconButton
                  onClick={() => {
                    const allReverted = revertMastery.every((r) => r);
                    const newRevertState = !allReverted;

                    const newReverted = revertMastery.map(() => newRevertState);
                    onUpdateRevert(newReverted);

                    if (newRevertState) {
                      const updatedMastery = [...newMastery];
                      for (let i = 0; i < updatedMastery.length; i++) {
                        const newRolled = { ...updatedMastery[i] } as T;
                        newRolled.usedMasteryPoints = 0;
                        newRolled.rarity = newRolled.rolledRarity;
                        updatedMastery[i] = newRolled;
                      }
                      onUpdateMastery(updatedMastery);
                    }

                    playSfx(allReverted ? 'Cancel' : 'Failed');
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{ color: 'var(--afnm-masteryrolldialog-45-0)' }}
                  style={cssVariableStyle({
                    '--afnm-masteryrolldialog-45-0':
                      theme.palette.mode === 'dark' ? 'goldenrod' : undefined,
                  })}
                >
                  {revertMastery.every((r) => r) ? (
                    <FastRewind />
                  ) : revertMastery.every((r) => !r) ? (
                    <FastForward />
                  ) : (
                    <SyncAlt />
                  )}
                </IconButton>
              </GameTooltip>
            </Box>
          )}
        <Typography sx={{
          textAlign: "center"
        }}>
          {t('Remaining mastery points: {calculated_value}', {
            calculated_value: formatMasteryPointsRemaining(totalPoints, usedPoints),
          })}
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            my: 1
          }}>
          <TutorialWrapper elementId={masteryConfirm}>
            <Box sx={{ width: 'fit-content' }}>
              <MasteryConfirmButton
                disabled={usedPoints > totalPoints}
                onClick={() => {
                  onConfirm(newMastery, revertMastery);
                  playSfx('Confirm');
                  dispatch(advanceTutorial(masteryConfirm));
                }}
              />
            </Box>
          </TutorialWrapper>
        </Box>
      </Box>
    </GameDialog>
  );
}
