import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import { Dispatch, ReactNode, SetStateAction, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { PlayerEntity } from '../../types/entity';
import { StartingTreasure } from '../../types/background';

import { isNobleHouseSurname, nobleHouseSurnames } from '../../data/characters/nobleHouseSurnames';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useTranslation } from '../../components/contexts/translation/useTranslation';
import { remainingStatPoints, StartingStats } from '../../util/newGamePointBuy';
import { t } from '../../util/translation';
import creationMaterial from './creationMaterial.svg';
import { getStatBirthBackground } from '../../util/getStatBirthBackground';
import { NewGameIdentity } from './NewGameIdentity';
import { NewGameBirthStep } from './NewGameBirthStep';
import { NewGameChildhoodStep } from './NewGameChildhoodStep';
import { NewGameTreasureStep } from './NewGameTreasureStep';
import { NewGameSelectionSummary } from './NewGameSelectionSummary';
import { NewGameFooter } from './NewGameFooter';
import { NewGameBuildPanel } from './NewGameBuildPanel';

interface NewGameWizardProps {
  startingStats: StartingStats;
  setStartingStats: Dispatch<SetStateAction<StartingStats>>;
  treasure: StartingTreasure | undefined;
  setTreasure: (item: StartingTreasure) => void;
  previewPlayer: PlayerEntity;
  onOpenImageDialog: () => void;
  onBackToMenu: () => void;
  onStart: () => void;
  scenarioPicker: ReactNode;
}

const steps = ['Birth', 'Childhood', 'Treasure'];

export const NewGameWizard = ({
  startingStats,
  setStartingStats,
  treasure,
  setTreasure,
  previewPlayer,
  onOpenImageDialog,
  onBackToMenu,
  onStart,
  scenarioPicker,
}: NewGameWizardProps) => {
  const newGame = useSelector((state: RootState) => state.newGame);

  const { translationVersion } = useTranslation();
  const playSfx = usePlaySfx();
  const [step, setStep] = useState(0);
  const background = newGame.childBackground;
  const birth = getStatBirthBackground(startingStats);
  const points = remainingStatPoints(startingStats);
  const missingForename = !newGame.forename.trim();
  const translatedSurnames = useMemo(
    () => nobleHouseSurnames.map((name) => t(name)),
    [translationVersion],
  );
  const nobleSurname = isNobleHouseSurname(newGame.surname.trim(), translatedSurnames);

  const goToStep = (next: number) => {
    if (next > 1 && !background) return;
    setStep(next);
    playSfx('Select');
  };

  return (
    <Box
      onKeyDownCapture={(event) => {
        if (
          event.key === 'Enter' &&
          !event.repeat &&
          event.target instanceof HTMLButtonElement &&
          !event.target.disabled
        ) {
          event.preventDefault();
          event.stopPropagation();
          event.target.click();
        }
      }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        overflow: 'visible',
        px: 4,
        pt: 3,
        '--creation-gold': '#e0ba57',
        '--creation-cream': '#f1dfb4',
        '--creation-muted': '#c4bba8',
        color: 'var(--creation-cream)',
        fontSize: '20px',
        fontFamily: 'normalFont, sans-serif',
        '& .MuiButton-root': {
          fontFamily: 'inherit',
          textTransform: 'none',
          fontWeight: '400',
          textShadow: 'none',
          borderImage: 'none',
          transition:
            'background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease',
        },
        '& .MuiButton-root::before': {
          display: 'none',
        },
        '& .MuiButton-root::after': {
          display: 'none',
        },
        '& .MuiIconButton-root::before': {
          display: 'none',
        },
        '& .MuiIconButton-root::after': {
          display: 'none',
        },
        '& .MuiButton-root:focus-visible': {
          outline: '2px solid var(--creation-gold)',
          outlineOffset: '3px',
        },
        '& .MuiIconButton-root:focus-visible': {
          outline: '2px solid var(--creation-gold)',
          outlineOffset: '3px',
        },
        '& .MuiButton-root.Mui-disabled': {
          color: '#928c7c',
          border: '1px solid #484a40',
          background: '#20231f',
          boxShadow: 'none',
          textShadow: 'none',
        },
        '& .MuiIconButton-root.Mui-disabled': {
          color: '#928c7c',
          border: '1px solid #484a40',
          background: '#20231f',
          boxShadow: 'none',
          textShadow: 'none',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& .MuiButton-root': {
            transition: 'none',
          },
          '& .MuiIconButton-root': {
            transition: 'none',
          },
        },
      }}
      style={cssVariableStyle({
        '--creation-material': `url("${creationMaterial}")`,
      })}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 0.65fr) minmax(0, 1.65fr)',
          gridTemplateRows: 'minmax(0, 1fr)',
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        <NewGameIdentity
          previewPlayer={previewPlayer}
          nobleSurname={nobleSurname}
          onOpenImageDialog={onOpenImageDialog}
        />

        <NewGameBuildPanel
          step={step}
          steps={steps}
          summary={
            <NewGameSelectionSummary
              step={step}
              birth={birth}
              background={background}
              treasure={treasure}
              player={previewPlayer}
            />
          }
        >
          {step === 0 && (
            <NewGameBirthStep startingStats={startingStats} setStartingStats={setStartingStats} />
          )}
          {step === 1 && <NewGameChildhoodStep player={previewPlayer} />}
          {step === 2 && (
            <NewGameTreasureStep
              treasure={treasure}
              setTreasure={setTreasure}
              previewPlayer={previewPlayer}
              scenarioPicker={scenarioPicker}
            />
          )}
        </NewGameBuildPanel>
      </Box>

      <NewGameFooter
        step={step}
        steps={steps}
        points={points}
        birthName={birth.name}
        backgroundName={background?.name}
        treasureName={treasure?.name}
        missingForename={missingForename}
        nobleSurname={nobleSurname}
        goToStep={goToStep}
        onBackToMenu={onBackToMenu}
        onStart={onStart}
      />
    </Box>
  );
};
