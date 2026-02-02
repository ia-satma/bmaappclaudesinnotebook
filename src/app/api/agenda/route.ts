import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sessions } from '@/lib/db/schema';
import { gte, lte, and, or, ilike } from 'drizzle-orm';

// GET - Obtener todas las sesiones (con filtros opcionales)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const date = searchParams.get('date');
    const type = searchParams.get('type');
    const search = searchParams.get('search');

    let query = db.select().from(sessions);

    // Filtrar por fecha
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query.where(
        and(
          gte(sessions.startsAt, startOfDay),
          lte(sessions.startsAt, endOfDay)
        )
      ) as any;
    }

    const allSessions = await query;

    // Filtrar en memoria si es necesario (por tipo o búsqueda)
    let filteredSessions = allSessions;

    if (type) {
      filteredSessions = filteredSessions.filter(s => s.type === type);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filteredSessions = filteredSessions.filter(s =>
        s.title.toLowerCase().includes(searchLower) ||
        s.description?.toLowerCase().includes(searchLower) ||
        (s.speakers as string[])?.some(sp => sp.toLowerCase().includes(searchLower))
      );
    }

    // Ordenar por hora de inicio
    filteredSessions.sort((a, b) =>
      new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );

    return NextResponse.json({
      sessions: filteredSessions,
      total: filteredSessions.length,
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
