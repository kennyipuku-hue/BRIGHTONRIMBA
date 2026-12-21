import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export default function RequireAdmin({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] = useState<
    'checking' | 'allowed' | 'denied'
  >('checking');

  useEffect(() => {
    let disposed = false;
    let checkId = 0;
    let verifiedUserId: string | null = null;
    let timer: ReturnType<typeof setTimeout>;

    const verifyAdmin = async (id: number) => {
      try {
        const { data: { user }, error } =
          await supabase.auth.getUser();

        if (error || !user) {
          throw new Error('Authentication required.');
        }

        const { data: admin, error: adminError } =
          await supabase
            .from('admin_users')
            .select('id, role, is_active')
            .eq('id', user.id)
            .eq('is_active', true)
            .in('role', ['owner', 'admin'])
            .maybeSingle();

        if (disposed || id !== checkId) return;

        if (adminError || !admin) {
          throw new Error('Access denied.');
        }

        verifiedUserId = user.id;
        setStatus('allowed');

      } catch {
        if (!disposed && id === checkId) {
          verifiedUserId = null;
          setStatus('denied');
        }
      }
    };

    const scheduleCheck = (showLoading = true) => {
      const id = ++checkId;

      clearTimeout(timer);

      if (showLoading) {
        setStatus('checking');
      }

      timer = setTimeout(() => {
        void verifyAdmin(id);
      }, 0);
    };

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          if (!session) {
            checkId++;
            clearTimeout(timer);
            verifiedUserId = null;
            setStatus('denied');
          } else {
            scheduleCheck(
              verifiedUserId !== session.user.id
            );
          }
        }
      );

    scheduleCheck();

    return () => {
      disposed = true;
      checkId++;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal-900 text-ivory-100">
        Verifying administrator access...
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}