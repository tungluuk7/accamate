"use client";

import { LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function SignInError() {
  const reason = useSearchParams().get('error');
  if (reason === 'session') {
    return <p role="alert" className="mb-4">We couldn’t verify your session. Please sign in again.</p>;
  }
  if (reason === 'callback') {
    return <p role="alert" className="mb-4">Google sign-in didn’t finish. Please try again.</p>;
  }
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  useEffect(() => {
    // Lắng nghe sự thay đổi trạng thái đăng nhập
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.push('/dashboard');
        router.refresh(); // Làm mới để Middleware cập nhật quyền truy cập
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);
  
  const handleGoogleLogin = async () => {
    setStatus('pending');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
    } catch (error) {
      console.error('Google sign-in failed', error);
      setStatus('failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-background-dark transition-colors duration-300">
      <div className="w-full max-w-md p-8 bg-background dark:bg-surface-dark rounded-md shadow-sm border border-border dark:border-border-dark flex flex-col items-center">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-text-primary dark:text-text-darkPrimary mb-2">
            AccaMate
          </h1>
          <p className="text-sm text-text-secondary dark:text-text-darkSecondary">
            Personalized ACCA Study Hub
          </p>
        </div>

        {status === 'idle' && <Suspense fallback={null}><SignInError /></Suspense>}
        {status === 'failed' && (
          <p role="alert" className="mb-4">Couldn’t start Google sign-in. Please try again.</p>
        )}
        <button 
          type="button" 
          disabled={status === 'pending'}
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 bg-acca hover:bg-acca-dark text-white py-3 px-4 rounded transition-colors font-medium"
        >
          <LogIn className="w-5 h-5" />
          <span>{status === 'pending' ? 'Connecting…' : 'Sign in with Google'}</span>
        </button>
        
      </div>
    </div>
  );
}
