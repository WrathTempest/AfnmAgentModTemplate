import { cssVariableStyle } from '../../util/inlineStyles';
import { Close } from '@mui/icons-material';
import { Box, Popover, Typography } from '@mui/material';
import React, { ReactNode, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { firstPill, pillSlot } from '../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../store';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { addItem, removeItem } from '../../store/slices/inventorySlice';
import { advanceTutorial } from '../../store/slices/tutorialSlice';
import { BreakthroughState } from '../../types/breakthrough';
import { Item, ItemDesc } from '../../types/item';
import { rarityToColour } from '../../types/rarity';
import { realmToTier } from '../../types/realm';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFullItem } from '../../util/getFullItem';
import { getItemKey } from '../../util/itemMatching';
import { createBreakthroughSlotCrosshatch } from '../../util/crosshatchPatterns';
import { t } from '../../util/translation';
import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { mechanics } from '../../mcp/gameMechanics';

const EmptySlot: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const playSfx = usePlaySfx();
  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Clear slot')}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        aria-label={t('Clear slot')}
        tabIndex={0}
        onClick={onClick}
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          width: '75px',
          height: '75px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          mt: 1,
          ml: 1,
          cursor: 'pointer',
          border: '5px outset darkgrey',
          background: 'rgb(50,50,50)',

          '&:hover': {
            background: 'rgb(70,70,70)',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Close sx={{ width: '75px', height: '75px', color: 'grey' }} />
        </Box>
      </Box>
    </GameTooltip>
  );
};
interface BreakthroughSlotProps {
  title: string;
  slotIndex?: number;
  valid: Item[];
  currentSelector: (state: BreakthroughState) => ItemDesc | undefined;
  equipTransform: (state: BreakthroughState, item: Item | undefined) => void;
  size: number;
  borderStyle?: 'solid' | 'outset';
  borderThickness?: number;
  textCol?: string;
  tooltipProvider?: () => ReactNode;
  disabled?: boolean;
}

