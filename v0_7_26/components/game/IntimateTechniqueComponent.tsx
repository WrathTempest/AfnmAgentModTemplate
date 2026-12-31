import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  activityMasteries,
  masteredIntimateTechnique,
} from '../../util/activityMastery';
import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useState, useContext } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import {
  IntimateTechnique,
  IntimateTechniqueType,
  IntimateResource,
} from '../../types/dualCultivation';
import { GameTooltip } from '../tooltip/GameTooltip';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { IntimateTechniqueTooltip } from '../tooltip/IntimateTechniqueTooltip';
import { dualCultivationResourceInfo } from '../../data/dualCultivation/resources';
import { t } from '../../util/translation';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';

interface IntimateTechniqueComponentProps {
  technique: IntimateTechnique;
  energy: number;
  resources: Record<IntimateResource, number>;
  typeMultiplier: number;
  satisfactionMultiplier?: number;
  onClick?: () => void;
  onInspect?: () => void;
  masteryBuffs?: IntimateTechnique['masteryBuffs'];
  keybinding?: string;
  lastUsed?: boolean;
  controllerDefault?: boolean;
}

const techniqueTypeToBg: Record<IntimateTechniqueType, string> = {
  rough: 'radial-gradient(#ff6b6b 50%, #c44d56)',
  tender: 'radial-gradient(#4ecdc4 50%, #45b7aa)',
  passionate: 'radial-gradient(#ff9ff3 50%, #f368e0)',
};

const resourceToColor: Record<IntimateResource, string> = {
  pain: '#ff6b6b',
  harmony: '#4ecdc4',
  excitement: '#ff9ff3',
  rhythm: '#feca57',
};

export const IntimateTechniqueComponent: React.FC<
  IntimateTechniqueComponentProps
