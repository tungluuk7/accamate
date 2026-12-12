"use client";

import { Mate, PublicHeader } from '@/components/layout/Brand';
import { Button } from '@/components/ui/Button';
import { LogIn } from 'lucide-react';
import { getSupabase, signInConfigured } from '@/lib/supabase/client';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function SignInError() {
  const reason = useSearchParams().get('error');
  if (reason === 'session') {
    return <p role="alert" className="feedback mb-4 bg-coral text-destructive">We couldn’t verify your session. Please sign in again.</p>;
  }
  if (reason === 'callback') {
    return <p role="alert" className="feedback mb-4 bg-coral text-destructive">Google sign-in didn’t finish. Please try again.</p>;
  }
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  useEffect(() => {
    if (!signInConfigured) return;
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        router.push('/dashboard');
        router.refresh();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const handleGoogleLogin = async () => {
    setStatus('pending');
    try {
      const { error } = await getSupabase().auth.signInWithOAuth({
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
    <>
      <PublicHeader login />
      <main id="main" className="mx-auto grid min-h-[calc(100svh-6rem)] max-w-5xl content-center items-center gap-3 px-5 py-8 md:grid-cols-2 md:gap-12">
        <Mate className="mx-auto w-[min(66vw,18rem)] md:w-full" />
        <div className="panel raised mx-auto w-full max-w-md text-center sm:p-10">
          <p className="eyebrow mb-2">ACCA study hub</p>
          <h1>Welcome to AccaMate</h1>
          <p className="mb-7 mt-3 text-lg text-muted-foreground">
            Sign in to choose your paper, save notes and track every question you master.
          </p>
          {!signInConfigured && (
            <p role="status" className="feedback mb-4 bg-cream text-gold">
              Sign-in is unavailable until Supabase is configured.
            </p>
          )}
          {status === 'idle' && signInConfigured && <Suspense fallback={null}><SignInError /></Suspense>}
          {status === 'failed' && (
            <p role="alert" className="feedback mb-4 bg-coral text-destructive">Couldn’t start Google sign-in. Please try again.</p>
          )}
          <Button size="large" className="w-full" disabled={!signInConfigured || status === 'pending'} onClick={handleGoogleLogin}>
            <LogIn size={22} /> {status === 'pending' ? 'Connecting…' : 'Sign in with Google'}
          </Button>
        </div>
      </main>
    </>
  );
}
