import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { CropTooltip } from '../../components/tooltip/CropTooltip';
import { CropReference } from '../../types/reduxState';

interface ConnectedCropTooltipProps {
  cropRef: CropReference;
  growthBoost?: number;
  yieldBoost?: number;
  showEffectPreview?: boolean;
  showItemPreview?: boolean;
}

// Subscribes to player/inventory/breakthrough itself, so the grid tile does not
// have to. The tile only mounts this via GameTooltip's lazy provider (on hover),
// which keeps those redux subscriptions off the tile and lets the tile be
// memoized without re-rendering on every inventory/player change.
export const ConnectedCropTooltip: React.FC<ConnectedCropTooltipProps> = ({
  cropRef,
  growthBoost,
  yieldBoost,
  showEffectPreview,
  showItemPreview,
}) => {
  const player = useSelector((state: RootState) => state.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  return (
    <CropTooltip
      cropRef={cropRef}
      player={player.player}
      inventory={inventory}
      breakthrough={breakthrough}
      growthBoost={growthBoost}
      yieldBoost={yieldBoost}
      showEffectPreview={showEffectPreview}
      showItemPreview={showItemPreview}
    />
  );
};
