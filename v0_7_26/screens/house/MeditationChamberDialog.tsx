import { Diamond } from '@mui/icons-material';
import { Avatar, Badge, Box, Typography, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { QiDensityFormationItem } from '../../types/item';
import { HouseBuilding } from '../../types/location';
import { Buff } from '../../types/buff';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';

import purityOfFormIcon from '../../assets/house/purityOfForm.png';
import { baseMeditationQiPenalty } from './baseMeditationQiPenalty';

const purityOfFormBuff: Buff = {
  name: 'Purity of Form',
  icon: purityOfFormIcon,
  canStack: true,
  stats: {
    maxtoxicity: {
      value: 0.05,
      stat: 'maxtoxicity',
    },
  },
  stacks: 3,
  stacksAreDays: true,
  buffType: 'House',
};

interface MeditationChamberDialogProps {
  showMeditationChamber: boolean;
  setShowMeditationChamber: (show: boolean) => void;
  setPickFormation: (pick: boolean) => void;
  formationRef: React.RefObject<HTMLElement | null>;
  densityFormation?: QiDensityFormationItem;
  houseBuilding: HouseBuilding;
  qiPerDay: number;
  costPerDay: number;
}

const MeditationChamberDialog: React.FC<MeditationChamberDialogProps> = ({
  showMeditationChamber,
  setShowMeditationChamber,
  setPickFormation,
  formationRef,
  densityFormation,
  houseBuilding,
  qiPerDay,
  costPerDay,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const theme = useTheme();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);

  if (!showMeditationChamber) {
    return null;
  }

  return (
    <GameDialog
      id="house-meditation-chamber"
      showBackdrop
      onClose={() => setShowMeditationChamber(false)}
      removePad
      width="md"
      height="40vh"
      title={t('Meditation Chamber')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 5,
        }}
      >
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {parseTooltipLine(
            t('Base Qi: {qi} per day', {
              qi: `<gold>${formatNumber(Math.floor((houseBuilding.houseDef.qiDensity * baseMeditationQiPenalty) / 30))}</gold>`,
            }),
          )}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            my: 5,
          }}
        >
          <Box
            ref={formationRef}
            sx={{
              alignSelf: 'center',
            }}
          >
            {densityFormation ? (
              <GameTooltip
                provider={() => (
                  <ItemTooltip
                    item={densityFormation}
                    equipped={undefined}
                    entity={getPlayerCombatEntity()}
                    craftingEntity={getPlayerCraftingEntity()}
                    player={player}
                  />
                )}
              >
                <Box>
                  <ItemComponent
                    size="75px"
                    item={densityFormation}
                    equipped={false}
                    onClick={() => {
                      setPickFormation(true);
                      playSfx('ChangeTab');
                    }}
                  />
                </Box>
              </GameTooltip>
            ) : (
              <Box
                role="button"
                tabIndex={0}
                onClick={() => {
                  setPickFormation(true);
                  playSfx('ChangeTab');
                }}
                sx={{
                  width: '75px',
                  height: '75px',
                  alignSelf: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  border: '5px outset darkgrey',
                  background: 'rgb(50,50,50)',
                  cursor: 'pointer',

                  '&:hover': {
                    background: 'rgb(75,75,75)',
                  },
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    textAlign: 'center',
                    lineHeight: '20px',
                    opacity: 0.5,
                  }}
                >
                  {t('No Density Formation')}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
          }}
        >
          {parseTooltipLine(
            t('Meditation Qi: {qi} per day', {
              qi: `<gold>${formatNumber(qiPerDay)}</gold>`,
            }),
          )}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              alignSelf: 'center',
            }}
          >
            {parseTooltipLine(
              t('Meditation spirit stone cost: {cost}', {
                cost: `<gold>${formatNumber(costPerDay)}</gold>`,
              }),
            )}
          </Typography>
          <Diamond
            sx={{
              ml: 0.5,
              mr: 1,
              color: 'gold',
              strokeWidth: '1px',
              alignSelf: 'center',
              width: '18px',
              height: '18px',
            }}
            style={{
              stroke: getIconStroke(theme),
            }}
          />
          <Typography
            sx={{
              fontSize: '120%',
              alignSelf: 'center',
            }}
          >
            {parseTooltipLine(t('per day'))}
          </Typography>
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: '10px',
            justifyContent: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              alignSelf: 'center',
            }}
          >
            {parseTooltipLine(t('For every day meditating gain:'))}
          </Typography>
          {[{ ...purityOfFormBuff }, ...(densityFormation?.buffs.map((e) => ({ ...e })) ?? [])].map(
            (e, index) => (
              <GameTooltip
                key={index}
                provider={() => (
                  <BuffTooltip
                    buff={{ ...e, buffType: 'House' }}
                    entity={getPlayerCombatEntity()}
                  />
                )}
              >
                <Badge
                  badgeContent={
                    <Box
                      sx={{
                        background: 'black',
                        color: 'white',
                        borderRadius: '50%',
                        p: 0.25,
                        marginTop: '-15px',
                        marginRight: '20px',
                        width: '16px',
                        height: '16px',
                        border: '1px outset gold',
                      }}
                    >
                      <Typography
                        sx={{
                          textAlign: 'center',
                          fontSize: '90%',
                          lineHeight: '12px',
                          ml: '-1px',
                        }}
                      >
                        {e.stacks}
                      </Typography>
                    </Box>
                  }
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                  <Avatar
                    sx={{
                      width: '36px',
                      height: '36px',
                      border: '1px outset gold',
                    }}
                    src={e.icon}
                    style={{
                      background: e.colour ?? 'rgb(50,50,50)',
                    }}
                  />
                </Badge>
              </GameTooltip>
            ),
          )}
        </Box>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    </GameDialog>
  );
};

export default MeditationChamberDialog;
