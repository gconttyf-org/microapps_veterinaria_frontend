import { useContext } from 'react';
import { AuthContext } from '@/features/auth/hooks/authContext';
import type { AuthContextValue } from '@/features/auth/types/auth.types';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return context;
}
