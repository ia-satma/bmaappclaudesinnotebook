import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { userSchedule, sessions } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { cookies } from 'next/headers';

// GET - Obtener agenda personal del usuario
export async function GET() {
  try {
    const session = (await cookies()).get('bma_session');

    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { userId } = JSON.parse(session.value);

    const schedule = await db
      .select({
        id: userSchedule.id,
        sessionId: userSchedule.sessionId,
        isConfirmed: userSchedule.isConfirmed,
        session: sessions,
      })
      .from(userSchedule)
      .innerJoin(sessions, eq(userSchedule.sessionId, sessions.id))
      .where(eq(userSchedule.userId, userId));

    return NextResponse.json({ schedule });
  } catch (error) {
    console.error('Error fetching schedule:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

// POST - Agregar o remover sesión de la agenda
export async function POST(request: NextRequest) {
  try {
    const session = (await cookies()).get('bma_session');

    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { userId } = JSON.parse(session.value);
    const { sessionId, action } = await request.json();

    if (action === 'add') {
      // Verificar si ya existe
      const [existing] = await db
        .select()
        .from(userSchedule)
        .where(
          and(
            eq(userSchedule.userId, userId),
            eq(userSchedule.sessionId, sessionId)
          )
        )
        .limit(1);

      if (existing) {
        return NextResponse.json({ message: 'Ya está en tu agenda' });
      }

      // Agregar a la agenda
      const [newEntry] = await db
        .insert(userSchedule)
        .values({
          userId,
          sessionId,
        })
        .returning();

      return NextResponse.json({ entry: newEntry, message: 'Agregado a tu agenda' });
    } else if (action === 'remove') {
      await db
        .delete(userSchedule)
        .where(
          and(
            eq(userSchedule.userId, userId),
            eq(userSchedule.sessionId, sessionId)
          )
        );

      return NextResponse.json({ message: 'Removido de tu agenda' });
    }

    return NextResponse.json({ error: 'Acción no válida' }, { status: 400 });
  } catch (error) {
    console.error('Error updating schedule:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
