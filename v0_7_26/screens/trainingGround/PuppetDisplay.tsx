import { Box, Typography } from '@mui/material';
import { PuppetType } from '../../types/trainingGround';
import { safeUrlEncode } from '../../util/safeUrlEncode';

// Import wood pattern for base plates
import woodPattern from '../../assets/screens/library/wood-pattern.png';
import { t } from '../../util/translation';

interface PuppetDisplayProps {
  puppet: PuppetType;
  index: number;
  puppetProgress: Record<string, number>; // This is now flags
  puppetTypes: PuppetType[];
  onPuppetClick: (puppet: PuppetType) => void;
  getPuppetTier: (puppetId: string) => number;
}

export const PuppetDisplay: React.FC<PuppetDisplayProps> = ({
  puppet,
  index: _index,
  puppetProgress: _puppetProgress,
  puppetTypes: _puppetTypes,
  onPuppetClick,
  getPuppetTier,
}) => {
  const progress = getPuppetTier(puppet.id);
  const nextTier = progress + 1; // Assume max tier 50 for now

  return (
    <>
      <Box
        role="button"
        tabIndex={0}
        key={`puppet-${puppet.id}`}
        sx={{
          position: 'relative',
          cursor: 'pointer',
          width: '280px', // Match the base plate width
          height: '230px', // Reasonable height without massive padding
          '&:hover .puppet-display': {
            transform: 'scale(1.05)',
          },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'end',
          zIndex: 101,
        }}
        onClick={() => onPuppetClick(puppet)}
      >
        {/* Pedestal/Base with 3D effect */}
        <Box
          sx={{
            position: 'relative',
            width: '280px',
            height: '80px',
            background: '#4f2500',
            border: '3px outset #1a0b00',
            borderRadius: '8px',
            transform: 'perspective(100px) rotateX(60deg)', // Clean 3D perspective for base plate
            transformOrigin: 'center bottom',
            overflow: 'hidden',
          }}
        >
          {/* Wood pattern overlay */}
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              opacity: 0.2,
              backgroundColor: '#4f2500',
            }}
            style={{
              backgroundImage: `url(${safeUrlEncode(woodPattern)})`,
            }}
          />
        </Box>

        {/* Puppet Display */}
        <Box
          className="puppet-display"
          sx={{
            position: 'absolute',
            width: '240px',
            height: '200px', // Reduced height to fit just the puppet
            left: '20px',
            bottom: '63px', // Position above the base plate so puppet sits on it
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            transition: 'transform 0.3s ease',
            transformOrigin: 'center bottom',
            pointerEvents: 'none',
          }}
        >
          {/* Simple puppet image display */}
          <Box
            component="img"
            src={puppet.image}
            alt={puppet.name}
            sx={{
              width: '200px',
              height: '200px',
              objectFit: 'cover',
            }}
            style={{
              filter: puppet.isBeast
                ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
                : undefined,
            }}
          />
        </Box>

        {/* Front face of base - full width box effect */}
        <Box
          key={`nameplate-${puppet.id}`}
          sx={{
            zIndex: 100,
            pointerEvents: 'none', // Allow clicks to pass through to puppet
          }}
        >
          {/* Full width front face matching base plate */}
          <Box
            sx={{
              width: '280px', // Match base plate width
              height: '60px', // Increased height for better proportions
              background: '#4f2500',
              border: '3px outset #1a0b00',
              borderRadius: '4px',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
            }}
          >
            {/* Wood pattern overlay on front face */}
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                top: 0,
                left: 0,
                opacity: 0.2,
                backgroundColor: '#4f2500',
                borderRadius: '2px',
              }}
              style={{
                backgroundImage: `url(${safeUrlEncode(woodPattern)})`,
              }}
            />

            {/* Central nameplate inset */}
            <Box
              sx={{
                background: '#ffd664ff',
                border: '2px outset goldenrod',
                borderRadius: '4px',
                position: 'relative',
                px: 2,
                py: 1,
                overflow: 'hidden',
                width: '200px',
                textAlign: 'center',
                zIndex: 1,
              }}
            >
              {/* Metallic highlight */}
              <Box
                sx={{
                  position: 'absolute',
                  height: '300%',
                  width: '15px',
                  top: '-120%',
                  right: '30px',
                  background: '#fffbb5',
                  transform: 'rotate3d(0,0,1,-0.2turn)',
                  opacity: 0.3,
                }}
              />

              {/* Puppet name and tier */}
              <Typography
                sx={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#4a3a1a',
                  textShadow: '1px 1px 1px rgba(255, 255, 255, 0.8)',
                  fontFamily: 'fancyFont',
                  letterSpacing: '0.5px',
                  lineHeight: 1.1,
                }}
              >
                {t(puppet.name)}
                <br />
                {t('Tier {tier}', { tier: nextTier })}
              </Typography>
            </Box>

            {/* Edge highlights for 3D effect */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '2px',
                background:
                  'linear-gradient(90deg, rgba(255,248,220,0.6) 0%, rgba(255,248,220,0.8) 50%, rgba(255,248,220,0.6) 100%)',
                borderRadius: '2px 2px 0 0',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                width: '2px',
                background:
                  'linear-gradient(180deg, rgba(255,248,220,0.6) 0%, rgba(255,248,220,0.4) 100%)',
                borderRadius: '2px 0 0 2px',
              }}
            />
          </Box>
        </Box>
      </Box>
    </>
  );
};
