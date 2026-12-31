import {
  Box,
  Typography,
  Avatar,
  Badge,
  FormControlLabel,
  Checkbox,
  useTheme,
  TextField,
} from '@mui/material';
import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { PuppetType } from '../../types/trainingGround';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { useState, useEffect, useRef } from 'react';
import { t } from '../../util/translation';
import { lifeformMap } from '../../data/life/forms/forms';
import { realms, realmToName } from '../../types/realm';

interface CombatPreparationDialogProps {
  selectedPuppet: PuppetType;
  selectedTier: number;
  onClose: () => void;
  onChallenge: (
    puppet: PuppetType,
    tier: number,
    disableTechniqueEnhancement: boolean,
    disableCrit: boolean,
    fightAsFigment: boolean,
  ) => void;
  onTierSelect: (tier: number) => void;
  getMaxTierForPuppet: (puppet: PuppetType) => number;
  getPuppetTier: (puppetId: string) => number;
}

export const CombatPreparationDialog: React.FC<CombatPreparationDialogProps> = ({
  selectedPuppet,
  selectedTier,
  onClose,
  onChallenge,
  onTierSelect,
  getMaxTierForPuppet,
  getPuppetTier,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const theme = useTheme();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);

  const [disableTechniqueEnhancement, setDisableTechniqueEnhancement] = useState<boolean>(() => {
    const stored = localStorage.getItem('disableTechniqueEnhancement');
    return stored ? JSON.parse(stored) : false;
  });

  const [disableCrit, setDisableCrit] = useState<boolean>(() => {
    const stored = localStorage.getItem('disableCrit');
    return stored ? JSON.parse(stored) : false;
  });

  const [isEditingTier, setIsEditingTier] = useState(false);
  const [tierInputValue, setTierInputValue] = useState(selectedTier.toString());
  const [fightAsFigment, setFightAsFigment] = useState<boolean>(() => {
    const stored = localStorage.getItem('fightAsFigment');
    return stored === 'true';
  });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(
      'disableTechniqueEnhancement',
      JSON.stringify(disableTechniqueEnhancement),
    );
  }, [disableTechniqueEnhancement]);

  useEffect(() => {
    localStorage.setItem('disableCrit', JSON.stringify(disableCrit));
  }, [disableCrit]);

  useEffect(() => {
    localStorage.setItem('fightAsFigment', JSON.stringify(fightAsFigment));
  }, [fightAsFigment]);

  useEffect(() => {
    if (isEditingTier && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingTier]);

  useEffect(() => {
    setTierInputValue(selectedTier.toString());
  }, [selectedTier]);

  const handleTierClick = () => {
    setIsEditingTier(true);
    setTierInputValue(selectedTier.toString());
  };

  const handleTierInputChange = (value: string) => {
    // Allow empty string or numbers only
    if (value === '' || /^\d+$/.test(value)) {
      setTierInputValue(value);
    }
  };

  const maxTier = getMaxTierForPuppet(selectedPuppet);

  const handleTierInputBlur = () => {
    setIsEditingTier(false);
    const newTier = parseInt(tierInputValue, 10);
    if (!isNaN(newTier) && newTier >= 1 && newTier <= maxTier) {
      onTierSelect(newTier);
    } else {
      // Reset to current tier if invalid
      setTierInputValue(selectedTier.toString());
    }
  };

  const handleTierInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleTierInputBlur();
    } else if (e.key === 'Escape') {
      setIsEditingTier(false);
      setTierInputValue(selectedTier.toString());
    }
  };

  // Calculate tier-specific data
  const currentMultiplier =
    selectedPuppet.baseMultiplier + (selectedTier - 1) * selectedPuppet.multiplierGrowth;

  const storedFigments = breakthrough.lifeFlourishing?.storedFigments ?? [];
  const evokedFigmentId = breakthrough.lifeFlourishing?.evokedFigmentId;
  const activeFigment = storedFigments.find((f) => f.id === evokedFigmentId) ?? storedFigments[0];

  // Figments are a Life Flourishing mechanic, so the toggle is only exposed
  // for players who have reached that realm. Anything earlier has no figment
  // state worth branching on.
  const canFightAsFigment = realms.indexOf(player.realm) >= realms.indexOf('lifeFlourishing');
  const activeFigmentPrimaryForm = activeFigment?.primarySpecies
    ? lifeformMap[activeFigment.primarySpecies]
    : undefined;
  const hasFigment = !!activeFigmentPrimaryForm;
  const activeFigmentName = activeFigment
    ? (activeFigment.customName ??
      activeFigment.autoName ??
      activeFigmentPrimaryForm?.role ??
      'Companion')
    : undefined;

  // Generate the enemy entity for this tier to display its buffs/stats
  const enemyEntity = selectedPuppet.createPuppet(selectedTier, player.realm, player.realmProgress);
  const spawnBuffs = enemyEntity.spawnCondition?.buffs ?? [];
  const canDecreaseTier = selectedTier > 1;
  const canIncreaseTier = selectedTier < maxTier;

  // Theme-aware colors
  const primaryTextColor = theme.palette.mode === 'dark' ? '#d4a574' : '#5d4e37';
  const secondaryTextColor = theme.palette.mode === 'dark' ? '#c49a6c' : '#8b4513';
  const checkboxColor = theme.palette.mode === 'dark' ? '#d4a574' : '#8B4513';

  const buffsPreview = (
    <Box
      sx={{
        textAlign: 'center',
      }}
    >
      <Typography
        style={{
          color: primaryTextColor,
        }}
        sx={{
          mb: 0.5,
        }}
      >
        {t('Buffs')}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: 0.5,
        }}
      >
        {spawnBuffs.map((buff, index) => (
          <GameTooltip
            key={`${buff.name}-${index}`}
            provider={() => (
              <BuffTooltip buff={buff} entity={getPlayerCombatEntity()} />
            )}
          >
            <Badge
              badgeContent={
                buff.stacks && buff.stacks > 1 ? (
                  <Box
                    sx={{
                      width: '20px',
                      height: '20px',
                      background: 'black',
                      color: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      marginRight: '10px',
                      marginTop: '10px',
                    }}
                  >
                    {buff.stacks}
                  </Box>
                ) : null
              }
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <Avatar
                src={buff.icon}
                sx={{
                  background: 'darkred',
                  border: '1px solid gold',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer',
                }}
              />
            </Badge>
          </GameTooltip>
        ))}
      </Box>
    </Box>
  );

  return (
    <GameDialog
      id="combat-preparation"
      onClose={onClose}
      title={t('Challenge {name}', { name: selectedPuppet.name })}
      width="md"
      height="80vh"
      showBackdrop
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          p: 2,
          gap: 1.5,
          overflowY: 'auto',
        }}
      >
        {/* Header Section - Puppet Info */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              width: 100,
              height: 100,
              borderRadius: '50%',
              background: `radial-gradient(circle, #8B4513 33 0%, rgba(245, 235, 210, 0.9) 70%)`,
              border: `2px solid #8B4513`,
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src={selectedPuppet.image}
              alt={selectedPuppet.name}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(1.1)',
                transformOrigin: 'center bottom',
              }}
              style={{
                filter: selectedPuppet.isBeast
                  ? 'grayscale(1) sepia(0.8) saturate(0.7) contrast(1.35) brightness(0.9)'
                  : undefined,
              }}
            />
          </Box>

          <Box
            sx={{
              flexGrow: 1,
            }}
          >
            <Typography
              style={{
                color: secondaryTextColor,
              }}
              sx={{
                fontSize: '300%',
                fontFamily: 'fancyFont',
              }}
            >
              {t(selectedPuppet.name)}
            </Typography>
            <Typography
              sx={{
                fontSize: '120%',
                color: 'text.secondary',
                mt: -2,
              }}
            >
              {t(selectedPuppet.description)}
            </Typography>
          </Box>
        </Box>

        {fightAsFigment && (
          <OldPaper sx={{ p: 1, borderRadius: '8px' }}>
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center',
              }}
            >
              <Avatar
                src={activeFigmentPrimaryForm?.image}
                sx={{
                  width: 56,
                  height: 56,
                  border: '1px solid gold',
                  background: 'darkred',
                }}
              />
              <Box>
                <Typography
                  style={{
                    color: primaryTextColor,
                  }}
                  sx={{
                    fontWeight: 'bold',
                  }}
                >
                  {t('You will embody')}
                </Typography>
                <Typography
                  style={{
                    color: secondaryTextColor,
                  }}
                >
                  {activeFigment ? t(activeFigmentName ?? '') : t('No figment configured')}
                </Typography>
              </Box>
            </Box>
          </OldPaper>
        )}

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {/* Base Stats */}
        <OldPaper sx={{ p: 1, borderRadius: '8px' }}>
          <Typography
            style={{
              color: primaryTextColor,
            }}
            sx={{
              mb: -1,
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            {t('Base Statistics')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                textAlign: 'center',
              }}
            >
              <Typography
                style={{
                  color: primaryTextColor,
                }}
              >
                {t(selectedPuppet.isBeast ? 'Base Stat Multiplier' : 'Base Multiplier')}
              </Typography>
              <Typography
                style={{
                  color: secondaryTextColor,
                }}
                sx={{
                  fontWeight: 'bold',
                }}
              >
                {selectedPuppet.isBeast
                  ? `${selectedPuppet.baseMultiplier.toFixed(2)}×`
                  : t('+{value}%', {
                      value: (selectedPuppet.baseMultiplier * 100).toFixed(0),
                    })}
              </Typography>
            </Box>
            <Box sx={{ width: '1px', height: '30px', background: '#c4a575' }} />
            <Box
              sx={{
                textAlign: 'center',
              }}
            >
              <Typography
                style={{
                  color: primaryTextColor,
                }}
              >
                {t('Growth Per Tier')}
              </Typography>
              <Typography
                style={{
                  color: secondaryTextColor,
                }}
                sx={{
                  fontWeight: 'bold',
                }}
              >
                {t('+{value}%', {
                  value: (selectedPuppet.multiplierGrowth * 100).toFixed(0),
                })}
              </Typography>
            </Box>
          </Box>
        </OldPaper>

        {/* Tier Selector */}
        <OldPaper sx={{ p: 2, borderRadius: '8px' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <GameIconButton
              onClick={() => canDecreaseTier && onTierSelect(selectedTier - 1)}
              disabled={!canDecreaseTier}
            >
              <KeyboardArrowLeft fontSize="small" />
            </GameIconButton>

            <Box
              role="button"
              tabIndex={0}
              onClick={handleTierClick}
              sx={{
                background: `linear-gradient(135deg, #8B4513 0%, #8B4513CC 100%)`,
                border: `2px solid #8B4513`,
                borderRadius: '50%',
                width: '70px',
                height: '70px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                cursor: 'pointer',
                transition: 'transform 0.1s',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
                '&:active': {
                  transform: 'scale(0.98)',
                },
              }}
            >
              {isEditingTier ? (
                <TextField
                  inputRef={inputRef}
                  value={tierInputValue}
                  onChange={(e) => handleTierInputChange(e.target.value)}
                  onBlur={handleTierInputBlur}
                  onKeyDown={handleTierInputKeyDown}
                  variant="standard"
                  sx={{
                    width: '50px',
                    '& .MuiInputBase-root': {
                      fontSize: '300%',
                      color: 'white',
                      fontWeight: 'bold',
                      fontFamily: 'fancyFont',
                      textAlign: 'center',
                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    },
                    '& .MuiInput-underline:before, & .MuiInput-underline:after': {
                      borderBottom: '2px solid white',
                    },
                    '& input': {
                      textAlign: 'center',
                    },
                  }}
                />
              ) : (
                <>
                  <Typography
                    sx={{
                      color: 'white',
                      fontSize: '300%',
                      fontWeight: 'bold',
                      fontFamily: 'fancyFont',
                      mt: -1,

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {selectedTier}
                  </Typography>
                  <Typography
                    sx={{
                      color: 'rgba(255, 255, 255, 0.9)',
                      mt: -3,

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {t('TIER')}
                  </Typography>
                </>
              )}
              {!isEditingTier && selectedTier <= getPuppetTier(selectedPuppet.id) && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: '-3px',
                    right: '-3px',
                    background: '#ffd700',
                    border: '2px outset goldenrod',
                    borderRadius: '50%',
                    width: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color: 'black',
                  }}
                >
                  ✓
                </Box>
              )}
            </Box>

            <GameIconButton
              onClick={() => canIncreaseTier && onTierSelect(selectedTier + 1)}
              disabled={!canIncreaseTier}
            >
              <KeyboardArrowRight fontSize="small" />
            </GameIconButton>
          </Box>
        </OldPaper>

        {/* Current Preview */}
        <OldPaper sx={{ p: 1, borderRadius: '8px' }}>
          <Typography
            style={{
              color: primaryTextColor,
            }}
            sx={{
              mb: -1,
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          >
            {t('Current Preview')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
            }}
          >
            {selectedPuppet.isBeast && (
              <>
                <Box
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Realm')}
                  </Typography>
                  <Typography
                    style={{
                      color: secondaryTextColor,
                    }}
                    sx={{
                      fontWeight: 'bold',
                    }}
                  >
                    {t(realmToName[enemyEntity.realm])} ({t(enemyEntity.realmProgress)})
                  </Typography>
                </Box>
                <Box sx={{ width: '1px', height: '30px', background: '#c4a575' }} />
              </>
            )}
            <Box
              sx={{
                textAlign: 'center',
              }}
            >
              <Typography
                style={{
                  color: primaryTextColor,
                }}
              >
                {t('Current Multiplier')}
              </Typography>
              <Typography
                style={{
                  color: secondaryTextColor,
                }}
                sx={{
                  fontWeight: 'bold',
                }}
              >
                {selectedPuppet.isBeast
                  ? `${currentMultiplier.toFixed(2)}×`
                  : t('+{value}%', {
                      value: (currentMultiplier * 100).toFixed(0),
                    })}
              </Typography>
            </Box>

            {!selectedPuppet.isBeast && spawnBuffs.length > 0 && (
              <Box sx={{ width: '1px', height: '30px', background: '#c4a575' }} />
            )}
            {!selectedPuppet.isBeast && spawnBuffs.length > 0 && buffsPreview}
          </Box>
          {selectedPuppet.isBeast && spawnBuffs.length > 0 && (
            <Box
              sx={{
                mt: 1,
              }}
            >
              {buffsPreview}
            </Box>
          )}
        </OldPaper>

        {/* Options */}
        <OldPaper
          sx={{
            p: 1,
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {canFightAsFigment && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={fightAsFigment}
                  disabled={!hasFigment}
                  onChange={(e) => setFightAsFigment(e.target.checked)}
                  style={{
                    color: checkboxColor,
                  }}
                />
              }
              label={
                <Typography
                  style={{
                    color: primaryTextColor,
                  }}
                >
                  {hasFigment
                    ? t('Fight as figment ({name})', {
                        name: activeFigmentName ?? '',
                      })
                    : t('Fight as figment (no figment configured)')}
                </Typography>
              }
            />
          )}
          {!fightAsFigment && (
            <>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={disableTechniqueEnhancement}
                    onChange={(e) => setDisableTechniqueEnhancement(e.target.checked)}
                    style={{
                      color: checkboxColor,
                    }}
                  />
                }
                label={
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Disable Technique Enhancement')}
                  </Typography>
                }
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={disableCrit}
                    onChange={(e) => setDisableCrit(e.target.checked)}
                    style={{
                      color: checkboxColor,
                    }}
                  />
                }
                label={
                  <Typography
                    style={{
                      color: primaryTextColor,
                    }}
                  >
                    {t('Disable Crits')}
                  </Typography>
                }
              />
            </>
          )}
        </OldPaper>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {/* Challenge Button */}
        <Box
          sx={{
            textAlign: 'center',
            mt: 0.5,
          }}
        >
          <GameButton
            onClick={() =>
              onChallenge(
                selectedPuppet,
                selectedTier,
                disableTechniqueEnhancement,
                disableCrit,
                fightAsFigment,
              )
            }
            keybinding="Enter"
            sx={{
              px: 4,
              py: 1,
              fontFamily: 'fancyFont',
            }}
            fancyBorder
          >
            {t('Begin Challenge')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
