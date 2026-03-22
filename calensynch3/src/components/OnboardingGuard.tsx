import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useFirestore } from '../hooks/useFirestore';
import { University } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

export function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { data: universities, loading } = useFirestore<University>('universities');
  const location = useLocation();

  if (loading) return <LoadingSpinner fullScreen />;

  // If no universities and not already on onboarding, redirect to onboarding
  if (universities.length === 0 && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // If has universities and on onboarding, redirect to dashboard
  if (universities.length > 0 && location.pathname === '/onboarding') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
