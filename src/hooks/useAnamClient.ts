'use client';

import { useContext } from 'react';
import { AnamClientContext } from '@/providers/AnamProvider';

export function useAnamClient() {
  const context = useContext(AnamClientContext);
  if (context === undefined) {
    throw new Error('useAnamClient must be used within an AnamClientProvider');
  }
  return context;
}
