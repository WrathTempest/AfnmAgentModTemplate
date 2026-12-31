import { ManualArtwork } from './ManualArtwork';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Avatar, Box, Typography, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import { techniqueMap } from '../../data/techniques/techniques';
import { enchantmentMap } from '../../data/enchantment/enchantments';
import { getIconStroke } from '../../util/getIconStroke';
import type { RootState } from '../../store';
import { elementToColour, techniqueElements, type TechniqueElement } from '../../types/element';
import type { Technique } from '../../types/technique';
import { EnchantmentItem, HarmonyAugment } from '../../types/item';
import { rarityToColour } from '../../types/rarity';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { usePlaySfx } from '../audio/usePlaySfx';
import { realmToTier } from '../../types/realm';
import React, { useContext, useRef } from 'react';
import { isEqual } from 'lodash';
import { ResponsiveTypography } from '../mui/ResponsiveTypography';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { Lock, QuestionMark, Favorite, Coronavirus } from '@mui/icons-material';
import { craftingTechniqueTypeToBg } from '../../types/crafting';
import { t } from '../../util/translation';
import { getItemKey } from '../../util/itemMatching';
import { harmonyConfigs } from '../../harmony';
import { formatNumber } from '../../util/formatNumber';
import type { ItemComponentProps } from '../../types/components';
import { useGameButtonAction } from '../../mcp/useGameButtonAction';
import { GameDialogDepthContext } from './GameDialogDepthContext';
import { TechniqueAvatar } from './techniques/TechniqueAvatar';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../util/pillarTileLimits';

const attunementMarkerSchoolColours: Partial<Record<TechniqueElement, string>> = {
  cloud: '#00c2a8',
  weapon: '#5865f2',
};

const getAttunementMarkerBackground = (technique: Technique): string => {
  const schools = getTechniqueTypes(technique);
  if (schools.length === 1) {
    const schoolColour = attunementMarkerSchoolColours[schools[0]];
    if (schoolColour) return `radial-gradient(${schoolColour} 50%, black)`;
  }
  return getTechniqueBackgroundGradient(technique);
};

// ── Inner layer: pure rendering, no Redux subscriptions ──

interface ItemRendererProps extends ItemComponentProps {
  known: boolean;
  unusable: boolean;
  isFavorited: boolean;
}

type AttunementGemPreview = { technique: Technique } | { icon: string; background: string };

