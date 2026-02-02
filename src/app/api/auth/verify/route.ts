import { NextRequest, NextResponse } from 'next/server';
import { verifyMagicLink } from '@/lib/auth';
import { cookies } from 'next/headers';
import { nanoid } from 'nanoid';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/?error=invalid_token', request.url));
  }

  const result = await verifyMagicLink(token);

  if (!result.success || !result.user) {
    return NextResponse.redirect(new URL(`/?error=${encodeURIComponent(result.error || 'verification_failed')}`, request.url));
  }

  // Crear sesión (cookie segura)
  const sessionToken = nanoid(64);

  // En producción, guardarías esto en Redis/DB
  // Por ahora, usamos una cookie con el userId
  (await cookies()).set('bma_session', JSON.stringify({
    userId: result.user.id,
    token: sessionToken,
    createdAt: new Date().toISOString(),
  }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 días
    path: '/',
  });

  // Redirigir según estado del usuario
  if (result.isNewUser || !result.user.isOnboardingComplete) {
    return NextResponse.redirect(new URL('/onboarding', request.url));
  }

  return NextResponse.redirect(new URL('/agenda', request.url));
}