export const BreakthroughSlot: React.FC<BreakthroughSlotProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const currentDesc = props.currentSelector(breakthrough);
  const current = currentDesc ? getFullItem(currentDesc) : undefined;
  const dispatch = useDispatch<AppDispatch>();

  const [showPicker, setShowPicker] = useState<boolean>(false);
  const ref = useRef(null);

  const equip = (item: Item | undefined) => {
    setShowPicker(false);
    if (current) dispatch(addItem({ ...current, stacks: 1 }));
    if (item) dispatch(removeItem({ ...item, stacks: 1 }));
    const next = { ...breakthrough };
    props.equipTransform(next, item);
    dispatch(updateBreakthrough(next));
    playSfx(item ? 'BreakthroughItemSet' : 'BreakthroughItemRemove');
    if (item) dispatch(advanceTutorial(firstPill));
  };
  const slotTitle = props.slotIndex === undefined ? props.title : `Meridian Needle ${props.slotIndex + 1}`;
  const flow = () => props.disabled ? undefined : defineGameFlow(z.object({ item: z.string().nullable() }).strict(), {
    name: `cultivation_slot_${slotTitle}`,
    description: 'Equip a valid item variant directly into this cultivation slot, or use null to clear it. Returns the old item and consumes the replacement through the normal slot handler.',
    priority: 0,
    state: { title: slotTitle, slotIndex: props.slotIndex, current: currentDesc },
    options: props.valid.map((item) => ({ id: getItemKey(item), name: item.name, kind: item.kind, realm: item.realm, rarity: item.rarity, quantity: item.stacks })),
    optionDetails: (option) => {
      const item = props.valid.find((entry) => getItemKey(entry) === option.id);
      return item ? { mechanics: mechanics(item) } : {};
    },
    plan: ({ item }) => {
      const selected = item === null ? undefined : props.valid.find((entry) => getItemKey(entry) === item);
      if (item !== null && !selected) throw new Error('Item unavailable for this cultivation slot.');
      return { summary: { slot: slotTitle, item }, commit: () => equip(selected) };
    },
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <GameFlowBinding flow={flow} />
      <Typography
        style={{
          opacity: props.disabled ? 0.5 : 1,
          color: props.textCol ?? 'white',
        }}
        sx={{
          textAlign: 'center',
          fontSize: '110%',
          lineHeight: '17px',
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          zIndex: 1,
          transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {t(props.title)}
      </Typography>
      <TutorialWrapper elementId={pillSlot}>
        <Box
          style={{
            width: `${props.size}px`,
            height: `${props.size}px`,
          }}
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          {current || props.valid.length === 0 || props.disabled ? null : (
            <Box
              style={{
                border: `${props.borderThickness ?? 3}px ${props.borderStyle ?? 'solid'} white`,
              }}
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                pointerEvents: 'none',
                borderRadius: '50%',
                background: 'radial-gradient(rgb(50,50,50), rgb(100,100,100))',
                animation: 'slotpulse 2s linear infinite',

                '@keyframes slotpulse': {
                  '0%': {
                    transform: 'scale3d(1,1,1)',
                    opacity: 0.6,
                  },
                  '100%': {
                    transform: 'scale3d(2,2,1)',
                    opacity: 0,
                  },
                },
              }}
            />
          )}
          <GameTooltip provider={props.tooltipProvider ?? (() => <></>)}>
            <Box>
              <Box
                role="button"
                aria-label={t('{title} slot', { title: props.title })}
                ref={ref}
                onClick={() => {
                  if (props.disabled) return;
                  setShowPicker(true);
                  playSfx('OpenEquip');
                  dispatch(advanceTutorial(pillSlot));
                }}
                onMouseEnter={() => !props.disabled && playSfx('Hover')}
                style={cssVariableStyle({
                  '--afnm-selector-breakthroughslot-13-0': current ? '#ffd700' : 'goldenrod',
                  '--afnm-selector-breakthroughslot-13-1': current
                    ? undefined
                    : 'radial-gradient(rgb(25,25,25), rgb(70,70,70))',
                  '--afnm-selector-breakthroughslot-13-2': `
                      inset 0 2px 4px rgba(0, 0, 0, 0.2),
                      inset 0 -2px 4px rgba(0, 0, 0, 0.4),
                      0 4px 8px rgba(0, 0, 0, 0.4),
                      0 0 20px ${current ? `${rarityToColour[current.rarity]}66` : 'rgba(255, 255, 255, 0.4)'}
                    `,
                  '--afnm-selector-breakthroughslot-13-3': `
                      inset 0 1px 0 ${current ? `${rarityToColour[current.rarity]}33` : 'rgba(255, 255, 255, 0.2)'},
                      inset 0 -1px 0 rgba(0, 0, 0, 0.6),
                      0 1px 2px rgba(0, 0, 0, 0.4),
                      0 0 8px ${current ? `${rarityToColour[current.rarity]}22` : 'rgba(255, 255, 255, 0.2)'}
                    `,
                  ...cssVariableStyle({
                    cursor: props.disabled ? 'default' : 'pointer',
                    border: current
                      ? `2px outset gold`
                      : props.disabled
                        ? `2px outset rgba(100, 100, 100, 0.5)`
                        : `2px outset rgba(255, 255, 255, 0.8)`,
                    '--afnm-cascade-breakthroughslot-13-0': current
                      ? `radial-gradient(circle, ${rarityToColour[current.rarity]} 0%, ${rarityToColour[current.rarity]} 30%,  ${rarityToColour[current.rarity]}22 100%)`
                      : props.disabled
                        ? 'radial-gradient(rgb(20,20,20), rgb(50,50,50))'
                        : 'radial-gradient(rgb(30,30,30), rgb(100,100,100))',
                    opacity: props.disabled ? 0.5 : 1,
                    '--afnm-cascade-breakthroughslot-13-1': `
                    inset 0 2px 4px rgba(0, 0, 0, 0.3),
                    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                    0 2px 4px rgba(0, 0, 0, 0.3),
                    0 0 12px ${current ? `${rarityToColour[current.rarity]}33` : 'rgba(255, 255, 255, 0.15)'}
                  `,
                  }),
                })}
                data-afnm-breakthroughslot-style-14-0={props.disabled ? 'true' : 'false'}
                data-afnm-breakthroughslot-style-14-1={props.disabled ? 'true' : 'false'}
                sx={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  display: 'flex',
                  borderRadius: '50%',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',

                  '&:where([data-afnm-breakthroughslot-style-14-0="false"]):hover': {
                    borderColor: 'var(--afnm-selector-breakthroughslot-13-0)',
                    background: 'var(--afnm-selector-breakthroughslot-13-1)',
                    boxShadow: 'var(--afnm-selector-breakthroughslot-13-2)',
                  },

                  '&:where([data-afnm-breakthroughslot-style-14-1="false"]):active': {
                    boxShadow: 'var(--afnm-selector-breakthroughslot-13-3)',
                  },

                  background: 'var(--afnm-cascade-breakthroughslot-13-0)',
                  boxShadow: 'var(--afnm-cascade-breakthroughslot-13-1)',
                }}
              >
                {/* Faint rarity color fill for whole circle */}
                {current && (
                  <Box
                    style={{
                      background: `${rarityToColour[current.rarity]}11`,
                    }}
                    sx={{
                      position: 'absolute',
                      top: '0',
                      left: '0',
                      right: '0',
                      bottom: '0',
                      pointerEvents: 'none',
                      borderRadius: '50%',
                      zIndex: 9,
                    }}
                  />
                )}
                {/* Crosshatch overlay - positioned absolutely to not interfere with flex */}
                <Box
                  style={{
                    background: createBreakthroughSlotCrosshatch(
                      current
                        ? rarityToColour[current.rarity]
                            .replace('#', '')
                            .match(/.{2}/g)
                            ?.map((hex) => parseInt(hex, 16))
                            .join(', ') || null
                        : null,
                      0.2,
                    ),
                  }}
                  sx={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    right: '0',
                    bottom: '0',
                    pointerEvents: 'none',
                    borderRadius: '50%',

                    mask: `
                      radial-gradient(
                        ellipse at center,
                        transparent 0%,
                        transparent 30%,
                        black 70%,
                        black 100%
                      )
                    `,

                    WebkitMask: `
                      radial-gradient(
                        ellipse at center,
                        transparent 0%,
                        transparent 30%,
                        black 70%,
                        black 100%
                      )
                    `,

                    zIndex: 10,
                  }}
                />
                {/* Inner border overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: '3px',
                    left: '3px',
                    right: '3px',
                    bottom: '3px',
                    pointerEvents: 'none',
                    borderRadius: '50%',
                    border: `1px solid rgba(212, 175, 55, 0.6)`,
                    zIndex: 11,
                  }}
                />
                <Box
                  sx={{
                    flexGrow: 1,
                    position: 'relative',
                    background: 'radial-gradient(rgb(30,30,30), rgb(100,100,100))',
                    borderRadius: '50%',
                  }}
                >
                  {current && (
                    <>
                      <Box
                        component="img"
                        src={current.icon}
                        sx={{
                          position: 'absolute',
                          width: '100%',
                          height: '100%',
                          top: 0,
                          left: 0,
                          pointerEvents: 'none',
                        }}
                      />
                      {current.enchantment && (
                        <Box
                          style={{
                            background: rarityToColour[current.enchantment.rarity],
                          }}
                          sx={{
                            position: 'absolute',
                            right: '10px',
                            top: '10px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: '1px outset black',
                            alignSelf: 'center',
                          }}
                        >
                          <Typography
                            sx={{
                              color: 'gold',
                              textAlign: 'center',
                              mb: '-3px',
                              fontSize: '70%',

                              textShadow:
                                '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                            }}
                          >
                            {t(realmToTier[current.enchantment.realm])}
                          </Typography>
                        </Box>
                      )}
                    </>
                  )}
                </Box>
              </Box>
            </Box>
          </GameTooltip>
          {showPicker && (
            <Popover
              anchorEl={ref.current}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              open={true}
              onClose={() => setShowPicker(false)}
            >
              <GameFlowBinding flow={flow} />
              <Box
                sx={{
                  pb: 1,
                  pr: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                  }}
                >
                  {current && (
                    <EmptySlot
                      onClick={() => equip(undefined)}
                    />
                  )}
                  {props.valid.map((e, index) => (
                    <GameTooltip
                      key={getItemKey(e)}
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
                      <TutorialWrapper elementId={firstPill}>
                        <Box
                          sx={{
                            mt: 1,
                            ml: 1,
                          }}
                        >
                          <ItemComponent
                            item={e}
                            equipped={false}
                            controllerDefault={index === 0}
                            onClick={() => equip(e)}
                          />
                        </Box>
                      </TutorialWrapper>
                    </GameTooltip>
                  ))}
                </Box>
              </Box>
            </Popover>
          )}
        </Box>
      </TutorialWrapper>
    </Box>
  );
};
