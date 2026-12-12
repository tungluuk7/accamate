import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { Database } from '@/lib/supabase/database.types';
import { isAuthSessionMissingError } from '@supabase/supabase-js';

export async function middleware(request: NextRequest) {
  // Public pages can render before a development database is configured.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return request.nextUrl.pathname.startsWith('/dashboard')
      ? NextResponse.redirect(new URL('/login', request.url))
      : NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, request.url));
    for (const cookie of supabaseResponse.cookies.getAll()) {
      response.cookies.set(cookie);
    }
    return response;
  }

  const { pathname } = request.nextUrl;
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error && !isAuthSessionMissingError(error)) throw error;
    if (!user && pathname.startsWith('/dashboard')) return redirect('/login');
    if (user && pathname === '/login') return redirect('/dashboard');
  } catch (error) {
    console.error('Session check failed', error);
    if (pathname.startsWith('/dashboard')) return redirect('/login?error=session');
  }
  return supabaseResponse;
}

// Cấu hình Middleware chỉ chạy trên các trang cần thiết, bỏ qua file tĩnh (ảnh, css)
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
