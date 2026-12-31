import { Box, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { GameButton } from '../mui/GameButton';
import type { GameMcpStatus } from '../../../shared/gameMcp';
import { t } from '../../util/translation';

export function GameMcpSettings() {
  const [status, setStatus] = useState<GameMcpStatus>({ enabled: false, port: 39922 });
  const [port, setPort] = useState('39922');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void window.gameMcp?.status().then((value) => {
      setStatus(value);
      setPort(String(value.port));
    });
  }, []);
  if (!window.gameMcp) return null;
  const configure = async () => {
    setBusy(true);
    try {
      const result = await window.gameMcp?.configure(!status.enabled, Number(port));
      if (result) setStatus(result);
    } catch {
      setStatus((value) => ({ ...value, error: t('Could not configure the MCP server.') }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box sx={{ m: 2 }} data-mcp-exclude>
      <Typography variant="h6">{t('Local AI Agent Access (MCP)')}</Typography>
      <Typography sx={{ mb: 2 }}>
        {t(
          'Allow connected agents to read your game and perform available game actions. Actions affect your normal save. Access lasts until you disable it or quit the game.',
        )}
      </Typography>
      <TextField
        label={t('Port')}
        size="small"
        value={port}
        disabled={status.enabled || busy}
        onChange={(event) => setPort(event.target.value)}
      />
      <GameButton
        disabled={busy}
        onClick={() => {
          void configure();
        }}
        sx={{ ml: 2 }}
      >
        {status.enabled ? t('Disable MCP') : t('Enable MCP')}
      </GameButton>
      {status.error && <Typography color="error">{status.error}</Typography>}
      {status.enabled && (
        <>
          <Typography sx={{ mt: 1 }}>{t('Streamable HTTP URL')}</Typography>
          <Typography
            sx={{ userSelect: 'text' }}
          >{`http://127.0.0.1:${status.port}/mcp`}</Typography>
        </>
      )}
    </Box>
  );
}
