import { inlineDimension } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import { HelpOutlined } from '@mui/icons-material';
import { lifeformMap } from '../../data/life/forms/forms';

/**
 * Circular portrait for a single lifeform species. Falls back to a dashed
 * "unknown" placeholder when no species is set or the name is unrecognised.
 * Shared by the figment roster and the role slots so both stay in sync.
 *
 * `overrideImage` lets a figment with an uploaded custom image package show
 * that art in place of the species image (the species circle still resolves
 * its placeholder/border from the species name).
 */
export function FigmentAvatar({
  speciesName,
  size,
  overrideImage,
}: {
  speciesName: string | undefined;
  size: number;
  overrideImage?: string;
}) {
  const form = speciesName ? lifeformMap[speciesName] : undefined;
  if (!form) {
    return (
      <Box
        sx={{
          borderRadius: '50%',
          border: '1px dashed rgba(200, 170, 110, 0.4)',
          background: 'rgba(0, 0, 0, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
        style={{
          width: inlineDimension(size),
          height: inlineDimension(size),
        }}
      >
        <HelpOutlined
          sx={{ color: 'rgba(200, 170, 110, 0.5)' }}
          style={{
            fontSize: size * 0.55,
          }}
        />
      </Box>
    );
  }
  return (
    <Box
      component="img"
      src={overrideImage ?? form.image}
      sx={{
        borderRadius: '50%',
        border: '1px solid rgba(220, 180, 100, 0.6)',
        objectFit: 'cover',
        flexShrink: 0,
      }}
      style={{
        width: inlineDimension(size),
        height: inlineDimension(size),
      }}
    />
  );
}

/**
 * Composite portrait: the primary species as the main circle with the
 * secondary species tucked into the bottom-right as a smaller satellite.
 * When `showEmptySecondary` is false the satellite is omitted entirely if
 * no secondary species is set (used where an empty secondary slot would be
 * noise rather than information).
 */
export function FigmentPortrait({
  primarySpecies,
  size,
  overrideImage,
}: {
  primarySpecies: string | undefined;
  size: number;
  overrideImage?: string;
}) {
  return (
    <Box sx={{ position: 'relative', flexShrink: 0 }}>
      <FigmentAvatar speciesName={primarySpecies} size={size} overrideImage={overrideImage} />
    </Box>
  );
}
