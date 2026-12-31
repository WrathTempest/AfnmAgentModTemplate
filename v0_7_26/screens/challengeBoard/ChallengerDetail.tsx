import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import type { CombatEntity, EnemyEntity } from '../../types/entity';
import type { ServerRosterEntry } from '../../data/patreon/patreonSupporters';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { realmToName } from '../../types/realm';
import { t } from '../../util/translation';
import { ChallengeModifiers } from '../../types/buildSubmission';
import { elementToName } from '../../types/element';
import { ChallengerStancesDialog } from './ChallengerStancesDialog';

export interface ChallengerDetailProps {
  enemy: EnemyEntity;
  beaten: boolean;
  isOwn: boolean;
  buildId?: string;
  record?: { wins: number; losses: number };
  combatModifiers?: ChallengeModifiers;
  withdrawing: string | null;
  rosterEntry?: ServerRosterEntry;
  getStanceCombatEntity: () => CombatEntity;
  onChallenge: () => void;
  onWithdraw: (buildId: string) => void;
  onClose: () => void;
}

export const ChallengerDetail: React.FC<ChallengerDetailProps> = ({
  enemy,
  beaten,
  isOwn,
  buildId,
  record,
  combatModifiers,
  withdrawing,
  rosterEntry,
  getStanceCombatEntity,
  onChallenge,
  onWithdraw,
  onClose,
}) => {
  const [stanceCombatEntity, setStanceCombatEntity] = useState<CombatEntity | null>(null);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const name = t(enemy.displayName ?? enemy.name.replace('challenger_', ''));
  const realmLabel = t(realmToName[enemy.realm as keyof typeof realmToName] ?? enemy.realm);
  const wins = record?.wins ?? 0;
  const losses = record?.losses ?? 0;

  const hasModifiers =
    (combatModifiers?.gracePeriodRounds && combatModifiers.gracePeriodRounds > 0) ||
    combatModifiers?.schoolVow ||
    combatModifiers?.disableItems ||
    combatModifiers?.disableDroplets ||
    combatModifiers?.shadowSickness;

  const chips: { label: string; description: string }[] = [];
  if (combatModifiers?.gracePeriodRounds && combatModifiers.gracePeriodRounds > 0) {
    chips.push({
      label: t('Grace {n}r', { n: String(combatModifiers.gracePeriodRounds) }),
      description: t('Both sides gain 100% damage resistance for the first {n} rounds.', {
        n: String(combatModifiers.gracePeriodRounds),
      }),
    });
  }
  if (combatModifiers?.schoolVow) {
    chips.push({
      label: t('{school} Only', {
        school: t(elementToName[combatModifiers.schoolVow], {}, 'element'),
      }),
      description: t('Both sides are restricted to {school} techniques.', {
        school: t(elementToName[combatModifiers.schoolVow], {}, 'element'),
      }),
    });
  }
  if (combatModifiers?.disableItems) {
    chips.push({
      label: t('No Items', {}, 'buff'),
      description: t('All items disabled: pills, concoctions, and consumables cannot be used.'),
    });
  }
  if (combatModifiers?.disableDroplets) {
    chips.push({
      label: t('No Droplets', {}, 'buff'),
      description: t('Techniques with qi droplet costs cannot be used.'),
    });
  }
  if (combatModifiers?.shadowSickness) {
    chips.push({
      label: t('Shadow Miasma', {}, 'buff'),
      description: t('Both sides gain 1 stack of Shadow Sickness each round.'),
    });
  }

  return (
    <GameDialog
      id="challenger-detail"
      onClose={onClose}
      showBackdrop
      width="sm"
      height="55vh"
      removePad
    >
      <Box
        sx={{
          display: "flex",
          height: "100%"
        }}>
        {/* Portrait — flush left, full height */}
        <Box
          component="img"
          src={enemy.image}
          sx={{
            width: 180,
            height: '100%',
            flexShrink: 0,
            objectFit: 'cover',
            objectPosition: 'top center',
            display: 'block',
          }}
          style={{
            opacity: beaten ? 0.6 : 1,
            filter: beaten ? 'grayscale(40%)' : 'none',
            borderRight: isOwn ? '1px solid rgba(180,140,0,0.3)' : '1px solid rgba(120,80,30,0.25)',
          }}
        />

        {/* Content */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            px: 3,
            py: 2.5,
            justifyContent: "space-between"
          }}>
          {/* Identity */}
          <Box>
            {isOwn && (
              <Typography
                sx={{
                  fontSize: "68%",
                  color: 'goldenrod',
                  letterSpacing: '2.5px',
                  mb: '6px',
                  opacity: 0.8
                }}>
                {t('YOUR SEAL')}
              </Typography>
            )}
            <Typography
              sx={{
                fontFamily: "fancyFont",
                fontSize: "200%",
                lineHeight: 1
              }}>
              {name}
            </Typography>
            <Typography
              sx={{
                fontSize: "88%",
                opacity: 0.45,
                mt: '5px'
              }}>
              {realmLabel}
              {enemy.realmProgress ? ` · ${t(enemy.realmProgress)}` : ''}
            </Typography>
            {beaten && !isOwn && (
              <Typography
                sx={{
                  fontSize: "76%",
                  color: 'rgba(180,60,60,0.75)',
                  mt: '8px',
                  letterSpacing: '0.5px'
                }}>
                {t('Previously Defeated')}
              </Typography>
            )}
          </Box>

          {/* Combat modifiers */}
          {hasModifiers && (
            <Box sx={{ borderTop: '1px solid rgba(180,130,40,0.15)', pt: 1 }}>
              <Typography sx={{ opacity: 0.5, letterSpacing: '2px', mb: '8px' }}>
                {t('CONDITIONS')}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 0.6
                }}>
                {chips.map(({ label, description }) => (
                  <GameTooltip
                    key={label}
                    provider={() => (
                      <GameTooltipBox>
                        <Typography>{description}</Typography>
                      </GameTooltipBox>
                    )}
                  >
                    <Box
                      sx={{
                        px: 1,
                        py: '3px',
                        border: '1px solid rgba(180,130,40,0.4)',
                        background: 'rgba(180,130,40,0.1)',
                        color: 'rgba(240,210,120,0.85)',
                        lineHeight: 1.3,
                        cursor: 'default',
                      }}
                    >
                      {label}
                    </Box>
                  </GameTooltip>
                ))}
              </Box>
            </Box>
          )}

          {/* W / L */}
          <Box
            sx={{
              display: "flex",
              gap: 3
            }}>
            <Box>
              <Typography
                sx={{
                  fontFamily: "fancyFont",
                  fontSize: "260%",
                  color: 'rgba(110,200,110,0.9)',
                  lineHeight: 1
                }}>
                {wins}
              </Typography>
              <Typography
                sx={{
                  fontSize: "70%",
                  color: 'rgba(110,200,110,0.4)',
                  letterSpacing: '2px',
                  mt: '2px'
                }}>
                {t('WINS')}
              </Typography>
            </Box>
            <Box sx={{ width: '1px', background: 'rgba(255,255,255,0.07)', my: '4px' }} />
            <Box>
              <Typography
                sx={{
                  fontFamily: "fancyFont",
                  fontSize: "260%",
                  color: 'rgba(200,80,80,0.9)',
                  lineHeight: 1
                }}>
                {losses}
              </Typography>
              <Typography
                sx={{
                  fontSize: "70%",
                  color: 'rgba(200,80,80,0.4)',
                  letterSpacing: '2px',
                  mt: '2px'
                }}>
                {t('LOSSES')}
              </Typography>
            </Box>
          </Box>

          {/* Action */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1
            }}>
            <GameButton onClick={() => setStanceCombatEntity(getStanceCombatEntity())}>
              {t('View Stances')}
            </GameButton>
            <GameButton
              onClick={() => {
                onClose();
                onChallenge();
              }}
            >
              {isOwn ? t('Spar', {}, 'characterInteraction') : t('Issue Challenge')}
            </GameButton>
            {isOwn && buildId && (
              <GameButton
                onClick={() => setShowWithdrawConfirm(true)}
                disabled={withdrawing !== null}
              >
                {withdrawing === buildId ? t('Withdrawing...') : t('Withdraw Seal')}
              </GameButton>
            )}
          </Box>
        </Box>
      </Box>
      {stanceCombatEntity !== null && (
        <ChallengerStancesDialog
          enemy={enemy}
          combatEntity={stanceCombatEntity}
          entry={rosterEntry}
          onClose={() => setStanceCombatEntity(null)}
        />
      )}
      {showWithdrawConfirm && buildId && (
        <GameDialog
          id="challenge-board-withdraw-seal-confirm"
          showBackdrop
          width="sm"
          height="auto"
          title={t('Withdraw Seal?')}
          onClose={() => setShowWithdrawConfirm(false)}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flexGrow: 1,
              p: 3,
              gap: 3,
            }}
          >
            <Typography sx={{ fontSize: '120%', textAlign: 'center' }}>
              {t('This will remove your seal from the challenge board.')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 2 }}>
              <GameButton onClick={() => setShowWithdrawConfirm(false)}>
                {t('Cancel')}
              </GameButton>
              <GameButton
                sx={{ color: '#fc7e7e' }}
                onClick={() => {
                  setShowWithdrawConfirm(false);
                  onWithdraw(buildId);
                }}
              >
                {t('Withdraw Seal')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
};
