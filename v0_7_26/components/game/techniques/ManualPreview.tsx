import { Box, Divider, Typography } from '@mui/material';
import React, { ReactElement, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { t } from '../../../util/translation';
import {
  firstManualReplaceItem,
  manualListItem,
  manualReplaceConfirm,
} from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { addNewStyle } from '../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { ManualItem } from '../../../types';
import { buildStyleFromManual } from '../../../util/buildStyleFromManual';
import { Realm, realms, realmToName } from '../../../types/realm';
import { GameDialog } from '../GameDialog';
import { AddManualStance } from './AddManualStance';
import uuid from 'v4-uuid';
import { TechniqueAvatar } from './TechniqueAvatar';

interface ManualPreviewProps {
  manual: ManualItem;
  /** When true, this manual receives the tutorial highlight. Only the first manual in the list
   * should have this set to avoid multiple overlapping tutorial overlays that block all interaction. */
  isTutorialTarget?: boolean;
}
export const ManualPreview: React.FC<ManualPreviewProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player);
  const dispatch = useDispatch<AppDispatch>();

  const { isTutorialTarget } = props;
  const ref = useRef<HTMLDivElement>(null);
  const [clicked, setClicked] = useState<boolean>(false);
  const [replace, setReplacedOpen] = useState<boolean>(false);

  const playerRealmIndex = realms.indexOf(player.player.realm);
  const manualRealmIndex = realms.indexOf(props.manual.realm as Realm);
  const realmLocked = manualRealmIndex > playerRealmIndex;

  const hasUnknownTechniques = props.manual.style.stances.some((stance) =>
    stance.stance.some((name) => !player.player.knownTechniques.find((k) => k.name === name)),
  );

  const combatEntity = getPlayerCombatEntity();
  const techniques: string[] = [];
  const stances = props.manual.style.stances;
  for (const stance of stances) {
    stance.stance.forEach((e) => (!techniques.includes(e) ? techniques.push(e) : ''));
  }

  const createTechniquePreview = (technique: string, index: number): ReactElement => {
    const known = player.player.knownTechniques.find((e) => e.name === technique);
    // Pass `{ name: technique }` when unknown so we still get the real icon/element
    const actual = techniqueFromKnown(known ?? { name: technique });

    return (
      <GameTooltip
        key={index}
        provider={() => (
          <TechniqueTooltip technique={actual} entity={combatEntity} opponent={undefined} />
        )}
      >
        <TechniqueAvatar
          technique={actual}
          entity={combatEntity}
          size="medium"
          showUnknown={!known}
          sx={{ ml: 2, mt: 2 }}
        />
      </GameTooltip>
    );
  };

  const replacePlayerStyle = (manual: ManualItem) => {
    dispatch(addNewStyle(buildStyleFromManual(manual, uuid())));
  };

  return (
    <>
      <TutorialWrapper elementId={manualListItem} enabled={isTutorialTarget}>
        <Box
          sx={{
            width: '100%',
          }}
        >
          <Box
            role="button"
            tabIndex={0}
            ref={ref}
            onClick={() => {
              setClicked(true);
              playSfx('OpenEquip');
              dispatch(advanceTutorial(manualListItem));
            }}
            onMouseEnter={() => playSfx('Hover')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              background: 'rgba(0,0,0,0.15)',
              border: '1px solid rgba(0,0,0,0.2)',
              borderRadius: '4px',
              mt: 2,
              mx: 2,
              px: 2,
              py: 2,
              cursor: 'pointer',

              '&:hover': {
                background: 'rgba(0,0,0,0.1)',
              },
            }}
          >
            <Typography
              sx={{
                fontSize: '150%',
                fontWeight: 600,
                ml: 2,
                mb: 1,
              }}
            >
              {t(props.manual.displayName ?? props.manual.name)}
            </Typography>
            <Box
              sx={{
                display: 'flex',
              }}
            >
              {techniques.map(createTechniquePreview)}
            </Box>
          </Box>
        </Box>
      </TutorialWrapper>
      {clicked && (
        <GameDialog
          id="manual-preview-style-detail"
          onClose={() => setClicked(false)}
          showBackdrop
          width="md"
          height="70vh"
          removePad
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              mt: 5,
              height: '90%',
            }}
          >
            <Box
              sx={{
                flexGrow: 0,
                display: 'flex',
                flexDirection: 'column',
                ml: 5,
                mr: 2,
              }}
            >
              <Typography
                sx={{
                  fontSize: '125%',
                  textAlign: 'center',
                }}
              >
                {t('Techniques', undefined, 'techniques')}
              </Typography>
              <Box sx={{ overflowY: 'auto' }}>
                <Divider orientation="horizontal" variant="fullWidth"></Divider>
                {techniques.map((e, i) => createTechniquePreview(e, i))}
              </Box>
            </Box>
            <Divider orientation="vertical" variant="fullWidth"></Divider>
            <Box
              sx={{
                flexGrow: 10,
                display: 'flex',
                flexDirection: 'column',
                pr: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexGrow: 6,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '200%',
                      textAlign: 'right',
                      fontStyle: 'italic',
                      ml: 3,
                    }}
                  >
                    {t(props.manual.style.displayName ?? props.manual.style.name)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexGrow: 1,
                  }}
                >
                  <TutorialWrapper elementId={firstManualReplaceItem}>
                    <GameButton
                      disabled={realmLocked || hasUnknownTechniques}
                      onClick={() => {
                        (dispatch(advanceTutorial(firstManualReplaceItem)), playSfx('OpenEquip'));
                        setReplacedOpen(true);
                      }}
                    >
                      {realmLocked
                        ? t(`Requires ${realmToName[props.manual.realm]}`)
                        : hasUnknownTechniques
                          ? t('Unknown Techniques')
                          : t('Use Style')}
                    </GameButton>
                  </TutorialWrapper>
                  {replace && (
                    <GameDialog
                      id="manual-preview-replace-confirm"
                      onClose={() => setReplacedOpen(false)}
                      showBackdrop
                      width="sm"
                      height="25vh"
                      removePad
                    >
                      <Box
                        ref={ref}
                        sx={{
                          flexGrow: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          mt: 1,
                          height: '90%',
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '150%',
                            fontWeight: 600,
                            textAlign: 'center',
                          }}
                        >
                          {t('Use this style?')}
                        </Typography>
                        <Box
                          sx={{
                            flexGrow: 1,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: '120%',
                            textAlign: 'center',
                          }}
                        >
                          {t('Requires: {stanceCount} stance(s) ({availableCount} available)', {
                            stanceCount: props.manual.style.stances.length,
                            availableCount:
                              Math.floor(player.player.socialStats.battlesense / 10) + 2,
                          })}
                        </Typography>
                        <TutorialWrapper elementId={manualReplaceConfirm}>
                          <GameButton
                            sx={{ m: 4, mt: 2 }}
                            disabled={
                              player.player.socialStats.battlesense <
                              (props.manual.style.stances.length - 2) * 10
                            }
                            onClick={() => {
                              setReplacedOpen(false);
                              dispatch(advanceTutorial(manualReplaceConfirm));
                              replacePlayerStyle(props.manual);
                              playSfx('Confirm');
                              setClicked(false);
                            }}
                          >
                            <Typography>{t('Confirm')}</Typography>
                          </GameButton>
                        </TutorialWrapper>
                      </Box>
                    </GameDialog>
                  )}
                </Box>
              </Box>
              {props.manual.description && (
                <Typography
                  sx={{
                    fontSize: '95%',
                    fontStyle: 'italic',
                    ml: 3,
                    mr: 3,
                    mb: 2,
                    opacity: 0.7,
                  }}
                >
                  {t(props.manual.description)}
                </Typography>
              )}
              <Box sx={{ overflowY: 'auto' }}>
                {props.manual.style.stances.map((e) => (
                  <AddManualStance manualStance={e}></AddManualStance>
                ))}
              </Box>
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
