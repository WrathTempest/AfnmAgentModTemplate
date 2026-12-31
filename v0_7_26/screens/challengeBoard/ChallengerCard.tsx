import { getNeutralTechniqueLabel } from '../../util/getNeutralTechniqueLabel';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { EnemyEntity } from '../../types/entity';
import { elementToName, elementToTint, TechniqueElement } from '../../types/element';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { ChallengeModifiers } from '../../types/buildSubmission';
import { getTechniqueTypes, isOriginTechnique } from '../../util/techniqueTypes';

export interface ChallengerCardProps {
  enemy: EnemyEntity;
  beaten: boolean;
  isOwn: boolean;
  record?: { wins: number; losses: number };
  combatModifiers?: ChallengeModifiers;
  onClick: () => void;
}

function getModifierChips(m: ChallengeModifiers): string[] {
  const chips: string[] = [];
  if (m.gracePeriodRounds && m.gracePeriodRounds > 0) chips.push(t('Grace'));
  if (m.schoolVow) chips.push(t(elementToName[m.schoolVow], {}, 'element'));
  if (m.disableItems) chips.push(t('No Items', {}, 'buff'));
  if (m.disableDroplets) chips.push(t('No Droplets', {}, 'buff'));
  if (m.shadowSickness) chips.push(t('Shadow', {}, 'buff'));
  return chips;
}

const SCHOOL_ELEMENTS: TechniqueElement[] = [
  'blood',
  'blossom',
  'fist',
  'cloud',
  'weapon',
  'celestial',
];

// A render slot in the tag bar. Up to two slots are shown; the second slot is
// either a second school/neutral name, or a literal "Multi School" marker when
// the build contains three or more distinct schools/neutral types.
type TagItem =
  | { type: 'school'; element: TechniqueElement }
  | { type: 'neutral'; name: string }
  | { type: 'multiSchool' };

type SchoolTag = { kind: 'origin' } | { kind: 'items'; items: TagItem[] };

function getSchoolTag(enemy: EnemyEntity): SchoolTag | null {
  let hasOrigin = false;
  const counts = new Map<TechniqueElement, number>();
  const noneTypeCounts = new Map<string, number>();
  let total = 0;

  for (const stance of enemy.stances) {
    for (const tech of stance.techniques) {
      total += 1;
      if (isOriginTechnique(tech)) {
        hasOrigin = true;
      }
      for (const el of getTechniqueTypes(tech)) {
        if (el) counts.set(el, (counts.get(el) ?? 0) + 1);
      }
      const primaryEl = Array.isArray(tech.type) ? tech.type[0] : tech.type;
      if (primaryEl === 'none' && tech.noneType) {
        noneTypeCounts.set(tech.noneType, (noneTypeCounts.get(tech.noneType) ?? 0) + 1);
      }
    }
  }

  if (total === 0) return null;

  // Origin takes precedence: if any origin technique is present, the build is an
  // origin build by definition, regardless of how the other schools are distributed.
  if (hasOrigin) return { kind: 'origin' };

  // Build ranked candidates: each non-neutral school and each neutral name that
  // appears at least once. Schools and neutral names compete on the same footing.
  type Candidate =
    | { kind: 'school'; element: TechniqueElement; count: number }
    | { kind: 'neutral'; name: string; count: number };

  const candidates: Candidate[] = [];
  for (const el of SCHOOL_ELEMENTS) {
    const c = counts.get(el) ?? 0;
    if (c > 0) candidates.push({ kind: 'school', element: el, count: c });
  }
  for (const [name, c] of noneTypeCounts) {
    if (c > 0) candidates.push({ kind: 'neutral', name, count: c });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.count - a.count);

  const toItem = (c: Candidate): TagItem =>
    c.kind === 'school'
      ? { type: 'school', element: c.element }
      : { type: 'neutral', name: c.name };

  // "Multi School" is reserved for builds that pull from three or more distinct
  // schools/neutral types. With one or two candidates, show them directly in
  // count order so the card surfaces the actual mix rather than a generic marker.
  if (candidates.length === 1) {
    return { kind: 'items', items: [toItem(candidates[0])] };
  }
  if (candidates.length === 2) {
    return {
      kind: 'items',
      items: [toItem(candidates[0]), toItem(candidates[1])],
    };
  }
  return {
    kind: 'items',
    items: [toItem(candidates[0]), { type: 'multiSchool' }],
  };
}

