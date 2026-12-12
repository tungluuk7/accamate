import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { Database } from '@/lib/supabase/database.types';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const failed = NextResponse.redirect(new URL('/login?error=callback', request.url));
  if (!code || request.nextUrl.searchParams.has('error')) return failed;

  const success = NextResponse.redirect(new URL('/dashboard', request.url));
  try {
    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(cookies) {
            for (const { name, value, options } of cookies) {
              success.cookies.set(name, value, options);
            }
          },
        },
      }
    );
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return data.session ? success : failed;
  } catch (error) {
    console.error('Sign-in callback failed', error);
    return failed;
  }
}
