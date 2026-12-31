import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography, useTheme } from '@mui/material';
import React, { useContext } from 'react';
import { CraftingTechnique } from '../../types/craftingTechnique';
import { useKeybinding } from '../hooks/keybinding/useKeybinding';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { GameDialogDepthContext } from './GameDialogDepthContext';
import {
  craftingTechniqueTypeToBg,
  craftingConditionToColour,
  craftingConditionToName,
} from '../../types/crafting';
import { WaterDrop } from '@mui/icons-material';
import { getIconStroke } from '../../util/getIconStroke';
import { getKeyShortDisplayName } from '../../types/keybindings';
import { useKeybindings } from '../contexts/keybindings/KeybindingsContext';
import { t } from '../../util/translation';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';

interface CraftingActionComponentProps {
  technique: CraftingTechnique;
  overridePoolCost?: number;
  overrideStabilityCost?: number;
  successChance: number;
  canUse?: boolean;
  onClick?: (technique: CraftingTechnique) => void;
  flipPad?: boolean;
  keybinding?: number;
  highlight?: boolean;
  lowlight?: boolean;
  compact?: boolean;
  controllerDefault?: boolean;
  controllerKey?: string;
  controllerSlot?: string;
  controllerConfirmLabel?: string;
  actionRef?: React.Ref<HTMLDivElement>;
  /** When true, render a 'max' label over the action (the buff it would
   *  create is already at maxStacks, so the action has no effect). */
  atMaxStacks?: boolean;
}

