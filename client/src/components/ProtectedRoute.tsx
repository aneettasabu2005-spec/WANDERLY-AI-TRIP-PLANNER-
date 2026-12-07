import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plane } from 'lucide-react';

export function PageLoader({ label = 'Preparing your journey' }: { label?: string }) {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-[#f7fafc] px-6 pt-20">
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative grid h-16 w-16 place-items-center rounded-full bg-white shadow-soft">
          <span className="absolute inset-0 animate-pulse-ring rounded-full border border-sky-300" />
          <Plane size={24} className="animate-float text-sky-500" />
        </div>
        <div>
          <p className="font-display text-xl font-medium text-navy-950">{label}</p>
          <p className="mt-1 text-sm text-navy-400">Just a moment.</p>
        </div>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Checking your travel journal" />;
  if (!user) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />;
  }
  return <>{children}</>;
}
