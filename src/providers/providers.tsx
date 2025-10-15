import { AnamClientProvider } from '@/providers/AnamProvider';
import { ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export default function Providers({
  children,
}: ProvidersProps) {
  return (
    <AnamClientProvider>
    {children}
    </AnamClientProvider>
  );
}
