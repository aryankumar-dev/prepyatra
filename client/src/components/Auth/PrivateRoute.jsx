"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext.jsx';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6">
        <span className="flex size-12 animate-pulse items-center justify-center rounded-2xl bg-primary text-xl font-extrabold text-primary-foreground">P</span>
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    );
  }
  return children;
};

export default PrivateRoute;