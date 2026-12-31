import { Avatar, Badge, Box, Typography } from '@mui/material';
import React, { useCallback } from 'react';
import Prando from 'prando';
import { useDispatch } from 'react-redux';
import { BuffTooltip } from '../../../components/tooltip/BuffTooltip';
import { TooltipLine } from '../../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { addBlessing, advanceStage } from '../../../store/slices/soulShardDelveSlice';
import type { AppDispatch } from '../../../store';
import { BlessingStage, SoulShardDelveRunState } from '../../../types/soulShardDelve';
import { usePlayerCombatEntities } from '../../../components/hooks/usePlayerCombatEntities';
import { t } from '../../../util/translation';
import { PortalComponent } from '../../mysticalRegion/PortalComponent';
import { selectDelveBlessingChoices } from '../../../util/delveBlessingChoices';
import { useKeybinding } from '../../../components/hooks/keybinding/useKeybinding';
import { residualBlessings } from '../../../data/mysticalRegion/blessings/attunement';

import blessingPortal from '../../../assets/screens/mysticalRegion/blessingPortal.png';
import { randomInt } from '../../../util/randomInt';

interface Props {
  stage: BlessingStage;
  currentRun: SoulShardDelveRunState;
  stageCount: number;
}

export const DelveBlessingStep: React.FC<Props> = ({ stage, currentRun, stageCount }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();

  const playerEntity = getPlayerCombatEntity();

  const choices = selectDelveBlessingChoices({
    primaryPool: stage.blessingPool,
    fallbackPool: residualBlessings,
    alreadyChosenNames: currentRun.blessings,
    count: stage.count,
    pickIndex: (poolLength) => randomInt(0, poolLength - 1),
  });

  const portalRng = new Prando(currentRun.currentRoomIndex + stageCount);

  // Enter picks the leftmost blessing so farming rewards (where every choice
  // is interchangeable) doesn't require Tabbing into the portal first.
  // Priority 1 matches the dive encounter dialog depth; see DelveCombatStep.
  const pickFirst = useCallback(() => {
    const first = choices[0];
    if (!first) return;
    dispatch(addBlessing(first.buff.name));
    dispatch(advanceStage({ stageCount }));
  }, [choices, dispatch, stageCount]);

  useKeybinding(1, choices.length > 0 ? { Enter: pickFirst } : undefined);

  return (
    <Box
      role="list"
      aria-label={t('Available Blessings')}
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
      {choices.map((blessing) => (
        <Box key={blessing.buff.name} role="listitem" sx={{ flex: '0 0 auto' }}>
          <PortalComponent
            img={blessingPortal}
            rng={portalRng}
            ariaLabel={t('Receive Blessing of {name}', {
              name: t(blessing.buff.displayName ?? blessing.buff.name),
            })}
            onClick={() => {
              dispatch(addBlessing(blessing.buff.name));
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
                        {blessing.stacks}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <Avatar
                    src={blessing.buff.icon}
                    sx={{ background: 'darkgreen', border: '1px outset gold' }}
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
                  {t('Blessing of {name}', {
                    name: t(blessing.buff.displayName ?? blessing.buff.name),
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
                      'You gain <num>{stacks}</num> [[{stacks} | 1 : stack | stacks]] of <name>Blessing of {name}</name>.',
                      {
                        stacks: blessing.stacks,
                        name: t(blessing.buff.displayName ?? blessing.buff.name),
                      },
                    ),
                  )}
                </TooltipLine>
                <BuffTooltip
                  buff={{
                    ...blessing.buff,
                    name: t('Blessing of {name}', {
                      name: t(blessing.buff.displayName ?? blessing.buff.name),
                    }),
                    colour: 'darkgreen',
                    stacks: blessing.stacks,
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
