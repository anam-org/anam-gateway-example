'use client';


import {
  AnamClient,
  AnamClientOptions,
  AnamEvent,
  createClient,
} from '@anam-ai/js-sdk';
import {
  createContext,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react';

type AnamClientContextType = {
  chatStatus: 'loading' | 'streaming' | 'stopped' | 'error';
  setChatStatus: (
    status: 'loading' | 'streaming' | 'stopped' | 'error',
  ) => void;
  audioDeviceId: string | undefined;
  setAudioDeviceId: (deviceId: string) => void;
  startChat: (sessionToken: string, options?: AnamClientOptions) => void;
  stopChat: () => void;
  anamClient: AnamClient | null;
};

export const AnamClientContext = createContext<
  AnamClientContextType | undefined
>(undefined);

type AnamClientProviderProps = {
  children: ReactNode;
};

export function AnamClientProvider({ children }: AnamClientProviderProps) {
  const [chatStatus, setChatStatus] = useState<
    'loading' | 'streaming' | 'stopped' | 'error'
  >('stopped');
  const [anamClient, setAnamClient] = useState<AnamClient | null>(null);
  const [audioDeviceId, setAudioDeviceId] = useState<string | undefined>(
    undefined,
  );

  const startChat = useCallback(
    async (sessionToken: string, options?: AnamClientOptions) => {
      if (!sessionToken) {
        throw new Error('No session token provided');
      }

      if (anamClient) {
        anamClient.stopStreaming();
      }

      setChatStatus('loading');
      try {
        const client = createClient(sessionToken, {
          ...options,
          audioDeviceId,
        });

        client.addListener(AnamEvent.CONNECTION_CLOSED, (closeCode, reason) => {
          setChatStatus('stopped');
        });

        client.addListener(AnamEvent.VIDEO_PLAY_STARTED, () => {
          setChatStatus('streaming');
        });

        try {
          await client.streamToVideoElement('video-player');
          setAnamClient(client);
        } catch (error: unknown) {
          setChatStatus('error');
          setAnamClient(null);
        }
      } catch (error) {
        console.error('Error creating Anam client:', error);
        setChatStatus('error');
      }
    },
    [anamClient, audioDeviceId],
  );

  const stopChat = useCallback(() => {
    if (anamClient) {
      anamClient.stopStreaming();
      setAnamClient(null);
    }
    setChatStatus('stopped');
  }, [anamClient]);

  useEffect(() => {
    return () => {
      if (anamClient) {
        anamClient.stopStreaming();
      }
    };
  }, [anamClient]);

  const value = {
    chatStatus,
    setChatStatus,
    audioDeviceId,
    setAudioDeviceId,
    startChat,
    stopChat,
    anamClient,
  };

  return (
    <AnamClientContext.Provider value={value}>
      {children}
    </AnamClientContext.Provider>
  );
}
