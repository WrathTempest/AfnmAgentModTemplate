import { useEffect, useState } from 'react';
import { DiscordAuthStatus, PatreonAuthStatus } from '../../types/electron';
import { isPatreonBuild } from '../../util/patreonMode';
import { t } from '../../util/translation';

export type PatreonState = 'checking' | 'needs-login' | 'logging-in' | 'authorized';

export interface PatreonAuth {
  patreonState: PatreonState;
  patreonError: string;
  loginProvider: 'patreon' | 'discord';
  handleConnectPatreon: () => Promise<void>;
  handleConnectDiscord: () => Promise<void>;
  cancelLogin: () => void;
}

export const usePatreonAuth = (): PatreonAuth => {
  const [patreonState, setPatreonState] = useState<PatreonState>(
    !isPatreonBuild ? 'authorized' : 'checking',
  );
  const [patreonError, setPatreonError] = useState('');
  const [loginProvider, setLoginProvider] = useState<'patreon' | 'discord'>('patreon');

  useEffect(() => {
    if (!isPatreonBuild) return;
    window.patreonAPI
      .checkAuth()
      .then((status: PatreonAuthStatus) => {
        if (status.authorized) {
          setPatreonState('authorized');
        } else {
          // Try Discord as an alternative
          return window.discordAPI
            .checkAuth()
            .then((dStatus: DiscordAuthStatus) => {
              if (dStatus.authorized) {
                setPatreonState('authorized');
              } else {
                setPatreonState('needs-login');
              }
            })
            .catch(() => setPatreonState('needs-login'));
        }
      })
      .catch(() => setPatreonState('needs-login'));
  }, []);

  const handleConnectPatreon = async () => {
    setPatreonError('');
    setLoginProvider('patreon');
    setPatreonState('logging-in');
    try {
      const status = await window.patreonAPI.startAuth();
      if (status.authorized) {
        setPatreonState('authorized');
      } else {
        setPatreonError(
          status.error ?? t('Your Patreon pledge does not include access to this build.'),
        );
        setPatreonState('needs-login');
      }
    } catch {
      setPatreonError(t('Something went wrong during login. Please try again.'));
      setPatreonState('needs-login');
    }
  };

  const handleConnectDiscord = async () => {
    setPatreonError('');
    setLoginProvider('discord');
    setPatreonState('logging-in');
    try {
      const status = await window.discordAPI.startAuth();
      if (status.authorized) {
        setPatreonState('authorized');
      } else {
        setPatreonError(status.error ?? t('Your Discord account does not have the required role.'));
        setPatreonState('needs-login');
      }
    } catch {
      setPatreonError(t('Something went wrong during login. Please try again.'));
      setPatreonState('needs-login');
    }
  };

  const cancelLogin = () => {
    if (loginProvider === 'discord') {
      void window.discordAPI.cancelAuth();
    } else {
      void window.patreonAPI.cancelAuth();
    }
    setPatreonState('needs-login');
  };

  return {
    patreonState,
    patreonError,
    loginProvider,
    handleConnectPatreon,
    handleConnectDiscord,
    cancelLogin,
  };
};
