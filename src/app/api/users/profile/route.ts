import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { calculateProfileCompleteness } from '@/lib/auth';

// GET - Obtener perfil del usuario actual
export async function GET() {
  try {
    const session = (await cookies()).get('bma_session');

    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { userId } = JSON.parse(session.value);

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error getting profile:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// PATCH - Actualizar perfil
export async function PATCH(request: NextRequest) {
  try {
    const session = (await cookies()).get('bma_session');

    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { userId } = JSON.parse(session.value);
    const updates = await request.json();

    // Calcular completitud del perfil
    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    const mergedData = { ...currentUser, ...updates };
    const profileCompleteness = calculateProfileCompleteness(mergedData);

    // Actualizar usuario
    const [updatedUser] = await db
      .update(users)
      .set({
        ...updates,
        profileCompleteness,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