const ItemRenderer: React.FC<ItemRendererProps> = (props) => {
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const vfxContext = useContext(VfxContext);
  const actionRef = useRef<HTMLDivElement>(null);
  const actionScope = useContext(GameDialogDepthContext);
  useGameButtonAction(actionRef, actionScope?.priority ?? actionScope?.depth ?? 0, props.disabled, props.onClick,
    `Select ${t(props.item.displayName ?? props.item.name)} (${getItemKey(props.item)})`);

  const expeditionCount = useSelector((state: RootState) =>
    props.expedition
      ? (state.expedition.foundItems.find((entry) => entry.item.name === props.item.name)?.count ??
        0)
      : 0,
  );
  const item = props.item;

  const size = props.size ?? '75px';

  // Simple hash function to generate pseudo-random values from item name
  const hashCode = (str: string): number => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  };

  const generateCrackPattern = () => {
    const hash = hashCode(item.name);
    const angles: number[] = [];
    const positions: number[] = [];

    // Generate 3-5 random crack angles based on item name
    const numCracks = 3 + (hash % 3);
    for (let i = 0; i < numCracks; i++) {
      const seedValue = hash + i * 1000;
      angles.push((seedValue % 180) + 1);
      positions.push(45 + (seedValue % 10));
    }

    return angles
      .map(
        (angle, idx) =>
          `linear-gradient(${angle}deg, transparent ${positions[idx]}%, rgba(0,0,0,0.4) ${positions[idx] + 0.5}%, rgba(0,0,0,0.4) ${positions[idx] + 1}%, transparent ${positions[idx] + 1.5}%)`,
      )
      .join(',\n            ');
  };

  const getItemBg = () => {
    let rarity = item.rarity;

    if (item.kind === 'condensation_art' && item.enchantment) {
      rarity = item.enchantment.rarity;
    }

    return rarity === 'transcendent' ? 'white' : 'black';
  };

  const getItemHover = () => {
    let rarity = item.rarity;

    if (item.kind === 'condensation_art' && item.enchantment) {
      rarity = item.enchantment.rarity;
    }

    return rarity === 'transcendent' ? 'rgb(200,200,200)' : 'rgb(50,50,50)';
  };

  const getItemBgCol = () => {
    let col = rarityToColour[item.rarity];

    if (item.rarity === 'transcendent') {
      col = '#71bfb4';
    }

    if (item.kind === 'condensation_art' && item.enchantment) {
      col =
        item.enchantment.rarity === 'transcendent'
          ? '#71bfb4'
          : rarityToColour[item.enchantment.rarity];
    }

    return `radial-gradient(circle, ${col} 0%, ${col} 30%,  ${col}22 100%)`;
  };

  const createItemImage = () => {
    if (vfxContext.accessibilityMode) {
      return null;
    }

    if (props.item.kind === 'technique') {
      if (props.item.subKind === 'technique') {
        const technique = techniqueMap[props.item.technique];
        return (
          <>
            <Box
              style={{
                background: getTechniqueBackgroundGradient(technique),
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                pointerEvents: 'none',

                // Performance optimizations
                contain: 'layout',
              }}
            />
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(technique.icon)})`,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                backgroundSize: 'contain',
                pointerEvents: 'none',

                // Performance optimizations for image rendering
                contain: 'layout',

                imageRendering: 'auto',
              }}
            />
          </>
        );
      }
    } else if (props.item.kind === 'action') {
      const action = craftingTechniqueMap[props.item.technique];
      return (
        <>
          <Box
            style={{
              background: craftingTechniqueTypeToBg[action.type],
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              pointerEvents: 'none',

              // Performance optimizations
              contain: 'layout',
            }}
          />
          <Box
            style={{
              backgroundImage: `url(${safeUrlEncode(action.icon)})`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              backgroundSize: 'contain',
              pointerEvents: 'none',

              // Performance optimizations for image rendering
              contain: 'layout',

              imageRendering: 'auto',
            }}
          />
        </>
      );
    } else if (props.item.kind === 'blueprint') {
      let Icon = props.item.room.icon;

      if (typeof Icon === 'object') {
        Icon = QuestionMark;
      }

      return (
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(props.item.icon)})`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            backgroundSize: 'contain',
            pointerEvents: 'none',

            // Performance optimizations for image rendering
            contain: 'layout',

            imageRendering: 'auto',
          }}
        >
          <Icon sx={{ alignSelf: 'center' }} />
        </Box>
      );
    } else if (props.item.kind === 'manual') {
      return <ManualArtwork manual={props.item} />;
    }
    return (
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(props.item.icon)})`,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          backgroundSize: 'contain',
          pointerEvents: 'none',

          // Performance optimizations for image rendering
          contain: 'layout',

          imageRendering: 'auto',
        }}
      />
    );
  };

  const attunementPreviews =
    item.attunementGem && item.attunements
      ? item.attunements.flatMap<AttunementGemPreview>((attunement) => {
          if (attunement.crafting) {
            const action = craftingTechniqueMap[attunement.technique];
            return action
              ? [
                  {
                    icon: action.icon,
                    background: craftingTechniqueTypeToBg[action.type],
                  },
                ]
              : [];
          }

          const technique = techniqueMap[attunement.technique];
          return technique
            ? [
                {
                  technique,
                },
              ]
            : [];
        })
      : [];

  const attunementPreviewColumns =
    attunementPreviews.length === 1 ? 1 : attunementPreviews.length <= 4 ? 2 : 3;

  const createHarmonyPreview = (harmonyAugment: HarmonyAugment) => {
    const harmonyConfig = harmonyConfigs[harmonyAugment.type];
    const QualityIcon = harmonyConfig.icon;

    return (
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          bottom: '5px',
        }}
      >
        <QualityIcon
          sx={{
            alignSelf: 'center',
            fontSize: '100%',
            color: 'var(--afnm-itemcomponent-10-0)',
            strokeWidth: '1.5px',
            filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
            animation: 'starShine 3s infinite',
            '@keyframes starShine': {
              '0%': {
                color: '#FFD700',
                filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
              },
              '50%': {
                color: '#FFFF99',
                filter: 'drop-shadow(0 0 15px rgba(255, 255, 153, 0.8))',
              },
              '100%': {
                color: '#FFD700',
                filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
              },
            },
          }}
          style={cssVariableStyle({
            '--afnm-itemcomponent-10-0': harmonyConfig.iconColour,
            stroke: harmonyConfig.iconBorderColour,
          })}
        />
        <Box
          sx={{
            position: 'relative',
          }}
        >
          <Typography
            style={cssVariableStyle({
              '--afnm-itemcomponent-12-0': harmonyConfig.iconColour,
            })}
            sx={{
              fontSize: '100%',
              color: '#FFD700',
              mt: '-3px',
              lineHeight: '1px',
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.7))',
              animation: 'textShine 6s infinite',
              transform: 'translate(0)',

              '@keyframes textShine': {
                '0%': {
                  color: '#FFD700',
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                },
                '50%': {
                  color: 'var(--afnm-itemcomponent-12-0)',
                  filter: 'drop-shadow(0 0 12px rgba(255, 255, 153, 0.9))',
                },
                '100%': {
                  color: '#FFD700',
                  filter: 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))',
                },
              },
            }}
          >
            {props.item.harmonyAugment?.quality}
            {props.item.hiddenPotential ? '/' + props.item.hiddenPotential : ''}
          </Typography>
        </Box>
      </Box>
    );
  };

  return (
    <Box
      aria-label={t('{stacks} [[{stacks} | 1 : stack | stacks]] of {name}', {
        stacks: props.expedition ? expeditionCount : props.item.stacks,
        name: t(props.item.displayName ?? props.item.name),
      })}
      className="virtuoso-item"
      data-controller-key={getItemKey(props.item)}
      data-controller-default={props.controllerDefault ? 'true' : undefined}
      role={props.onClick && !props.disabled ? 'button' : 'figure'}
      ref={actionRef}
      tabIndex={0}
      onClick={!props.disabled ? props.onClick : undefined}
      onKeyDown={props.onKeyDown}
      onMouseEnter={() => {
        if (!props.disabled && props.onClick) {
          playSfx('Hover');
        }
      }}
      style={cssVariableStyle({
        '--afnm-itemcomponent-13-0': getItemBg(),
        '--afnm-itemcomponent-13-1': props.onClick && !props.disabled ? getItemHover() : undefined,
        '--afnm-itemcomponent-13-2': `calc(-${props.borderThickness ?? '5px'} - 1px)`,
        '--afnm-itemcomponent-13-3': `calc(-${props.borderThickness ?? '5px'} - 1px)`,
        '--afnm-itemcomponent-13-4': `calc(-${props.borderThickness ?? '5px'} - 1px)`,
        '--afnm-itemcomponent-13-5': `calc(-${props.borderThickness ?? '5px'} - 1px)`,
        '--afnm-itemcomponent-13-6': `
            ${generateCrackPattern()},
            radial-gradient(circle at 20% 30%, transparent 1px, rgba(0,0,0,0.25) 1px, transparent 2px),
            radial-gradient(circle at 60% 70%, transparent 1px, rgba(0,0,0,0.2) 1px, transparent 2px),
            radial-gradient(circle at 80% 20%, transparent 1px, rgba(255,255,255,0.12) 1px, transparent 2px),
            radial-gradient(circle at 40% 80%, transparent 1px, rgba(0,0,0,0.25) 1px, transparent 2px)
          `,
        '--afnm-itemcomponent-13-7': `
            linear-gradient(to right, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to left, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to bottom, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to top, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'})
          `,
        '--afnm-itemcomponent-13-8': `
            linear-gradient(to right, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to left, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to bottom, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'}),
            linear-gradient(to top, white 0, white ${props.borderThickness ?? '5px'}, transparent ${props.borderThickness ?? '5px'})
          `,
        border: `${props.borderThickness ?? '5px'} outset ` + getItemBorderCol(props.item.kind),
        cursor: props.onClick && !props.disabled ? 'pointer' : undefined,
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
      })}
      sx={{
        position: 'relative',
        background: 'var(--afnm-itemcomponent-13-0)',

        '&:hover': {
          background: 'var(--afnm-itemcomponent-13-1, var(--afnm-itemcomponent-13-0))',
        },

        userSelect: 'none',

        // Performance optimizations
        contain: 'layout style',

        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
        willChange: 'auto',

        // Inner border texture
        boxShadow: `
          inset 0 0 0 1px rgba(0,0,0,0.6),
          inset 0 0 0 2px rgba(255,255,255,0.2),
          inset 2px 2px 3px rgba(0,0,0,0.5),
          inset -2px -2px 3px rgba(255,255,255,0.3),
          0 2px 4px rgba(0,0,0,0.4),
          0 0 0 1px rgba(0,0,0,0.3)
        `,

        // Outer border cracks and texture (masked to border only)
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 'var(--afnm-itemcomponent-13-2)',
          left: 'var(--afnm-itemcomponent-13-3)',
          right: 'var(--afnm-itemcomponent-13-4)',
          bottom: 'var(--afnm-itemcomponent-13-5)',
          pointerEvents: 'none',
          background: 'var(--afnm-itemcomponent-13-6)',
          opacity: 0.42,
          zIndex: 10,
          // Mask to only show on border area
          maskImage: 'var(--afnm-itemcomponent-13-7)',
          maskComposite: 'add',
          WebkitMaskImage: 'var(--afnm-itemcomponent-13-8)',
          WebkitMaskComposite: 'source-over',
        },
      }}
    >
      <Box
        style={{
          background: getItemBgCol(),
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,

          // Performance optimizations for background rendering
          contain: 'layout',
        }}
      />
      {createItemImage()}
      {attunementPreviews.length > 0 && !vfxContext.accessibilityMode && (
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset:
              attunementPreviews.length >= 3 && attunementPreviews.length <= 4 ? '11% 16%' : '11%',
            display: 'grid',
            gridTemplateColumns: `repeat(${attunementPreviewColumns}, minmax(0, 1fr))`,
            gridAutoRows: '1fr',
            placeContent: 'center',
            justifyItems: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
            zIndex: 2,
          }}
        >
          {attunementPreviews.map((preview, index) => {
            const count = attunementPreviews.length;
            const lastRowCount = count % attunementPreviewColumns;
            const isLastRow = index >= count - lastRowCount && lastRowCount !== 0;
            const techniqueAvatarScale =
              count === 1
                ? 1
                : count === 2
                  ? 0.8
                  : count === 3
                    ? index === 0
                      ? 0.75
                      : 0.72
                    : count === 4
                      ? 0.62
                      : count <= 6
                        ? 0.48
                        : 0.4;
            const centeredLastRowColumn =
              lastRowCount === 1
                ? 2
                : lastRowCount === 2 && index === count - 1
                  ? attunementPreviewColumns
                  : undefined;

            return (
              <Box
                key={`${'technique' in preview ? preview.technique.name : preview.icon}-${index}`}
                sx={{
                  width: count === 1 ? '58%' : count <= 3 ? '90%' : count <= 6 ? '78%' : '62%',
                  maxWidth: '32px',
                  aspectRatio: '1',
                  gridColumn:
                    count === 3 && index === 0
                      ? '1 / -1'
                      : isLastRow && centeredLastRowColumn !== undefined
                        ? centeredLastRowColumn
                        : undefined,
                  transform:
                    lastRowCount === 2 && isLastRow
                      ? index === count - 2
                        ? 'translateX(65%)'
                        : 'translateX(-65%)'
                      : undefined,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {'technique' in preview ? (
                  <TechniqueAvatar
                    technique={preview.technique}
                    size="small"
                    style={{
                      transform: `scale(${techniqueAvatarScale})`,
                      transformOrigin: 'center',
                    }}
                  />
                ) : (
                  <Avatar
                    src={preview.icon}
                    alt=""
                    sx={{
                      width: '100%',
                      height: '100%',
                      border: '1px outset gold',
                      background: preview.background,
                    }}
                  />
                )}
              </Box>
            );
          })}
        </Box>
      )}
      {props.item.realm !== 'any' && !props.item.hideRealmTier && (
        <Typography
          className="virtuoso-item-text"

          aria-hidden="true"
          sx={{
            color: 'white',
            fontSize: '90%',
            position: 'absolute',
            left: '5px',
            top: '0px',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            opacity: 0.5,

            // Performance optimizations for text rendering
            textRendering: 'optimizeSpeed',

            fontDisplay: 'swap',
          }}
        >
          {t(realmToTier[props.item.realm])}
        </Typography>
      )}
      {props.item.enchantment && (
        <Box
          style={{
            background: rarityToColour[props.item.enchantment.rarity],
          }}
          sx={{
            position: 'absolute',
            right: '5px',
            top: '5px',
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
              textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            }}
          >
            {t(realmToTier[props.item.enchantment.realm])}
          </Typography>
        </Box>
      )}
      {(props.item.stacks > 1 || props.showIfZero || props.producesRange) &&
        (!props.removeOverlays || props.showStackCount) && (
          <Box
            sx={{
              position: 'absolute',
              right: 0,
              bottom: 0,
              width: '100%',
              height: '24px',
              textAlign: 'right',
            }}
          >
            {props.producesRange &&
            (props.producesRange.min !== props.item.stacks ||
              props.producesRange.max !== props.item.stacks) ? (
              <ResponsiveTypography
                fontSize="120%"
                sx={{
                  color: 'white',
                  whiteSpace: 'nowrap',
                  lineHeight: 1,
                  textAlign: 'right',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {props.producesRange.min === props.producesRange.max
                  ? `(${props.producesRange.min})`
                  : `(${props.producesRange.min}-${props.producesRange.max})`}
              </ResponsiveTypography>
            ) : (
              (props.item.stacks > 1 || props.showIfZero) && (
                <ResponsiveTypography
                  fontSize="120%"
                  sx={{
                    color: 'white',
                    whiteSpace: 'nowrap',
                    lineHeight: 1,
                    textAlign: 'right',
                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {formatNumber(props.item.stacks)}
                </ResponsiveTypography>
              )
            )}
          </Box>
        )}
      {props.item.harmonyAugment &&
        (props.item.harmonyAugment.quality > 0 || props.item.hiddenPotential) &&
        createHarmonyPreview(props.item.harmonyAugment)}
      {Boolean(item.attunements?.length) && !props.removeOverlays && (
        <Box
          aria-label={t('Attunements: {count}', { count: item.attunements?.length ?? 0 })}
          role="img"
          style={{ top: `calc(-${props.borderThickness ?? '5px'} / 2)` }}
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-evenly',
            width: '80%',
            height: '15px',
            pointerEvents: 'none',
            zIndex: 11,
          }}
        >
          {item.attunements?.map((attunement, index) => (
            <Box
              key={`${attunement.technique}-${index}`}
              aria-hidden="true"
              sx={{
                width: '12px',
                flex: '0 0 12px',
                minWidth: 0,
                aspectRatio: '1',
                transform: 'rotate(45deg)',
                border: '1px solid rgba(0,0,0,0.8)',
                borderRadius: '1px',
                background: techniqueMap[attunement.technique]
                  ? getAttunementMarkerBackground(techniqueMap[attunement.technique])
                  : elementToColour.none,
                boxShadow: '0 0 0 1px rgba(0,0,0,0.7), inset 1px 1px 0 rgba(255,255,255,0.5)',
              }}
            />
          ))}
        </Box>
      )}
      {props.equipped && (
        <Typography
          sx={{
            color: 'white',
            fontSize: '110%',
            position: 'absolute',
            left: 1,
            bottom: 15,
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {t('Equipped')}
        </Typography>
      )}
      {props.known && !props.removeOverlays && (
        <Typography
          sx={{
            fontSize: '150%',
            color: '#ff7070',
            position: 'absolute',
            left: 3,
            bottom: 15,
            textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            transform: 'rotate3d(0,0,1,-0.1turn)',
          }}
        >
          {t('Known')}
        </Typography>
      )}
      {props.unusable && !props.removeOverlays && (
        <Typography
          sx={{
            fontSize: '150%',
            color: '#ff7070',
            position: 'absolute',
            left: 3,
            bottom: 15,
            textShadow: '-2px 2px 0 #000, 2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000',
            transform: 'rotate3d(0,0,1,-0.1turn)',
          }}
        >
          {t('Maxed')}
        </Typography>
      )}
      {props.item.kind === 'enchantment' &&
        (() => {
          const enchItem = props.item as EnchantmentItem;
          const enchantment =
            enchantmentMap[`${enchItem.targetKind}_${enchItem.enchantmentKind}_${enchItem.rarity}`];
          return (
            <Box
              sx={{
                position: 'absolute',
                width: '120%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                bottom: '-5px',
                left: '5px',
                transform: 'translate3d(-15%, 0, 0)',
              }}
            >
              <ResponsiveTypography
                fontSize="100%"
                sx={{
                  whiteSpace: 'nowrap',
                  textAlign: 'center',
                  color: 'white',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  transform: 'rotate3d(0,0,1,-0.1turn)',
                }}
              >
                {enchantment ? t(enchantment.displayName ?? enchantment.name) : ''}
              </ResponsiveTypography>
            </Box>
          );
        })()}
      {props.disabled && (
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            background: 'rgba(0,0,0,0.5)',
            pointerEvents: 'none',
          }}
        />
      )}
      {props.inLoadout && !props.removeOverlays && (
        <Lock
          sx={{
            position: 'absolute',
            top: '5px',
            left: '5px',
            color: 'gold',
            strokeWidth: '1px',
            filter: 'drop-shadow(0 0 3px rgba(0, 0, 0, 0.8))',
            width: '18px',
            height: '18px',
          }}
          style={{
            stroke: getIconStroke(theme),
          }}
        />
      )}
      {item.corruption && !props.removeOverlays && (
        <Coronavirus
          aria-label={t('Corrupted item')}
          sx={{
            position: 'absolute',
            right: '5px',
            color: '#a86fd1',
            strokeWidth: '1px',
            filter: 'drop-shadow(0 0 4px rgba(120, 40, 180, 0.85))',
            width: '18px',
            height: '18px',
            animation: 'corruptionPulse 2.4s infinite',
            '@keyframes corruptionPulse': {
              '0%': {
                color: '#a86fd1',
                filter: 'drop-shadow(0 0 3px rgba(120, 40, 180, 0.6))',
              },
              '50%': {
                color: '#d49bff',
                filter: 'drop-shadow(0 0 8px rgba(180, 100, 220, 0.9))',
              },
              '100%': {
                color: '#a86fd1',
                filter: 'drop-shadow(0 0 3px rgba(120, 40, 180, 0.6))',
              },
            },
          }}
          style={{
            top: props.item.enchantment ? '28px' : '5px',
            stroke: getIconStroke(theme),
          }}
        />
      )}
      {props.isFavorited && !props.removeOverlays && (
        <Favorite
          sx={{
            position: 'absolute',
            bottom: '0',
            left: '50%',
            color: '#ff4d6d',
            strokeWidth: '1px',
            filter: 'drop-shadow(0 0 3px rgba(0, 0, 0, 0.8))',
            width: '18px',
            height: '18px',
            transform: 'translateX(-50%)',
          }}
          style={{
            stroke: getIconStroke(theme),
          }}
        />
      )}
    </Box>
  );
};

const MemoItemRenderer = React.memo(ItemRenderer, isEqual);

// ── Outer layer: extracts Redux-derived booleans via primitive-returning selectors ──
// useSelector with boolean return uses === comparison, so the inner renderer
// only re-renders when known/unusable actually change, not on every store update.

const ItemComponent: React.FC<ItemComponentProps> = (props) => {
  const item = props.item;

  const known = useSelector((state: RootState) => {
    if (props.hideKnown) return false;
    if (item.kind === 'recipe') {
      return !!state.inventory.recipes.find((e) => e.name === item.name);
    }
    if (item.kind === 'action') {
      return !!state.player.player.craftingTechniques.find((e) => e.technique === item.name);
    }
    if (item.kind === 'technique' && item.subKind === 'technique') {
      return !!state.player.player.knownTechniques.find((e) => e.name === item.name);
    }
    if (item.kind === 'manual') {
      return !!state.player.knownManuals.find((e) => e.name === item.name);
    }
    return false;
  });

  const unusable = useSelector((state: RootState) => {
    if (item.kind === 'fruit' && item.subKind === 'affinity') {
      const player = state.player.player;
      return (
        techniqueElements
          .filter((e) => item.amounts[e])
          .filter((e) => player.affinities[e] < item.max).length === 0
      );
    }
    if (
      item.kind === 'pill' &&
      item.pillKind === 'consumable' &&
      item.flagEffect?.flag === 'bonusTiles'
    ) {
      return getPillarBonusTileCount(state.gameData.flags) >= MAX_PILLAR_BONUS_TILES;
    }
    return false;
  });

  const isFavorited = useSelector((state: RootState) => {
    if (props.hideFavouriteOverlay) return false;
    const key = getItemKey(item);
    return (state.inventory.favoritedItems ?? []).includes(key);
  });

  return (
    <MemoItemRenderer {...props} known={known} unusable={unusable} isFavorited={isFavorited} />
  );
};

export default ItemComponent;
