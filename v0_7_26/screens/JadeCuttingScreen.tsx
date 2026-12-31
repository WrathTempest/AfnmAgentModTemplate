import { addMetric } from '../util/playerMetrics';
import { cssVariableStyle, inlineCssLength } from '../util/inlineStyles';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion } from 'motion/react';
import BackgroundImage from '../components/mui/BackgroundImage';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { getIconStroke } from '../util/getIconStroke';
import { locationMap } from '../data/locations/locations';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import PlayerComponent from '../components/game/PlayerComponent';
import { ModUISlot } from '../mod/ModUISlot';

import {
  buyStone,
  cleanupStoneCutting,
  endTurn,
  spendStonePower,
  unveilStone,
  incrementStonesBoughtForFree,
} from '../store/slices/stoneCuttingSlice';
import { GameButton } from '../components/mui/GameButton';
import Prando from 'prando';
import {
  rarities,
  Rarity,
  rarityToColour,
  rarityToNameOnly,
  rarityToTier,
  UncutStone,
} from '../types';
import { itemMap } from '../data/items/items';

import wood from '../assets/screens/stoneCutting/wood.png';
import { useActivePlayerPosePack } from '../components/hooks/useActivePlayerPosePack';
import { RadioButtonUncheckedOutlined, RadioButtonChecked } from '@mui/icons-material';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../components/tooltip/tooltipUtils';
import { GameDialog } from '../components/game/GameDialog';
import { getNumericReward } from '../util/getNumericReward';
import { addItem, removeMoney } from '../store/slices/inventorySlice';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { getFullItem } from '../util/getFullItem';
import ItemComponent from '../components/game/ItemComponent';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { useAnalytics } from '../components/hooks/analytics/AnalyticsContext';

import disregardDregsIcon from '../assets/screens/stoneCutting/disregardDregs.png';
import senseQualityIcon from '../assets/screens/stoneCutting/senseQuality.png';
import seekResonanceIcon from '../assets/screens/stoneCutting/seekResonance.png';
import { safeUrlEncode } from '../util/safeUrlEncode';
import { randomInt } from '../util/randomInt';
import { setFlag } from '../store/slices/gameDataSlice';
import { doneStoneCutting } from '../data/flags/auctionFlags';
import { completeStoneCutting } from '../store/slices/event/eventSlice';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import {
  stoneCuttingAbilities,
  stoneCuttingRemainingQi,
  stoneCuttingStones,
} from '../data/tutorial/tutorialIds';
import pavilionBG from '../assets/locations/bg/CelestialJadePavillion.png';
import { z } from 'zod';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { defineGameFlow } from '../mcp/gameFlows';