const CraftingActionComponent: React.FC<CraftingActionComponentProps> = ({
  technique,
  overridePoolCost,
  overrideStabilityCost,
  successChance,
  canUse,
  onClick,
  flipPad,
  keybinding,
  highlight,
  lowlight,
  compact,
  controllerDefault,
  controllerKey,
  controllerSlot,
  controllerConfirmLabel,
  actionRef,
  atMaxStacks,
}) => {
  const vfxContext = useContext(VfxContext);
  const theme = useTheme();
  const { bindings } = useKeybindings();

  // Inherit the enclosing GameDialog's depth so the action shortcut shares an
  // integer priority with the dialog's Escape scope. Without this, the strict
  // priority filter would drop this scope (priority 0.1) and the player would
  // have to click actions manually instead of pressing their number keys.
  // In the bare CraftingScreen (no enclosing dialog) fall back to priority 0
  // so the shortcut shares an integer priority with the screen's Escape scope.
  const dialogDepth = useContext(GameDialogDepthContext)?.depth;

  const poolCost = overridePoolCost !== undefined ? overridePoolCost : technique.poolCost;
  const stabilityCost =
    overrideStabilityCost !== undefined ? overrideStabilityCost : technique.stabilityCost;

  const binding =
    canUse && keybinding !== undefined && onClick
      ? { [keybinding]: () => onClick(technique) }
      : undefined;

  useKeybinding(dialogDepth !== undefined ? dialogDepth : 0, binding, false, 'crafting');

  const keyBindingDisplay =
    keybinding !== undefined
      ? getKeyShortDisplayName(bindings[`craftingAction${keybinding}` as keyof typeof bindings])
      : undefined;

  const size = compact ? '55px' : '75px';
  const margin = compact ? 0.5 : 1;

  // Suppress the requirement label when the coloured creation label already
  // names the same buff.
  const createdBuff = technique.effects.find((e) => e.kind === 'createBuff')?.buff;
  const requirementDuplicatesCreatedBuff =
    technique.showCreatesBuff &&
    technique.buffRequirement?.buff !== undefined &&
    createdBuff === technique.buffRequirement.buff;

  return (
    <Box
      ref={actionRef}
      role="button"
      aria-disabled={!canUse || !onClick}
      tabIndex={canUse ? 0 : undefined}
      aria-label={t(technique.displayName ?? technique.name)}
      data-controller-default={controllerDefault ? 'true' : undefined}
      data-controller-key={controllerKey}
      data-controller-slot={controllerSlot}
      data-controller-confirm-label={controllerConfirmLabel}
      onClick={() => {
        if (canUse) {
          onClick?.(technique);
        }
      }}
      style={cssVariableStyle({
        '--afnm-craftingactioncomponent-0-0': atMaxStacks
          ? '5px outset #c62828'
          : highlight
            ? '5px outset #00ff6a'
            : '5px outset gold',
        '--afnm-craftingactioncomponent-0-1': atMaxStacks
          ? '5px outset #c62828'
          : highlight
            ? '5px outset #00ff6a'
            : canUse
              ? '5px outset goldenrod'
              : undefined,
        cursor: canUse ? 'pointer' : undefined,
        background: craftingTechniqueTypeToBg[technique.type],
        outline: highlight ? '3px outset green' : undefined,
        filter: highlight ? 'brightness(1.1)' : lowlight ? 'saturate(0.8)' : undefined,
        width: size,
        height: size,
      })}
      sx={{
        ml: margin,
        mt: flipPad ? 0 : margin,
        mb: flipPad ? margin : 0,
        position: 'relative',
        borderRadius: '5px',
        border: 'var(--afnm-craftingactioncomponent-0-0)',

        '&:hover': {
          border: 'var(--afnm-craftingactioncomponent-0-1, 5px outset gold)',
        },
        'html[data-controller-active="true"] &&&&[data-controller-focus="true"]': {
          borderColor: '#ffe28a',
          borderStyle: 'solid',
          boxShadow: '0 0 0 2px #22170b, 0 0 0 5px #f0cd70, 0 0 18px 4px #e8b64799 !important',
        },
      }}
    >
      {!vfxContext.accessibilityMode && (
        <>
          {technique.justClicked && (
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
            style={{
              filter: canUse === false ? 'saturate(0.5) brightness(0.5)' : undefined,
            }}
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
          {keyBindingDisplay !== undefined && (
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
              {t(keyBindingDisplay)}
            </Typography>
          )}
          {technique.dropletCost !== undefined && technique.dropletCost > 0 && (
            <Box
              component="span"
              sx={{
                display: 'flex',
                alignItems: 'center',
                mb: '-2px',
              }}
            >
              <WaterDrop
                sx={{
                  color: 'gold',
                  strokeWidth: '1px',
                  width: '14px',
                  height: '14px',
                }}
                style={{
                  stroke: getIconStroke(theme),
                }}
              />
              <Typography
                component="span"
                sx={{
                  color: 'white',
                  lineHeight: '20px',
                  fontSize: '95%',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {technique.dropletCost}
              </Typography>
            </Box>
          )}
          <Box
            sx={{
              position: 'relative',
              flex: 1,
              minWidth: 0,
              height: '20px',
            }}
          >
            <ResponsiveTypography
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                whiteSpace: 'nowrap',
              }}
            >
              {technique.conditionRequirement !== undefined && (
                <Typography
                  component="span"
                  style={{
                    color: craftingConditionToColour[technique.conditionRequirement],
                  }}
                  sx={{
                    lineHeight: '20px',
                    mb: '-2px',
                    fontSize: '75%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(
                    craftingConditionToName[technique.conditionRequirement],
                    {},
                    'craftingCondition',
                  )}
                </Typography>
              )}
              {technique.buffCost && (
                <Typography
                  component="span"
                  sx={{
                    color: 'white',
                    lineHeight: '20px',
                    mb: '-2px',
                    fontSize: '95%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(technique.buffCost.buff.displayName ?? technique.buffCost.buff.name)}
                </Typography>
              )}
              {technique.showCreatesBuff && (
                <Box
                  component="span"
                  sx={{
                    display: 'flex',
                    mb: '-2px',
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      lineHeight: '20px',
                      color: 'rgba(253, 255, 156, 1)',
                      fontSize: '95%',
                      alignSelf: 'center',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t(
                      technique.effects.find((e) => e.kind === 'createBuff')?.buff.displayName ??
                        technique.effects.find((e) => e.kind === 'createBuff')?.buff.name ??
                        '',
                    )}
                  </Typography>
                </Box>
              )}
              {technique.toxicityCost && (
                <Typography
                  component="span"
                  sx={{
                    color: 'lime',
                    lineHeight: '20px',
                    mb: '-2px',
                    fontSize: '95%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {technique.toxicityCost}
                </Typography>
              )}
              {technique.buffRequirement && !requirementDuplicatesCreatedBuff && (
                <Typography
                  component="span"
                  sx={{
                    color: 'white',
                    lineHeight: '20px',
                    mb: '-2px',
                    fontSize: '95%',

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t(
                    technique.buffRequirement.buff.displayName ??
                      technique.buffRequirement.buff.name,
                  )}
                </Typography>
              )}
            </ResponsiveTypography>
          </Box>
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
          {poolCost > 0 && (
            <Typography
              sx={{
                lineHeight: '20px',
                mb: '-2px',
                color: '#ff99f3',
                fontSize: '105%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {poolCost}
            </Typography>
          )}
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          {stabilityCost > 0 && (
            <Typography
              sx={{
                lineHeight: '20px',
                mb: '-2px',
                color: '#f5ff99',
                fontSize: '105%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {stabilityCost}
            </Typography>
          )}
        </Box>
      </Box>
      {technique.currentCooldown > 0 && technique.currentCooldown < 99 && (
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              color: 'white',
              textAlign: 'center',
              fontWeight: 600,
              fontSize: '400%',
              mt: '10px',
              textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            }}
          >
            {technique.currentCooldown}
          </Typography>
        </Box>
      )}
      {atMaxStacks && (
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Typography
            style={{
              fontSize: compact ? '180%' : '220%',
            }}
            sx={{
              textAlign: 'center',
              fontWeight: 600,
              color: '#ff6b6b',
              textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            }}
          >
            {t('MAX')}
          </Typography>
        </Box>
      )}
      <Box
        style={cssVariableStyle({
          '--afnm-craftingactioncomponent-26-0': canUse === false ? 'rgba(0,0,0,0.4)' : undefined,
          '--afnm-craftingactioncomponent-26-1': canUse ? 'rgba(0,0,0,0.1)' : undefined,
        })}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          background: 'var(--afnm-craftingactioncomponent-26-0)',

          '&:hover': {
            background: 'var(--afnm-craftingactioncomponent-26-1)',
          },
        }}
      />
      {successChance < 1 && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            maxWidth: '100%',
            display: 'flex',
            justifyContent: 'flex-end',
            pt: '5px',
            pl: '14px',
            pr: '3px',
            pointerEvents: 'none',

            background:
              'linear-gradient(to left, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.6) 55%, transparent 100%)',
          }}
        >
          <Typography
            sx={{
              fontSize: '80%',
              lineHeight: '10px',
              color: '#f4d4ff',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t('{value}%', { value: Math.round(successChance * 100) })}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(CraftingActionComponent);
