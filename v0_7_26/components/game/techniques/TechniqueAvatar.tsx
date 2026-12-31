import { WaterDrop } from '@mui/icons-material';
import { Avatar, Box, SxProps, Theme, Typography, useTheme } from '@mui/material';
import React, { useContext } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Technique, stanceRestrictionToName } from '../../../types/technique';
import type { CombatEntity } from '../../../types/entity';
import { getFullItem } from '../../../util/getFullItem';
import { getIconStroke } from '../../../util/getIconStroke';
import { getTechniqueBackgroundGradient } from '../../../util/getTechniqueBackgroundGradient';
import { getTechniqueDropletCost } from '../../../util/getTechniqueDropletCost';
import { getVariablesFromEntity } from '../../../util/getVariablesFromEntity';
import { safeUrlEncode } from '../../../util/safeUrlEncode';
import { t } from '../../../util/translation';
import { VfxContext } from '../../contexts/vfx/vfxContext';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';

const sizeMap = {
  small: '32px',
  medium: '48px',
  large: '64px',
};

const iconSizeMap = {
  small: '14px',
  medium: '16px',
  large: '18px',
};

const textShadow = '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000';
const overlayText = { color: 'white', fontWeight: 600, textShadow, whiteSpace: 'nowrap' };

interface TechniqueAvatarProps {
  technique: Technique;
  /** Entity whose live combat stats should adjust the displayed cost. */
  entity?: CombatEntity;
  size?: 'small' | 'medium' | 'large';
  showStanceRestriction?: boolean;
  showEnhancement?: boolean;
  enhancementPosition?: 'top' | 'bottom';
  showItemCosts?: boolean;
  showUnknown?: boolean;
  sx?: SxProps<Theme>;
  style?: React.CSSProperties;
  onClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
}

interface ItemCostOverlayProps {
  itemCosts: { itemName: string; amount: number }[];
  size: 'small' | 'medium' | 'large';
  inventory: { name: string; stacks: number }[];
}

const ItemCostOverlay: React.FC<ItemCostOverlayProps> = ({ itemCosts, size, inventory }) => {
  const itemIconSize = {
    small: '12px',
    medium: '14px',
    large: '18px',
  };

  const iconPx = itemIconSize[size];

  // Show at most 2 items
  const displayItems = itemCosts.slice(0, 2);
  const hasMore = itemCosts.length > 2;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '1px',
        pointerEvents: 'none',
      }}
    >
      {displayItems.map((cost, index) => {
        const item = getFullItem({ name: cost.itemName, stacks: 1 });
        const inventoryItem = inventory.find((i) => i.name === cost.itemName);
        const hasEnough = (inventoryItem?.stacks ?? 0) >= cost.amount;

        return (
          <Box
            key={index}
            sx={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                backgroundSize: 'cover',
                borderRadius: '2px',
                border: '1px solid rgba(0,0,0,0.5)',
              }}
              style={{
                width: iconPx,
                height: iconPx,
                backgroundImage: `url(${safeUrlEncode(item.icon)})`,
              }}
            />
            <Typography
              style={{
                color: hasEnough ? 'white' : '#ff6666',
              }}
              sx={{
                lineHeight: '10px',
                fontWeight: 600,
                ml: '2px',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {cost.amount}
            </Typography>
          </Box>
        );
      })}
      {hasMore && (
        <Typography sx={{ color: 'white', lineHeight: '10px', opacity: 0.7 }}>
          +{itemCosts.length - 2}
        </Typography>
      )}
    </Box>
  );
};

