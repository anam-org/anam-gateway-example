'use client';

import { useAnamClient } from '@/hooks/useAnamClient';
import { AnamClientOptions } from '@anam-ai/js-sdk';
import { useState } from 'react';

export const AnamPlayer = () => {
  const { chatStatus, startChat, stopChat } = useAnamClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartChat = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch session token from API
      const response = await fetch('/api/session-token', {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get session token');
      }

      const { sessionToken } = await response.json();

      // Check if proxy is enabled from environment variable
      const enableProxy = process.env.NEXT_PUBLIC_ENABLE_GATEWAY === 'true';

      // Prepare options with proxy configuration if enabled
      const clientOptions: AnamClientOptions = {};

      if (enableProxy) {
        const proxyUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:3001';

        clientOptions.api = {
          apiGateway: {
            enabled: true,
            baseUrl: proxyUrl,
            wsPath: '/ws',
          }
        };
      }

      // Start chat with the session token and optional proxy configuration
      await startChat(sessionToken, clientOptions);
    } catch (err) {
      console.error('Error starting chat:', err);
      setError(err instanceof Error ? err.message : 'Failed to start chat');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStopChat = () => {
    stopChat();
    setError(null);
  };

  return (
    <div className="flex justify-center items-center relative w-full max-w-4xl mx-auto aspect-[3/2]">
      {/* Video Element */}
      <video
        id="video-player"
        className={`h-full w-full object-cover rounded-lg max-w-full aspect-[3/2] bg-black ${
          chatStatus !== 'streaming' ? 'hidden' : ''
        }`}
        autoPlay
        playsInline
      />

      {/* Overlay when not streaming */}
      {chatStatus !== 'streaming' && (
        <div className="absolute flex flex-col justify-center items-center h-full w-full max-w-full aspect-[3/2] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg border-2 border-primary/30 shadow-lg shadow-primary/20">
          <div className="flex flex-col items-center max-w-md text-center gap-4 p-8">
            {/* Loading State */}
            {(chatStatus === 'loading' || isLoading) && (
              <>
                <div className="relative mb-4">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary/60 to-primary/30 rounded-full blur-md opacity-75 animate-pulse"></div>
                  <div className="relative w-20 h-20 bg-background/20 rounded-full flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Starting session...
                </h3>
                <p className="text-sm text-slate-300">
                  Please allow microphone access when prompted
                </p>
              </>
            )}

            {/* Error State */}
            {chatStatus === 'error' && error && (
              <>
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                  <svg
                    className="w-10 h-10 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Connection Error
                </h3>
                <p className="text-sm text-slate-300 mb-4">{error}</p>
                <button
                  onClick={handleStartChat}
                  disabled={isLoading}
                  className="px-6 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white font-semibold rounded-lg shadow-lg shadow-primary/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Try Again
                </button>
              </>
            )}

            {/* Initial State - Start Chat Button */}
            {chatStatus === 'stopped' && !isLoading && !error && (
              <>
                <div className="relative mb-4">
                  <div className="absolute -inset-1 bg-gradient-to-r from-primary/40 to-primary/20 rounded-full blur-lg opacity-75"></div>
                  <div className="relative w-24 h-24 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full flex items-center justify-center border-2 border-primary/40">
                    <svg
                      className="w-12 h-12 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  Ready to Connect
                </h3>
                <p className="text-sm text-slate-300 mb-6">
                  Start a conversation with Cara, your AI assistant
                </p>
                <button
                  onClick={handleStartChat}
                  disabled={isLoading}
                  className="px-8 py-4 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white font-semibold rounded-lg shadow-lg shadow-primary/30 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  Start Chat
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Stop Chat Button - Shows when streaming */}
      {chatStatus === 'streaming' && (
        <button
          onClick={handleStopChat}
          className="absolute top-4 right-4 px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 backdrop-blur-sm"
        >
          End Chat
        </button>
      )}
    </div>
  );
};
