import { Box, Typography } from '@mui/material';
import React from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { discordReporters, discordReporterCounts } from '../../data/credits/discordReporters';
import { Rarity, rarityToColour } from '../../types/rarity';
import { t } from '../../util/translation';
import { GlowGem, GoldDivider } from './goldGlow';
import { GOLD, GOLD_DEEP } from './menuPalette';

const manualDesigners = ['Helena', 'Prim', 'sloebslo', 'Vadym', 'Yinan', '⋆｡˚ ୨✿୧『𝓷𝔂𝓪𝓷♡』୨✿୧˚｡⋆'];

/** Prolific-reporter tiers, mapped onto the game's rarity ramp. A reporter's
 *  name (and its star) takes the colour and glow of the highest tier their
 *  report count clears, so the most prolific reporters read as the rarest
 *  finds. Ordered high-to-low; the first cleared threshold wins. */
const REPORTER_TIERS: { min: number; rarity: Rarity; glow: number }[] = [
  { min: 200, rarity: 'transcendent', glow: 14 },
  { min: 100, rarity: 'incandescent', glow: 12 },
  { min: 50, rarity: 'resplendent', glow: 9 },
  { min: 25, rarity: 'empowered', glow: 7 },
  { min: 10, rarity: 'qitouched', glow: 5 },
];

const reporterTier = (count: number) => REPORTER_TIERS.find((tier) => count >= tier.min);

/** A single inscribed contributor: small gold role caption above a large
 *  calligraphic name. No boxes; spacing and type carry the hierarchy. */
const Inscription: React.FC<{ role: string; name: string; lead?: boolean }> = ({
  role,
  name,
  lead,
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
    }}
  >
    <Typography
      style={{
        color: GOLD,
        marginBottom: lead ? '4px' : '2px',
      }}
      sx={{
        fontFamily: 'fancyFont',
        fontSize: '80%',
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
        opacity: 0.78,
      }}
    >
      {role}
    </Typography>
    <Typography
      style={{
        textShadow: lead
          ? `0 0 22px rgba(227,194,122,0.45), 0 2px 4px rgba(0,0,0,0.5)`
          : '0 1px 3px rgba(0,0,0,0.5)',
        fontSize: lead ? '280%' : '185%',
      }}
      sx={{
        fontFamily: 'fancyFont',
        lineHeight: 1,
        color: '#f3e7cf',
      }}
    >
      {name}
    </Typography>
  </Box>
);

const CreditHeading = ({ children }: React.PropsWithChildren) => (
  <Typography
    style={{
      color: GOLD,
    }}
    sx={{
      fontFamily: 'fancyFont',
      fontSize: '130%',
      letterSpacing: '0.1em',
      mb: '6px',
    }}
  >
    {children}
  </Typography>
);

const CreditNames = ({ children }: React.PropsWithChildren) => (
  <Box
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      maxWidth: '760px',
      rowGap: '6px',
      color: '#e8dcc4',
      opacity: 0.9,
      fontSize: '96%',
    }}
  >
    {children}
  </Box>
);

const CreditSeparator = () => (
  <Box
    component="span"
    sx={{ mx: '8px', opacity: 0.7 }}
    style={{
      color: GOLD_DEEP,
    }}
  >
    &middot;
  </Box>
);

export const CreditsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <GameDialog
      id="main-menu-credits"
      onClose={onClose}
      showBackdrop
      width="md"
      height="80vh"
      removePad
      title={t('Credits')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          alignItems: 'center',
          overflowY: 'auto',
          px: 5,
          pt: 5,
          pb: 5,
        }}
      >
        <Inscription role={t('Programming, Design, Content, Art, Writing')} name="Lyeeedar" lead />

        <Box sx={{ height: '30px', minHeight: '30px' }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '30px',
            width: '100%',
          }}
        >
          <Inscription role={t('Programming, Design, Content, Art, Writing')} name="Grinjombo" />
          <Inscription role={t('Art')} name="Shadow Mukes" />
          <Inscription role={t('Art')} name="Selunae" />
          <Inscription role={t('Programming')} name="3hara" />
          <Inscription role={t('Writing')} name="Lyra Sinclaire/Primalsong" />
          <Inscription role={t('Content')} name="Ari" />
        </Box>

        <Box sx={{ height: '44px', minHeight: '44px' }} />
        <GoldDivider />
        <Box sx={{ height: '24px' }} />

        <CreditHeading>{t('Manual Design')}</CreditHeading>
        <CreditNames>
          {manualDesigners.map((name, i) => (
            <React.Fragment key={name}>
              {i > 0 && <CreditSeparator />}
              <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
                {name}
              </Box>
            </React.Fragment>
          ))}
        </CreditNames>

        <Box sx={{ height: '30px', minHeight: '30px' }} />
        <GoldDivider />
        <Box sx={{ height: '24px' }} />

        <CreditHeading>{t('Discord Bug And Feature Reporters')}</CreditHeading>
        <Typography
          style={{
            color: GOLD,
          }}
          sx={{
            fontSize: '78%',
            opacity: 0.55,
            letterSpacing: '0.06em',
            mb: '18px',
          }}
        >
          {t('With thanks for every report.')}
        </Typography>

        <CreditNames>
          {discordReporters.map((name, i) => {
            const count = discordReporterCounts[name] ?? 0;
            const tier = reporterTier(count);
            const tierColour = tier ? rarityToColour[tier.rarity] : undefined;
            return (
              <React.Fragment key={`${name}-${i}`}>
                {i > 0 && <CreditSeparator />}
                <GameTooltip
                  provider={() => (
                    <GameTooltipBox>
                      <Typography
                        style={{
                          color: GOLD,
                        }}
                        sx={{
                          fontFamily: 'fancyFont',
                          letterSpacing: '0.04em',
                        }}
                      >
                        {t('{count} [[{count} | 1 : report | reports]]', {
                          count,
                        })}
                      </Typography>
                    </GameTooltipBox>
                  )}
                >
                  <Box component="span" sx={{ whiteSpace: 'nowrap', cursor: 'help' }}>
                    {name}
                    {tier && tierColour && (
                      <GlowGem
                        glyph="★"
                        colour={tierColour}
                        glow={tier.glow}
                        delay={(i % 7) * 0.5}
                      />
                    )}
                  </Box>
                </GameTooltip>
              </React.Fragment>
            );
          })}
        </CreditNames>
      </Box>
    </GameDialog>
  );
};