export const ChallengerCard: React.FC<ChallengerCardProps> = ({
  enemy,
  beaten,
  isOwn,
  record,
  combatModifiers,
  onClick,
}) => {
  const modifierChips = combatModifiers ? getModifierChips(combatModifiers) : [];
  const playSfx = usePlaySfx();
  const name = t(enemy.displayName ?? enemy.name.replace('challenger_', ''));
  const schoolTag = getSchoolTag(enemy);

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => {
        onClick();
        playSfx('ChangeTab');
      }}
      onMouseEnter={() => playSfx('Hover')}
      style={{
        outline: isOwn ? '2px solid goldenrod' : beaten ? 'none' : '1px solid rgba(180,40,40,0.35)',
      }}
      sx={{
        mt: 3,
        ml: 3,
        width: '150px',
        height: '230px',
        position: 'relative',
        cursor: 'pointer',
        flexShrink: 0,
        outlineOffset: '0px',
        transition: 'transform 0.12s, outline-color 0.12s',
        '&:hover': { transform: 'translateY(-3px)' },
      }}
    >
      {/* Win/loss corners */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 2,
          background: 'rgba(10,30,10,0.82)',
          px: '7px',
          py: '3px',
        }}
      >
        <Typography
          sx={{
            fontSize: '80%',
            color: 'rgba(100,210,100,0.9)',
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          {record?.wins ?? 0}
          {t('W')}
        </Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          zIndex: 2,
          background: 'rgba(30,10,10,0.82)',
          px: '7px',
          py: '3px',
        }}
      >
        <Typography
          sx={{
            fontSize: '80%',
            color: 'rgba(210,90,90,0.9)',
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          {record?.losses ?? 0}
          {t('L')}
        </Typography>
      </Box>

      {/* Portrait — full bleed */}
      <Box
        component="img"
        src={enemy.image}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'top center',
          display: 'block',
        }}
        style={{
          opacity: beaten ? 0.45 : 1,
          filter: beaten ? 'grayscale(55%) sepia(20%)' : 'none',
        }}
      />

      {/* Bottom name gradient */}
      <Box
        style={{
          background: beaten
            ? 'linear-gradient(to top, rgba(30,10,10,0.95) 0%, rgba(20,10,10,0.7) 55%, transparent 100%)'
            : isOwn
              ? 'linear-gradient(to top, rgba(40,30,0,0.97) 0%, rgba(30,20,0,0.75) 55%, transparent 100%)'
              : 'linear-gradient(to top, rgba(15,8,8,0.97) 0%, rgba(20,10,10,0.7) 55%, transparent 100%)',
        }}
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          pt: 4,
          pb: 1,
          px: 1,
        }}
      >
        {isOwn && (
          <Typography
            sx={{
              fontSize: '58%',
              color: 'goldenrod',
              letterSpacing: '1.5px',
              mb: '2px',
              display: 'block',
              textAlign: 'center',
            }}
          >
            {t('YOUR SEAL')}
          </Typography>
        )}
        <Typography
          style={{
            color: beaten ? 'rgba(180,120,120,0.8)' : isOwn ? 'goldenrod' : 'rgba(240,225,190,1)',
          }}
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '88%',
            textAlign: 'center',
            lineHeight: 1.2,
          }}
        >
          {name}
        </Typography>
        {schoolTag && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '5px',
              mt: '4px',
            }}
          >
            {schoolTag.kind === 'origin' && (
              <Typography
                style={{
                  opacity: beaten ? 0.45 : 0.85,
                }}
                sx={{
                  fontSize: '62%',
                  color: 'cyan',
                  lineHeight: 1,
                  letterSpacing: '0.3px',
                }}
              >
                {t('Origin')}
              </Typography>
            )}
            {schoolTag.kind === 'items' &&
              schoolTag.items.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <Box
                      sx={{
                        width: '2px',
                        height: '2px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.2)',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  {item.type === 'school' && (
                    <Typography
                      style={{
                        color: elementToTint[item.element],
                        opacity: beaten ? 0.45 : 0.8,
                      }}
                      sx={{
                        fontSize: '62%',
                        lineHeight: 1,
                        letterSpacing: '0.3px',
                      }}
                    >
                      {t(elementToName[item.element], {}, 'element')}
                    </Typography>
                  )}
                  {item.type === 'neutral' && (
                    <Typography
                      style={{
                        opacity: beaten ? 0.45 : 0.8,
                      }}
                      sx={{
                        fontSize: '62%',
                        color: 'rgba(200,200,200,0.85)',
                        lineHeight: 1,
                        letterSpacing: '0.3px',
                      }}
                    >
                      {getNeutralTechniqueLabel(item.name)}
                    </Typography>
                  )}
                  {item.type === 'multiSchool' && (
                    <Typography
                      style={{
                        opacity: beaten ? 0.45 : 0.8,
                      }}
                      sx={{
                        fontSize: '62%',
                        color: 'rgba(220,220,220,0.85)',
                        lineHeight: 1,
                        letterSpacing: '0.3px',
                      }}
                    >
                      {t('Multi School')}
                    </Typography>
                  )}
                </React.Fragment>
              ))}
          </Box>
        )}
        {modifierChips.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '3px',
              mt: '5px',
              mb: '1px',
            }}
          >
            {modifierChips.map((chip) => (
              <Box
                key={chip}
                sx={{
                  px: '5px',
                  py: '2px',
                  border: '1px solid rgba(180,130,40,0.45)',
                  background: 'rgba(180,130,40,0.12)',
                  color: 'rgba(240,210,120,0.85)',
                  fontSize: '62%',
                  lineHeight: 1.2,
                  letterSpacing: '0.3px',
                }}
              >
                {chip}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {/* Defeated stamp */}
      {beaten && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -60%) rotate(-14deg)',
            border: '2px solid rgba(160,40,40,0.8)',
            px: '7px',
            py: '3px',
            pointerEvents: 'none',
          }}
        >
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '100%',
              color: 'rgba(180,45,45,0.9)',
              letterSpacing: '3px',
              userSelect: 'none',
              lineHeight: 1,
            }}
          >
            {t('DEFEATED')}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