> = ({
  technique: baseTechnique,
  energy,
  resources,
  typeMultiplier,
  satisfactionMultiplier = 1,
  onClick,
  onInspect,
  masteryBuffs,
  keybinding,
  lastUsed,
  controllerDefault,
}) => {
  const [justClicked, setJustClicked] = useState<boolean>(false);
  const vfxContext = useContext(VfxContext);

  const player = useSelector((state: RootState) => state.player.player);
  const technique = masteredIntimateTechnique(
    baseTechnique,
    activityMasteries(player, baseTechnique),
    undefined,
    masteryBuffs,
  );
  const adjustedEnergyCost = Math.floor(
    technique.energyCost * (1 - Math.min(0.5, resources.rhythm * 0.1)),
  );

  let satisfaction = technique.effects.find((e) => e.kind === 'satisfaction')?.amount ?? 0;
  if (satisfaction) {
    satisfaction *= 1 + typeMultiplier;
    if (resources.excitement > 0) {
      satisfaction += satisfaction * resources.excitement * 0.1;
    }

    if (satisfaction > 0) {
      satisfaction *= satisfactionMultiplier;
    }

    satisfaction = Math.floor(satisfaction);
  }

  const canUse =
    !lastUsed &&
    energy >= adjustedEnergyCost &&
    (!technique.resourceCosts ||
      technique.resourceCosts.every((cost) => resources[cost.resource] >= cost.amount));

  useKeybinding(
    0,
    canUse && keybinding && onClick ? { [keybinding]: onClick } : undefined,
    false,
    'dialog',
  );

  const interactive = Boolean(onInspect || (canUse && onClick));
  const handleClick = () => {
    if (canUse && onClick) {
      onClick();
      setJustClicked(true);
      setTimeout(() => {
        setJustClicked(false);
      }, 250);
    }
  };

  return (
    <>
    <GameFlowBinding flow={() => !onClick ? undefined : defineGameFlow(z.object({}).strict(), {
      name: `dual_cultivation_${technique.name}`, description: 'Use this available technique once. Inspect its adjusted cost and effects before acting.', priority: 0,
      state: { energy, resources, canUse, energyCost: adjustedEnergyCost, resourceCosts: technique.resourceCosts, satisfaction },
      options: [{ id: technique.name, effects: technique.effects }],
      plan: () => {
        if (!canUse) throw new Error('Technique unavailable.');
        return { summary: { technique: technique.name, energyCost: adjustedEnergyCost }, commit: handleClick };
      },
    })} />
    <GameTooltip
      provider={() => (
        <IntimateTechniqueTooltip
          technique={technique}
          resources={resources}
          typeMultiplier={typeMultiplier}
          satisfactionMultiplier={satisfactionMultiplier}
        />
      )}
    >
      <Box
        role="button"
        aria-label={t(technique.name)}
        aria-disabled={!interactive}
        data-controller-default={controllerDefault ? 'true' : undefined}
        tabIndex={0}
        onClick={onInspect ?? handleClick}
        style={{
          cursor: interactive ? 'pointer' : undefined,
          background: techniqueTypeToBg[technique.type],
        }}
        sx={{
          width: '75px',
          height: '75px',
          ml: 1,
          mt: 1,
          position: 'relative',
          borderRadius: '5px',
          border: '5px outset gold',

          '&[aria-disabled="false"]:hover': {
            borderColor: 'goldenrod',
          },
        }}
      >
        {!vfxContext.accessibilityMode && (
          <>
            {justClicked && (
              <Box
                component="img"
                src={technique.icon}
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  top: 0,
                  left: 0,
                  pointerEvents: 'none',
                  animation: 'clickGrow 0.25s linear',

                  '@keyframes clickGrow': {
                    '0%': {
                      transform: 'scale3d(1,1,1)',
                      opacity: 1,
                    },
                    '100%': {
                      transform: 'scale3d(1.5,1.5,1)',
                      opacity: 0,
                    },
                  },
                }}
              />
            )}

            <Box
              component="img"
              src={technique.icon}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              px: '3px',
              background: 'rgba(0,0,0,0.3)',
            }}
          >
            {keybinding && (
              <Typography
                sx={{
                  color: 'white',
                  lineHeight: '20px',
                  mt: '-2px',
                  ml: '-3px',
                  mr: '3px',
                  fontSize: '70%',
                  opacity: 0.7,
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {keybinding}
              </Typography>
            )}
            {technique.resourceCosts?.map((cost) => (
              <Box
                key={cost.resource}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  ml: 0.5,
                }}
              >
                <Typography
                  style={{
                    color:
                      resources[cost.resource] >= cost.amount
                        ? resourceToColor[cost.resource]
                        : 'red',
                  }}
                  sx={{
                    lineHeight: '20px',
                    mb: '-2px',
                    fontSize: '105%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {cost.amount}
                </Typography>
                <Avatar
                  src={dualCultivationResourceInfo[cost.resource].icon}
                  sx={{ width: '15px', height: '15px', ml: '2px' }}
                />
              </Box>
            ))}
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                color: 'white',
                lineHeight: '20px',
                mb: '-2px',
                fontSize: '75%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {technique.type.charAt(0).toUpperCase()}
            </Typography>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            sx={{
              display: 'flex',
              px: '5px',
              background: 'rgba(0,0,0,0.3)',
            }}
          >
            <Typography
              sx={{
                color: 'lime',
                lineHeight: '20px',
                mb: '-2px',
                fontSize: '105%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {adjustedEnergyCost}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {satisfaction > 0 && (
              <Typography
                sx={{
                  color: 'pink',
                  lineHeight: '20px',
                  mb: '-2px',
                  fontSize: '105%',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {satisfaction}
              </Typography>
            )}
          </Box>
        </Box>

        <Box
          style={cssVariableStyle({
            '--afnm-intimatetechniquecomponent-18-0': !canUse && !onInspect ? 'rgba(0,0,0,0.4)' : undefined,
            '--afnm-intimatetechniquecomponent-18-1':
              interactive ? 'rgba(0,0,0,0.1)' : undefined,
          })}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: 'var(--afnm-intimatetechniquecomponent-18-0)',

            '&:hover': {
              background:
                'var(--afnm-intimatetechniquecomponent-18-1, var(--afnm-intimatetechniquecomponent-18-0, transparent))',
            },
          }}
        />
      </Box>
    </GameTooltip>
    </>
  );
};

export default React.memo(IntimateTechniqueComponent);
