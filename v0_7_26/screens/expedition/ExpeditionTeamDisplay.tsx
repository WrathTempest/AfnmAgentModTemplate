import { ReactNode } from 'react';
import { Box } from '@mui/material';
import { ExpeditionTeamBox } from './ExpeditionTeamBox';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';

export const ExpeditionTeamDisplay: React.FC<{
  setExpeditionTeam;
  teamCount: number;
  expeditionName: string;
}> = ({ setExpeditionTeam, teamCount, expeditionName }) => {
  const calendar = useSelector((state: RootState) => state.calendar);

  const teamNode: ReactNode[] = [];
  for (let i = 0; i < teamCount; i++) {
    teamNode.push(
      <Box
        style={{ border: '1px solid #D3AF37', borderRadius: '16px' }}
        sx={{
          ml: i > 0 ? '10px' : '0px',
          display: 'flex',
          flexBasis: 0,
          flexGrow: 1,
          justifyContent: 'center',
          flexDirection: 'column',
        }}
      >
        <ExpeditionTeamBox
          setExpeditionTeam={setExpeditionTeam}
          expeditionName={expeditionName}
          rngKey={calendar.day + calendar.month + calendar.year + i * 33}
          index={i}
        />
      </Box>,
    );
  }

  return (
    <Box
      sx={{
        pt: '40px',
        pb: '30px',
        pl: '15px',
        pr: '15px',
        display: 'flex',
        flexBasis: 0,
        flexGrow: 1,
        justifyContent: 'center',
        flexDirection: 'row',
      }}
    >
      {teamNode.slice(0, teamCount)}
    </Box>
  );
};