export const TechniqueAvatar = React.forwardRef<HTMLDivElement, TechniqueAvatarProps>(
  (
    {
      technique,
      entity,
      size = 'medium',
      showStanceRestriction = false,
      showEnhancement = false,
      enhancementPosition = 'bottom',
      showItemCosts = false,
      showUnknown = false,
      sx,
      style,
      onClick,
      onContextMenu,
      onMouseEnter,
      onMouseLeave,
    },
    ref,
  ) => {
    const theme = useTheme();
    const vfxContext = useContext(VfxContext);
    const inventory = useSelector((state: RootState) => state.inventory);
    const pixelSize = sizeMap[size];
    const iconSize = iconSizeMap[size];

    const dropletCost = getTechniqueDropletCost(
      technique,
      entity ? getVariablesFromEntity(entity).get('dropletCostReduction') : 0,
    );
    const hasDropletCost = dropletCost > 0;
    const hasItemCosts = showItemCosts && technique.itemCosts && technique.itemCosts.length > 0;
    const restriction =
      showStanceRestriction && technique.stanceRestriction
        ? t(stanceRestrictionToName[technique.stanceRestriction])
        : undefined;
    const enhancement =
      showEnhancement && technique.enhancement && technique.enhancement > 0
        ? t('+{value}', { value: technique.enhancement })
        : undefined;
    const topEnhancement = enhancementPosition === 'top' ? enhancement : undefined;

    return (
      <Box
        ref={ref}
        role="figure"
        aria-label={t(technique.displayName ?? technique.name)}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
          width: pixelSize,
          height: pixelSize,
          ...style,
        }}
        sx={[
          {
            position: 'relative',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Avatar
          data-controller-context-label={onContextMenu ? t('Edit') : undefined}
          role={onClick || onContextMenu ? 'button' : 'img'}
          tabIndex={onClick || onContextMenu ? 0 : undefined}
          aria-label={t(technique.displayName ?? technique.name)}
          sx={{
            border: '1px outset gold',
            userSelect: 'none',
          }}
          src={vfxContext.accessibilityMode ? '' : technique.icon}
          onClick={onClick}
          onContextMenu={onContextMenu}
          style={{
            width: pixelSize,
            height: pixelSize,
            background: getTechniqueBackgroundGradient(technique),
            cursor: onClick ? 'pointer' : undefined,
          }}
        />
        {(restriction || topEnhancement) && (
          <Box
            sx={{
              top: 0,
              left: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              gap: '2px',
              pointerEvents: 'none',
            }}
          >
            {restriction &&
              (topEnhancement ? (
                <Box
                  sx={{
                    position: 'relative',
                    minWidth: 0,
                    flex: 1,
                    fontSize: theme.typography.body1.fontSize,
                  }}
                >
                  <ResponsiveTypography sx={{ ...overlayText, lineHeight: 1.2 }}>
                    {restriction}
                  </ResponsiveTypography>
                </Box>
              ) : (
                <Typography sx={{ ...overlayText, lineHeight: '10px' }}>{restriction}</Typography>
              ))}
            {topEnhancement && (
              <Typography sx={{ ...overlayText, flexShrink: 0, ml: 'auto', lineHeight: 1.2 }}>
                {topEnhancement}
              </Typography>
            )}
          </Box>
        )}
        {enhancement && enhancementPosition === 'bottom' && (
          <Typography
            sx={{ ...overlayText, position: 'absolute', bottom: 0, right: 0, lineHeight: '10px' }}
          >
            {enhancement}
          </Typography>
        )}
        {/* Droplet Cost Overlay (bottom-left) */}
        {hasDropletCost && (
          <Box
            style={{
              bottom: hasItemCosts ? iconSize : 0,
            }}
            sx={{
              position: 'absolute',
              left: 'var(--droplet-cost-offset, 0px)',
              display: 'flex',
              alignItems: 'flex-end',
              gap: '1px',
            }}
          >
            <Typography
              style={{
                textShadow: textShadow,
              }}
              sx={{ color: 'white', lineHeight: '10px', fontWeight: 600 }}
            >
              {dropletCost}
            </Typography>
            <WaterDrop
              sx={{
                color: 'gold',
                strokeWidth: '1px',
              }}
              style={{
                stroke: getIconStroke(theme),
                width: iconSize,
                height: iconSize,
              }}
            />
          </Box>
        )}
        {/* Item Costs Overlay (bottom-left, below droplet) */}
        {hasItemCosts && (
          <ItemCostOverlay
            itemCosts={technique.itemCosts!}
            size={size}
            inventory={inventory.items}
          />
        )}
        {/* Unknown Technique Overlay */}
        {showUnknown && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'rgba(0,0,0,0.65)',
              borderRadius: '50%',
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              style={{
                textShadow: textShadow,
                fontSize: pixelSize,
              }}
              sx={{
                fontWeight: 800,
                color: '#ff4444',
                lineHeight: 1,
              }}
            >
              ✕
            </Typography>
          </Box>
        )}
      </Box>
    );
  },
);

TechniqueAvatar.displayName = 'TechniqueAvatar';
