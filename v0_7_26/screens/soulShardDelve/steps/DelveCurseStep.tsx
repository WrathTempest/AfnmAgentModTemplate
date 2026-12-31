import { Avatar, Badge, Box, Typography } from '@mui/material';
import React, { useCallback } from 'react';
import Prando from 'prando';
import { useDispatch } from 'react-redux';
import { BuffTooltip } from '../../../components/tooltip/BuffTooltip';
import { TooltipLine } from '../../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { addCurse, advanceStage } from '../../../store/slices/soulShardDelveSlice';
import type { AppDispatch } from '../../../store';
import { CurseStage, SoulShardDelveRunState } from '../../../types/soulShardDelve';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { t } from '../../../util/translation';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';
import { selectDelveBlessingChoices } from '../../../util/delveBlessingChoices';
import { useKeybinding } from '../../../components/hooks/keybinding/useKeybinding';
import { residualBlessings } from '../../../data/mysticalRegion/blessings/attunement';

import cursePortal from '../../../assets/screens/mysticalRegion/cursePortal.png';
import { randomInt } from '../../../util/randomInt';

interface Props {
  stage: CurseStage;
  currentRun: SoulShardDelveRunState;
  stageCount: number;
}

export const DelveCurseStep: React.FC<Props> = ({ stage, currentRun, stageCount }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();
  const portalRng = new Prando(currentRun.currentRoomIndex + currentRun.currentStageIndex);

  const playerEntity = getPlayerCombatEntity();

  const choices = selectDelveBlessingChoices({
    primaryPool: stage.cursePool,
    fallbackPool: residualBlessings,
    alreadyChosenNames: currentRun.curses,
    count: stage.count,
    pickIndex: (poolLength) => randomInt(0, poolLength - 1),
  });

  // Enter picks the leftmost curse so farming doesn't require Tabbing into a
  // portal before pressing it. Priority 1 matches the dive encounter dialog
  // depth; see DelveCombatStep.
  const pickFirst = useCallback(() => {
    const first = choices[0];
    if (!first) return;
    dispatch(addCurse(first.buff.name));
    dispatch(advanceStage({ stageCount }));
  }, [choices, dispatch, stageCount]);

  useKeybinding(1, choices.length > 0 ? { Enter: pickFirst } : undefined);

  return (
    <Box
      role="list"
      aria-label={t('Available Curses')}
      tabIndex={0}
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '60px',
        flexGrow: 1,
        width: '100%',
        minWidth: 0,
        overflowX: 'auto',
        overflowY: 'hidden',
        px: 6,

        maskImage:
          'linear-gradient(to right, transparent 0, #000 48px, #000 calc(100% - 48px), transparent 100%)',

        WebkitMaskImage:
          'linear-gradient(to right, transparent 0, #000 48px, #000 calc(100% - 48px), transparent 100%)',
      }}
    >
      {choices.map((curse) => (
        <Box key={curse.buff.name} role="listitem" sx={{ flex: '0 0 auto' }}>
          <PortalComponent
            img={cursePortal}
            rng={portalRng}
            ariaLabel={t('Accept Curse of {name}', {
              name: t(curse.buff.displayName ?? curse.buff.name),
            })}
            onClick={() => {
              dispatch(addCurse(curse.buff.name));
              dispatch(advanceStage({ stageCount }));
            }}
            footer={
              <>
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        width: '16px',
                        height: '16px',
                        background: 'black',
                        color: 'white',
                        borderRadius: '50%',
                        p: 0.25,
                        marginTop: '-15px',
                        marginRight: '25px',
                      }}
                    >
                      <Typography
                        sx={{
                          textAlign: 'center',
                          fontSize: '90%',
                        }}
                      >
                        {curse.stacks}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <Avatar
                    src={curse.buff.icon}
                    sx={{ background: 'darkred', border: '1px outset gold' }}
                  />
                </Badge>
                <Typography
                  sx={{
                    color: 'white',
                    textAlign: 'center',
                    alignSelf: 'center',
                    ml: 1,
                  }}
                >
                  {t('Curse of {name}', {
                    name: t(curse.buff.displayName ?? curse.buff.name),
                  })}
                </Typography>
              </>
            }
            tooltip={
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <TooltipLine>
                  {parseTooltipLine(
                    t(
                      'Enemies gain <num>{stacks}</num> [[{stacks} | 1 : stack | stacks]] of <name>Curse of {name}</name>.',
                      {
                        stacks: curse.stacks,
                        name: t(curse.buff.displayName ?? curse.buff.name),
                      },
                    ),
                  )}
                </TooltipLine>
                <BuffTooltip
                  buff={{
                    ...curse.buff,
                    displayName: t('Curse of {name}', {
                      name: t(curse.buff.displayName ?? curse.buff.name),
                    }),
                    colour: 'darkred',
                    stacks: curse.stacks,
                  }}
                  isAux
                  entity={playerEntity}
                />
              </Box>
            }
          />
        </Box>
      ))}
    </Box>
  );
};