const StoneImage: React.FC<{ stone: UncutStone }> = ({ stone }) => {
  const stoneRarity = itemMap[stone.item?.name]?.rarity ?? 'mundane';

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <Box
        style={{
          opacity: stone.isUnveiled ? 1 : 0,
          transform: stone.isFlipped
            ? `rotate(${stone.rotation}deg) scaleX(-1.1)`
            : `rotate(${stone.rotation}deg) scale(1.1)`,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          transition: 'opacity 1s ease',
          filter: `blur(3px)`,
        }}
      >
        <Box
          style={{
            maskImage: `url(${safeUrlEncode(stone.image)})`,
            background: rarityToColour[stoneRarity],
          }}
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            maskRepeat: 'no-repeat',
            maskSize: 'contain',
            maskPosition: 'center',
            containerType: 'size',
          }}
        />
      </Box>
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(stone.image)})`,
          transform: stone.isFlipped
            ? `rotate(${stone.rotation}deg) scaleX(-1)`
            : `rotate(${stone.rotation}deg)`,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          backgroundSize: 'contain',
          pointerEvents: 'none',
        }}
      />
      {stone.isUnveiled && (
        <Typography
          sx={{
            position: 'absolute',
            bottom: '10%',
            left: '50%',
            fontFamily: 'fancyFont',
            fontSize: '130%',
            fontWeight: 700,
            opacity: 0.75,
            transform: 'translateX(-50%)',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {rarityToTier[stoneRarity]}
        </Typography>
      )}
    </Box>
  );
};

const StoneComponent: React.FC<{
  stone: UncutStone;
  controllerDefault: boolean;
  label: string;
  onClick: () => void;
  setPosition: (pos: { x: number; y: number }) => void;
  mountDelay: number;
  mountFallDistance: number;
  mountImpact: { offsetX: number; offsetY: number; rotation: number };
}> = ({
  stone,
  controllerDefault,
  label,
  onClick,
  setPosition,
  mountDelay,
  mountFallDistance,
  mountImpact,
}) => {
  const playSfx = usePlaySfx();
  const [mouseOver, setMouseOver] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const rng = new Prando(stone.id + 4);

  // store the position of the stone
  useEffect(() => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setPosition({ x: rect.left, y: rect.top });
    }
  }, [ref.current]);

  const top = `${stone.position.y * 25 + rng.next(-8, 3)}%`;
  const left = `${stone.position.x * 20 + rng.next(-8, 3)}%`;

  return (
    <>
      {stone.boughtBy && (
        <Box
          style={{
            border: `20px solid ${rarityToColour[itemMap[stone.item?.name]?.rarity ?? 'mundane']}`,
            top: top,
            left: left,
          }}
          sx={{
            position: 'absolute',
            opacity: 0,
            borderRadius: '50%',
            width: 'calc(min(9vh, 9vw))',
            height: 'calc(min(9vh, 9vw))',
            filter: 'blur(5px)',
            animation: '0.6s perfectShockwave',

            '@keyframes perfectShockwave': {
              '0%': {
                transform: 'translate(50%, 0) scale3d(0.5, 0.5, 1)',
                opacity: 0.4,
              },
              '100%': {
                transform: 'translate(50%, 0) scale3d(3, 3, 1)',
                opacity: 0,
              },
            },
          }}
        />
      )}
      <Box
        id={stone.id}
        data-controller-ignore={stone.boughtBy ? true : undefined}
        sx={{
          position: 'absolute',
          transition: 'all 0.1s ease',
        }}
        style={{
          top: top,
          left: left,
          pointerEvents: stone.boughtBy ? 'none' : 'auto',
          opacity: stone.boughtBy ? 0 : 1,
        }}
      >
        <Box
          role="button"
          aria-label={label}
          data-controller-default={controllerDefault ? 'true' : undefined}
          data-controller-key={stone.id}
          tabIndex={0}
          onMouseEnter={() => {
            setMouseOver(true);
            playSfx('Hover');
          }}
          onMouseLeave={() => setMouseOver(false)}
          onClick={onClick}
          sx={{
            position: 'relative',
            width: 'calc(min(9vh, 9vw))',
            height: 'calc(min(9vh, 9vw))',
            transform: 'translateX(50%)',
            cursor: 'pointer',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '80%',
              height: '14%',
              bottom: 0,
              left: '10%',
              background: 'black',
              borderRadius: '50%',
              filter: 'blur(4px)',
              opacity: 0.6,
            }}
          />
          <Box
            ref={ref}
            style={{
              transform: mouseOver ? 'scale(1.1) translateY(-10px)' : undefined,
            }}
            sx={{
              width: '100%',
              height: '100%',
              transition: 'all 0.1s ease',
            }}
          >
            <Box
              component={motion.div}
              sx={{ width: '100%', height: '100%' }}
              initial={{ opacity: 0, x: 0, y: 0, rotate: 0 }}
              animate={{
                opacity: [0, 1, 1, 1],
                y: [`-${mountFallDistance}vh`, `-${mountFallDistance}vh`, 0, 0],
                x: [0, 0, 0, mountImpact.offsetX],
                rotate: [0, 0, 0, mountImpact.rotation],
              }}
              transition={{
                duration: 0.2,
                delay: mountDelay,
                times: [0, 0.075, 0.45, 1],
                ease: ['easeOut', 'easeIn', 'easeOut'],
              }}
              onAnimationStart={() => {
                if (!stone.boughtBy) {
                  playSfx('SpawnImpact');
                }
              }}
            >
              <StoneImage stone={stone} />
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};

interface UnveilAbility {
  name: string;
  description: string;
  icon: string;
  cost: number;
  getUnveil: (stones: UncutStone[]) => UncutStone[];
}

const unveilLowest: UnveilAbility = {
  name: 'Disregard Dregs',
  icon: disregardDregsIcon,
  description: 'Unveil the <num>3</num> stones with the lowest qi.',
  cost: 1,
  getUnveil: (stones: UncutStone[]) => {
    const sortedStones = [...stones].sort((a, b) => {
      return (
        rarities.indexOf(itemMap[a.item.name].rarity) -
        rarities.indexOf(itemMap[b.item.name].rarity)
      );
    });

    return sortedStones.slice(0, 3);
  },
};

const unveilRandom: UnveilAbility = {
  name: 'Sense Quality',
  icon: senseQualityIcon,
  description: 'Unveil <num>2</num> random stones.',
  cost: 2,
  getUnveil: (stones: UncutStone[]) => {
    const toUnveil: UncutStone[] = [];

    for (let i = 0; i < 2 && stones.length > 0; i++) {
      const index = randomInt(0, stones.length - 1);
      toUnveil.push(stones[index]);
      stones.splice(index, 1);
    }

    return toUnveil;
  },
};

const unveilHighest: UnveilAbility = {
  name: 'Seek Resonance',
  icon: seekResonanceIcon,
  description: 'Unveil the stone with the highest qi.',
  cost: 5,
  getUnveil: (stones: UncutStone[]) => {
    let highest = stones[0];
    for (let i = 1; i < stones.length; i++) {
      if (
        stones[i].item &&
        (!highest.item ||
          rarities.indexOf(itemMap[stones[i].item.name].rarity) >
            rarities.indexOf(itemMap[highest.item.name].rarity))
      ) {
        highest = stones[i];
      }
    }

    return [highest];
  },
};

const unveilAbilities = [unveilLowest, unveilRandom, unveilHighest];

const UnveilAbilityComponent: React.FC<{
  ability: UnveilAbility;
  storeAbility: (name: string) => void;
}> = ({ ability, storeAbility }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const stoneCutting = useSelector((state: RootState) => state.stoneCutting);

  const [justClicked, setJustClicked] = useState<boolean>(false);

  const canUse = stoneCutting.abilityPower >= ability.cost && stoneCutting.canUseAbility;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <TooltipLine
              sx={{
                fontSize: '150%',
              }}
            >
              {parseTooltipLine(t(ability.name))}
            </TooltipLine>
            <TooltipLine>{parseTooltipLine(t(ability.description))}</TooltipLine>
            <TooltipLine>
              {parseTooltipLine(t('Costs <num>{cost}</num> qi sense.', { cost: ability.cost }))}
            </TooltipLine>
          </Box>
        </GameTooltipBox>
      )}
    >
      <Box
        role="button"
        tabIndex={0}
        onClick={() => {
          if (canUse) {
            const toUnveil = ability.getUnveil(
              stoneCutting.uncutStones.filter((e) => !e.boughtBy && !e.isUnveiled),
            );
            toUnveil.forEach((e) => {
              dispatch(unveilStone(e.id));
            });
            dispatch(spendStonePower(ability.cost));

            setJustClicked(true);
            setTimeout(() => {
              setJustClicked(false);
            }, 250);

            storeAbility(ability.name);
          }
        }}
        style={cssVariableStyle({
          '--afnm-jadecuttingscreen-18-0': canUse ? '5px outset goldenrod' : undefined,
          cursor: canUse ? 'pointer' : undefined,
        })}
        sx={{
          width: '75px',
          height: '75px',
          ml: 1,
          mt: 1,
          position: 'relative',
          background: `radial-gradient(cyan 50%, black)`,
          borderRadius: '5px',
          border: '5px outset gold',

          '&:hover': {
            border: 'var(--afnm-jadecuttingscreen-18-0)',
          },
        }}
      >
        {justClicked && (
          <Box
            component="img"
            src={ability.icon}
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
          src={ability.icon}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            pointerEvents: 'none',
          }}
        />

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
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                color: 'white',
                mb: '-2px',
                mr: '2px',
                fontSize: '105%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {ability.cost}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                }}
              >
                <RadioButtonChecked
                  sx={{
                    color: 'cyan',
                    strokeWidth: '1px',
                    width: '15px',
                    height: '15px',
                  }}
                  style={{
                    stroke: getIconStroke(theme),
                  }}
                />
                <RadioButtonUncheckedOutlined
                  sx={{
                    top: 0,
                    left: 0,
                    position: 'absolute',
                    color: 'gold',
                    strokeWidth: '1px',
                    width: '15px',
                    height: '15px',
                  }}
                  style={{
                    stroke: getIconStroke(theme),
                  }}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        <Box
          style={cssVariableStyle({
            '--afnm-jadecuttingscreen-30-0': canUse === false ? 'rgba(0,0,0,0.4)' : undefined,
            '--afnm-jadecuttingscreen-30-1': canUse ? 'rgba(0,0,0,0.1)' : undefined,
          })}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            background: 'var(--afnm-jadecuttingscreen-30-0)',

            '&:hover': {
              background: 'var(--afnm-jadecuttingscreen-30-1)',
            },
          }}
        />
      </Box>
    </GameTooltip>
  );
};

// Update the AnimatingStone component
const AnimatingStone: React.FC<{
  stone: UncutStone;
  startPos: { x: number; y: number };
  targetPos: { x: number; y: number };
  onAnimationEnd: () => void;
}> = ({ stone, startPos, targetPos, onAnimationEnd }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onAnimationEnd();
    }, 800); // Animation duration in ms

    return () => clearTimeout(timer);
  }, [onAnimationEnd]);

  return (
    <Box
      sx={{
        position: 'fixed',
        width: 'calc(min(9vh, 9vw))',
        height: 'calc(min(9vh, 9vw))',
        zIndex: 1000,
        '@keyframes afnm-jadecuttingscreen-31-animation-0': {
          '0%': {
            transform: 'scale(1) rotate(0deg)',
            left: 'var(--afnm-jadecuttingscreen-31-2)',
            top: 'var(--afnm-jadecuttingscreen-31-3)',
          },
          '50%': {
            transform: 'scale(0.7) rotate(180deg)',
            opacity: 1,
          },
          '100%': {
            transform: 'scale(0.3) rotate(360deg)',
            left: 'var(--afnm-jadecuttingscreen-31-4)',
            top: 'var(--afnm-jadecuttingscreen-31-5)',
            opacity: 0,
          },
        },
      }}
      style={cssVariableStyle({
        left: inlineCssLength(startPos.x),
        top: inlineCssLength(startPos.y),
        '--afnm-jadecuttingscreen-31-2': inlineCssLength(startPos.x),
        '--afnm-jadecuttingscreen-31-3': inlineCssLength(startPos.y),
        '--afnm-jadecuttingscreen-31-4': inlineCssLength(targetPos.x),
        '--afnm-jadecuttingscreen-31-5': inlineCssLength(targetPos.y),
        animation: 'afnm-jadecuttingscreen-31-animation-0 0.8s ease-out forwards',
      })}
    >
      <StoneImage stone={stone} />
    </Box>
  );
};

const JadeCuttingGame = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  // Element refs for mod UI slots
  const [jadeCuttingScreenElement, setJadeCuttingScreenElement] = useState<HTMLElement | null>(
    null,
  );
  const [jadeCuttingTopBarElement, setJadeCuttingTopBarElement] = useState<HTMLElement | null>(
    null,
  );
  const [jadeCuttingLeaveButtonElement, setJadeCuttingLeaveButtonElement] =
    useState<HTMLElement | null>(null);

  const abilities = useRef<string[]>([]);

  const locationName = useSelector((state: RootState) => state.location);
  const location = locationMap[locationName.current];

  const inventory = useSelector((state: RootState) => state.inventory);
  const stoneCutting = useSelector((state: RootState) => state.stoneCutting);
  const player = useSelector((state: RootState) => state.player);
  // Expose stone-cutting local state (remaining qi sense, turn number,
  // collected stones, money) to pose-variant conditions so an author can
  // swap pose when running low on qi sense, etc.
  const jadeCuttingLocalVariables = useMemo<Record<string, number>>(
    () => ({
      abilityPower: stoneCutting.abilityPower ?? 0,
      turn: stoneCutting.turn ?? 0,
      stonesCollected: stoneCutting.gainedItems?.length ?? 0,
      stonesBoughtForFree: stoneCutting.stonesBoughtForFree ?? 0,
      money: inventory.money ?? 0,
    }),
    [
      stoneCutting.abilityPower,
      stoneCutting.turn,
      stoneCutting.gainedItems,
      stoneCutting.stonesBoughtForFree,
      inventory.money,
    ],
  );
  const posePack = useActivePlayerPosePack(player.player, jadeCuttingLocalVariables);
  const baseImage = posePack.idle;

  useDiscordPresence(t('Gambling on Jades'));

  useEffect(() => {
    dispatch(
      setFlag({
        flag: doneStoneCutting,
        value: 1,
      }),
    );
  }, []);

  const [selectedStone, setSelectedStone] = useState<UncutStone | undefined>(undefined);
  // Add state for animating stones
  const [animatingStones, setAnimatingStones] = useState<
    Array<{
      stone: UncutStone;
      startPos: { x: number; y: number };
      target: 'PLAYER' | 'NPC1' | 'NPC2';
    }>
  >([]);

  // Add positions refs for target characters
  const playerRef = useRef<HTMLDivElement>(null);
  const npc1Ref = useRef<HTMLDivElement>(null);
  const npc2Ref = useRef<HTMLDivElement>(null);
  // Add a ref for the bought items container
  const boughtItemsRef = useRef<HTMLDivElement>(null);
  const calendar = useSelector((state: RootState) => state.calendar);

  const [leavePrompt, setLeavePrompt] = useState<boolean>(false);
  const [cuttingComplete, setCuttingComplete] = useState<boolean>(false);

  const stonePositions = useRef<Record<string, { x: number; y: number }>>({});

  // First-mount animation delays: generated once when the screen mounts, so
  // each session the NPC fade-in and stone populate feel different.
  const mountDelaysRef = useRef<{
    npcs: number[];
    stones: Record<string, number>;
    stoneFallDistances: Record<string, number>;
    stoneImpacts: Record<string, { offsetX: number; offsetY: number; rotation: number }>;
  } | null>(null);

  const rng = new Prando('stoneCutting');

  if (!stoneCutting.isCutting) {
    return null;
  }

  // Generate the first-mount animation delays the first time the screen
  // becomes active. NPC fade-ins finish by ~1.2s, stones start between 0.1s
  // and 0.4s and finish by ~0.6s so the whole sequence stays within the
  // 1.5s budget while the stones drop in a tight burst.
  if (mountDelaysRef.current === null) {
    const mountRng = new Prando();
    const npcDelays = [0, 1, 2].map(() => mountRng.next(0, 0.8));
    const stoneDelays: Record<string, number> = {};
    const stoneFallDistances: Record<string, number> = {};
    const stoneImpacts: Record<string, { offsetX: number; offsetY: number; rotation: number }> = {};
    const stoneStart = 0.1;
    const stoneEnd = 0.4;
    stoneCutting.uncutStones.forEach((stone) => {
      stoneDelays[stone.id] = stoneStart + mountRng.next(0, stoneEnd - stoneStart);
      // Random fall distance in vh, between 1.5x and 2.5x of the ~9vh stone
      // size (i.e. 13.5vh to 22.5vh above the table).
      stoneFallDistances[stone.id] = (1.5 + mountRng.next(0, 1)) * 9;
      // Random impact effect after the fall: offset 3-6px in a random
      // direction, plus a rotation of ±2-4° (clockwise or counter-clockwise).
      const angle = mountRng.next(0, Math.PI * 2);
      const distance = 3 + mountRng.next(0, 3);
      const offsetX = distance * Math.cos(angle);
      const offsetY = distance * Math.sin(angle);
      const rotationAmount = 2 + mountRng.next(0, 2);
      const rotation = mountRng.next() < 0.5 ? -rotationAmount : rotationAmount;
      stoneImpacts[stone.id] = { offsetX, offsetY, rotation };
    });
    mountDelaysRef.current = {
      npcs: npcDelays,
      stones: stoneDelays,
      stoneFallDistances,
      stoneImpacts,
    };
  }
  const mountDelays = mountDelaysRef.current;

  const remainingMaxRarity = () => {
    let current: Rarity = 'mundane';

    stoneCutting.uncutStones
      .filter((e) => !e.boughtBy)
      .forEach((e) => {
        const rarity = itemMap[e.item?.name]?.rarity ?? 'mundane';
        if (rarities.indexOf(rarity) > rarities.indexOf(current)) {
          current = rarity;
        }
      });

    return current;
  };
  const maxRemainingRarity = remainingMaxRarity();

  const createUnveil = () => {
    return (
      <TutorialWrapper elementId={stoneCuttingAbilities}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              mt: 1,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      t(
                        'Your remaining <name>Qi Sense</name>. Can be expended to sense the qi that lies within a stone. Currently <num>{power}</num>.',
                        { power: stoneCutting.abilityPower },
                      ),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: '5px',
                }}
              >
                {[...Array(5).keys()].map((e) =>
                  e < stoneCutting.abilityPower ? (
                    <Box
                      sx={{
                        position: 'relative',
                      }}
                    >
                      <RadioButtonChecked
                        sx={{ color: 'cyan', strokeWidth: '1px' }}
                        style={{
                          stroke: getIconStroke(theme),
                        }}
                      />
                      <RadioButtonUncheckedOutlined
                        sx={{
                          top: 0,
                          left: 0,
                          position: 'absolute',
                          color: 'gold',
                          strokeWidth: '1px',
                        }}
                        style={{
                          stroke: getIconStroke(theme),
                        }}
                      />
                    </Box>
                  ) : (
                    <RadioButtonUncheckedOutlined
                      sx={{ color: 'darkgrey', strokeWidth: '1px' }}
                      style={{
                        stroke: getIconStroke(theme),
                      }}
                    />
                  ),
                )}
              </Box>
            </GameTooltip>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {unveilAbilities.map((ability) => (
              <UnveilAbilityComponent
                ability={ability}
                storeAbility={(name) => (abilities.current = [...abilities.current, name])}
              />
            ))}
          </Box>
        </Box>
      </TutorialWrapper>
    );
  };

  // Function to get target position based on buyer
  const getTargetPosition = (target: 'PLAYER' | 'NPC1' | 'NPC2') => {
    if (target === 'PLAYER' && boughtItemsRef.current) {
      // For player, target the bought items container
      const rect = boughtItemsRef.current.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    } else if (target === 'NPC1' && npc1Ref.current) {
      const rect = npc1Ref.current.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 3 };
    } else if (target === 'NPC2' && npc2Ref.current) {
      const rect = npc2Ref.current.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 3 };
    }
    return { x: 0, y: 0 };
  };

  // Function to start stone animation
  const animateStone = (stone: UncutStone, target: 'PLAYER' | 'NPC1' | 'NPC2') => {
    const startPos = stonePositions.current[stone.id];
    if (!startPos) return;

    setAnimatingStones((prev) => [
      ...prev,
      {
        stone,
        startPos,
        target,
      },
    ]);
  };

  const renderTable = () => (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Box
        component={motion.div}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: mountDelays.npcs[0],
          duration: 0.4,
          ease: 'easeOut',
        }}
        sx={{
          position: 'absolute',
          left: '25%',
          top: '-3%',
          width: '50%',
          height: '50%',
        }}
      >
        <Box
          ref={playerRef}
          component="img"
          src={baseImage}
          style={{
            animation: `breathing ${rng.next(6, 8)}s infinite normal`,
            animationDelay: `-${rng.next(0, 7)}s`,
            transform: `scaleX(${posePack.flipX ? -1 : 1})`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: '500ms filter',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: `scaleX(${posePack.flipX ? -1 : 1}) scale3d(1,1,1)`,
              },
              '25%, 30%': {
                transform: `scaleX(${posePack.flipX ? -1 : 1}) scale3d(1.01,1.01,1)`,
              },
              '60%': {
                transform: `scaleX(${posePack.flipX ? -1 : 1}) scale3d(1,1,1)`,
              },
              '100%': {
                transform: `scaleX(${posePack.flipX ? -1 : 1}) scale3d(1,1,1)`,
              },
            },
          }}
        />
      </Box>
      <Box
        component={motion.div}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: mountDelays.npcs[1],
          duration: 0.4,
          ease: 'easeOut',
        }}
        sx={{
          position: 'absolute',
          left: '-5%',
          top: '3%',
          width: '50%',
          height: '50%',
        }}
      >
        <Box
          ref={npc1Ref}
          component="img"
          src={stoneCutting.participants[0].image}
          style={{
            animation: `breathing ${rng.next(6, 8)}s infinite normal`,
            animationDelay: `-${rng.next(0, 7)}s`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: '500ms filter',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: 'scale3d(1,1,1)',
              },
              '25%, 30%': {
                transform: 'scale3d(1.01,1.01,1)',
              },
              '60%': {
                transform: 'scale3d(1,1,1)',
              },
              '100%': {
                transform: 'scale3d(1,1,1)',
              },
            },
          }}
        />
      </Box>
      <Box
        component={motion.div}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: mountDelays.npcs[2],
          duration: 0.4,
          ease: 'easeOut',
        }}
        sx={{
          position: 'absolute',
          left: '55%',
          top: '3%',
          width: '50%',
          height: '50%',
        }}
      >
        <Box
          ref={npc2Ref}
          component="img"
          src={stoneCutting.participants[1].image}
          style={{
            animation: `breathing ${rng.next(6, 8)}s infinite normal`,
            animationDelay: `-${rng.next(0, 7)}s`,
          }}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: '500ms filter',
            transformOrigin: 'bottom center',

            '@keyframes breathing': {
              '0%': {
                transform: 'scale3d(1,1,1)',
              },
              '25%, 30%': {
                transform: 'scale3d(1.01,1.01,1)',
              },
              '60%': {
                transform: 'scale3d(1,1,1)',
              },
              '100%': {
                transform: 'scale3d(1,1,1)',
              },
            },
          }}
        />
      </Box>

      <TutorialWrapper elementId={stoneCuttingStones}>
        <Box
          data-controller-region="jade-stones"
          data-controller-layout="spatial"
          sx={{
            mb: 4,
            width: 'calc(min(80vh, 80vw))',
            height: 'calc(min(40vh, 40vw))',
            alignSelf: 'center',
            background: '#82490b',
            position: 'relative',
            borderRadius: '50%',
            border: '#5d2906 8px solid',
          }}
        >
          <Box
            style={{
              backgroundImage: `url(${safeUrlEncode(wood)})`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundSize: 'contain',
              backgroundRepeat: 'repeat',
              backgroundPosition: 'center',
              borderRadius: '50%',
              opacity: 0.3,
            }}
          />
          {stoneCutting.uncutStones.map((stone, index) => (
            <StoneComponent
              key={stone.id}
              stone={stone}
              controllerDefault={
                stone === stoneCutting.uncutStones.find((entry) => !entry.boughtBy)
              }
              label={t('Stone {number}', { number: index + 1 })}
              onClick={() => {
                setSelectedStone(stone);
                playSfx('ChangeTab');
              }}
              setPosition={(pos) => {
                stonePositions.current[stone.id] = pos;
              }}
              mountDelay={mountDelays.stones[stone.id] ?? 0}
              mountFallDistance={mountDelays.stoneFallDistances[stone.id] ?? 18}
              mountImpact={
                mountDelays.stoneImpacts[stone.id] ?? {
                  offsetX: 0,
                  offsetY: 0,
                  rotation: 0,
                }
              }
            />
          ))}
        </Box>
      </TutorialWrapper>

      <Box sx={{ height: '0', position: 'relative' }}>
        <Box
          sx={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <TooltipLine>{t('The highest rarity of the remaining stones')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <TutorialWrapper elementId={stoneCuttingRemainingQi}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: '200px',
                  alignSelf: 'center',
                  transform: 'scale(1)',
                  background: 'rgb(40,40,40)',
                  borderRadius: '5px',
                  border: '2px solid gold',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                  }}
                >
                  <Typography
                    sx={{
                      width: '100%',
                      textAlign: 'center',
                      lineHeight: '5px',
                      fontSize: '110%',
                      color: 'gold',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t('Remaining Stone Qi')}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    flexGrow: 1,
                    position: 'relative',
                  }}
                >
                  <Typography
                    style={{
                      color: rarityToColour[maxRemainingRarity],
                    }}
                    sx={{
                      fontSize: '150%',
                      width: '100%',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      filter: 'blur(3px)',
                    }}
                  >
                    {`${t(rarityToNameOnly[maxRemainingRarity])} (${rarityToTier[maxRemainingRarity]})`}
                  </Typography>
                  <Typography
                    sx={{
                      top: 0,
                      position: 'absolute',
                      fontSize: '150%',
                      width: '100%',
                      textAlign: 'center',
                      color: 'white',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                      whiteSpace: 'nowrap',
                      opacity: 0.9,
                    }}
                  >
                    {`${t(rarityToNameOnly[maxRemainingRarity])} (${rarityToTier[maxRemainingRarity]})`}
                  </Typography>
                </Box>
              </Box>
            </TutorialWrapper>
          </GameTooltip>

          <Box
            ref={boughtItemsRef}
            sx={{
              display: 'flex',
              gap: 2,
            }}
          >
            {stoneCutting.gainedItems.map((e) => {
              const fullItem = getFullItem(e);
              return (
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={fullItem}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player.player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={fullItem} equipped={false} size="50px" />
                  </Box>
                </GameTooltip>
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );

  const cutStone = (stone: UncutStone) => {
    const baseCost = getNumericReward(1500, stoneCutting.realm, 'Late') * (stoneCutting.turn + 1);
    const discountedCost = stoneCutting.discountPercentage
      ? Math.floor(baseCost * (1 - stoneCutting.discountPercentage / 100))
      : baseCost;

    const isFreeStone =
      stoneCutting.freeCount != null &&
      (stoneCutting.stonesBoughtForFree ?? 0) < stoneCutting.freeCount;

    const displayCost = isFreeStone ? 0 : discountedCost;

                if (!isFreeStone) {
                  dispatch(removeMoney(displayCost));
                } else {
                  dispatch(incrementStonesBoughtForFree());
                }
                dispatch(
                  addItem({
                    name: stone.item.name,
                    stacks: 1,
                    enchantment: stone.item.enchantment,
                  }),
                );

                const rarity = itemMap[stone.item.name]?.rarity;
                if (rarity) addMetric(`jadeFindsByRarity/${rarity}`);
                if (!stone.isUnveiled) addMetric('jadeBlindCuts');
                if (isFreeStone) addMetric('jadeFreeCuts');
                addMetric('jadeCuttingSpend', displayCost);

                // Wait for animation to start before updating store
                setTimeout(() => {
                  dispatch(buyStone({ buyer: 'PLAYER', id: stone.id }));
                }, 100);

                setSelectedStone(undefined);

                const remainingStones = stoneCutting.uncutStones.filter(
                  (e) => e.id !== stone.id && !e.boughtBy,
                );

                const first = remainingStones.splice(
                  rng.nextInt(0, remainingStones.length - 1),
                  1,
                )[0];
                const second = remainingStones.splice(
                  rng.nextInt(0, remainingStones.length - 1),
                  1,
                )[0];

                if (first) {
                  setTimeout(() => {
                    animateStone(first, 'NPC1');
                    setTimeout(() => {
                      dispatch(buyStone({ buyer: 'NPC1', id: first.id }));
                    }, 100);
                  }, 250);
                }

                if (second) {
                  setTimeout(() => {
                    animateStone(second, 'NPC2');
                    setTimeout(() => {
                      dispatch(buyStone({ buyer: 'NPC2', id: second.id }));
                    }, 100);
                  }, 500);
                }

                dispatch(endTurn());

                playSfx('CrystalCrackOpen');
  };
  const cuttingFlow = () => {
    const baseCost = getNumericReward(1500, stoneCutting.realm, 'Late') * (stoneCutting.turn + 1);
    const discountedCost = stoneCutting.discountPercentage
      ? Math.floor(baseCost * (1 - stoneCutting.discountPercentage / 100))
      : baseCost;

    const isFreeStone =
      stoneCutting.freeCount != null &&
      (stoneCutting.stonesBoughtForFree ?? 0) < stoneCutting.freeCount;

    const displayCost = isFreeStone ? 0 : discountedCost;

    const available = stoneCutting.uncutStones.filter((stone) => !stone.boughtBy);
    const busy = cuttingComplete || animatingStones.length > 0;
    return defineGameFlow(z.discriminatedUnion('action', [
      z.object({ action: z.literal('cut'), stone: z.string(), maxCost: z.number().finite().nonnegative() }).strict(),
      z.object({ action: z.literal('sense'), ability: z.string() }).strict(),
    ]), {
      name: 'jade_cutting_turn', description: 'Inspect available stones using only revealed rarity. Cut one stone with a spending limit, or use a sensing ability. Other buyers take their normal turns after a cut.', priority: 0,
      state: { turn: stoneCutting.turn, cost: displayCost, money: inventory.money, qiSense: stoneCutting.abilityPower, canSense: stoneCutting.canUseAbility, busy },
      options: [
        ...available.map((stone, index) => ({ id: stone.id, kind: 'stone', label: t('Stone {number}', { number: index + 1 }), revealed: stone.isUnveiled, rarity: stone.isUnveiled ? itemMap[stone.item.name]?.rarity : undefined })),
        ...unveilAbilities.map((ability) => ({ id: ability.name, kind: 'ability', cost: ability.cost, description: ability.description })),
      ],
      plan: (input) => {
        if (busy) throw new Error('Wait for the stone-cutting turn to finish.');
        if (input.action === 'cut') {
          const stone = available.find((entry) => entry.id === input.stone);
          if (!stone || displayCost > inventory.money || displayCost > input.maxCost) throw new Error('Stone unavailable or price exceeds money or maxCost.');
          return { summary: { stone: stone.id, cost: displayCost }, commit: () => cutStone(stone) };
        }
        const ability = unveilAbilities.find((entry) => entry.name === input.ability);
        const hidden = available.filter((stone) => !stone.isUnveiled);
        if (!ability || !hidden.length || !stoneCutting.canUseAbility || stoneCutting.abilityPower < ability.cost) throw new Error('Sensing ability unavailable.');
        return { summary: { ability: ability.name, cost: ability.cost }, commit: () => {
          for (const stone of ability.getUnveil(hidden)) dispatch(unveilStone(stone.id));
          dispatch(spendStonePower(ability.cost));
          abilities.current = [...abilities.current, ability.name];
        } };
      },
    });
  };

  const createStoneDialog = () => {
    if (!selectedStone) {
      return null;
    }

    const baseCost = getNumericReward(1500, stoneCutting.realm, 'Late') * (stoneCutting.turn + 1);
    const discountedCost = stoneCutting.discountPercentage
      ? Math.floor(baseCost * (1 - stoneCutting.discountPercentage / 100))
      : baseCost;

    const isFreeStone =
      stoneCutting.freeCount != null &&
      (stoneCutting.stonesBoughtForFree ?? 0) < stoneCutting.freeCount;

    const displayCost = isFreeStone ? 0 : discountedCost;

    return (
      <GameDialog
        id="jade-cutting-cut-stone"
        onClose={() => setSelectedStone(undefined)}
        showBackdrop
        width="sm"
        height="50vh"
        title={t('Cut Stone?')}
      >
        <GameFlowBinding flow={cuttingFlow} />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            gap: 2,
          }}
        >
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
                alignItems: 'center',
                gap: 2,
                pt: 2,
                overflowY: 'auto',
              }}
            >
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '200%',
                }}
              >
                {t('Do you want to cut this stone?')}
              </Typography>
              <Box
                sx={{
                  position: 'relative',
                  width: 'calc(min(20vh, 20vw))',
                  height: 'calc(min(20vh, 20vw))',
                  flexShrink: 0,
                }}
              >
                <StoneImage stone={selectedStone} />
              </Box>
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '120%',
                }}
              >
                {isFreeStone
                  ? t('Free!')
                  : parseTooltipLine(
                      t('Cost: {cost} Spirit Stones', {
                        cost: `<num>${displayCost}</num>`,
                      }),
                    )}
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameButton
              data-controller-default="true"
              disabled={!isFreeStone && inventory.money < displayCost}
              onClick={() => cutStone(selectedStone)}
            >
              {t('Confirm')}
            </GameButton>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  const createCompleteDialog = () => {
    if (!cuttingComplete) {
      return;
    }

    const finalItems = stoneCutting.gainedItems.map(getFullItem);

    return (
      <GameDialog
        id="jade-cutting-complete"
        width="sm"
        height="50vh"
        showBackdrop
        removePad
        title={t('Cutting Complete')}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            py: 5,
            gap: '10px',
          }}
        >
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
                overflowY: 'auto',
              }}
            >
              {finalItems.length > 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                  }}
                >
                  {finalItems.map((e) => (
                    <GameTooltip
                      provider={() => (
                        <ItemTooltip
                          item={getFullItem(e)}
                          equipped={undefined}
                          entity={getPlayerCombatEntity()}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player.player}
                        />
                      )}
                    >
                      <Box
                        sx={{
                          mt: 1,
                          ml: 1,
                        }}
                      >
                        <ItemComponent item={getFullItem(e)} equipped={false} />
                      </Box>
                    </GameTooltip>
                  ))}
                </Box>
              ) : (
                <Typography
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  <i>{t('No stones cut')}</i>
                </Typography>
              )}
            </Box>
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <GameButton
              keybinding="Enter"
              onClick={() => {
                // OPTIMIZED: Consolidate all stone cutting items into one event (was: 1 event per item)
                analytics.addDesignEvent(['stoneCuttingComplete'], {
                  realm: player.player.realm + ' ' + player.player.realmProgress,
                  age: player.player.socialStats.age + calendar.month / 12,
                  numBought: finalItems.length,
                  abilities: abilities.current.map((e) => e.replace(' ', '')).join(','),
                  itemsWon: finalItems.map((e) => e.name).join(', '),
                });

                dispatch(completeStoneCutting());
                dispatch(cleanupStoneCutting());
                playSfx('Confirm');
              }}
            >
              {t('Return')}
            </GameButton>
          </Box>
        </Box>
      </GameDialog>
    );
  };

  return (
    <Box
      id="jadeCuttingScreen"
      ref={setJadeCuttingScreenElement}
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <GameFlowBinding flow={cuttingFlow} />
      <ModUISlot name="jadeCuttingScreen" element={jadeCuttingScreenElement} />
      <BackgroundImage image={pavilionBG} screenEffect={location.screenEffect} />

      <Box
        id="jadeCuttingTopBar"
        ref={setJadeCuttingTopBarElement}
        sx={{
          flexGrow: 1,
          display: 'flex',
          pt: 10,
          transform: 'scale(1)',
        }}
      >
        <ModUISlot name="jadeCuttingTopBar" element={jadeCuttingTopBarElement} />
        <Box
          sx={{
            flexGrow: 1,
            flexBasis: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 5,
          }}
          id="jadeCuttingLeaveButton"
          ref={setJadeCuttingLeaveButtonElement}
        >
          <ModUISlot name="jadeCuttingLeaveButton" element={jadeCuttingLeaveButtonElement} />
          {((stoneCutting.freeCount != null && stoneCutting.freeCount > 0) ||
            (stoneCutting.minimumCuts != null && stoneCutting.minimumCuts > 0)) && (
            <Box
              sx={{
                alignSelf: 'center',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                borderRadius: 1,
                px: 2,
                py: 0.5,
              }}
            >
              {stoneCutting.freeCount != null && stoneCutting.freeCount > 0 && (
                <Typography
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  {t('Free cuts remaining: {remaining}/{total}', {
                    remaining: Math.max(
                      stoneCutting.freeCount - (stoneCutting.stonesBoughtForFree ?? 0),
                      0,
                    ),
                    total: stoneCutting.freeCount,
                  })}
                </Typography>
              )}
              {stoneCutting.minimumCuts != null && stoneCutting.minimumCuts > 0 && (
                <Typography
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  {t('Required cuts: {current}/{required}', {
                    current: stoneCutting.gainedItems.length,
                    required: stoneCutting.minimumCuts,
                  })}
                </Typography>
              )}
            </Box>
          )}
          <GameButton
            disabled={
              stoneCutting.minimumCuts != null &&
              stoneCutting.gainedItems.length < stoneCutting.minimumCuts
            }
            onClick={() => {
              setLeavePrompt(true);
            }}
            sx={{
              alignSelf: 'center',
              fontSize: '200%',
            }}
          >
            {t('Leave')}
          </GameButton>
        </Box>

        {renderTable()}

        <Box
          sx={{
            flexGrow: 1,
            flexBasis: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {createUnveil()}
        </Box>
      </Box>

      {/* Render animating stones */}
      {animatingStones.map((animStone) => (
        <AnimatingStone
          key={animStone.stone.id}
          stone={animStone.stone}
          startPos={animStone.startPos}
          targetPos={getTargetPosition(animStone.target)}
          onAnimationEnd={() => {
            setAnimatingStones((prev) => prev.filter((s) => s.stone.id !== animStone.stone.id));
          }}
        />
      ))}

      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>

      {createStoneDialog()}
      {createCompleteDialog()}

      {leavePrompt && (
        <GameDialog
          id="jade-cutting-leave-prompt"
          showBackdrop
          width="sm"
          height="20vh"
          onClose={() => setLeavePrompt(false)}
          title={t('Leave Jade Cutting?')}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              flexGrow: 1,
              mt: 5,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                textAlign: 'center',
              }}
            >
              {t('You will receive all stones that you have cut.')}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Box
              sx={{
                display: 'flex',
              }}
            >
              <GameButton
                onClick={() => {
                  setLeavePrompt(false);
                  playSfx('DialogClose');
                }}
              >
                {t('Cancel')}
              </GameButton>
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
              <GameButton
                sx={{ color: '#fc7e7e' }}
                onClick={() => {
                  setCuttingComplete(true);
                  playSfx('Cancel');
                }}
              >
                {t('Leave')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};

export default JadeCuttingGame;
