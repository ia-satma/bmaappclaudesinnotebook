import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { networkingLikes, networkingMatches, users } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { cookies } from 'next/headers';

// POST - Dar like a un perfil (doble opt-in para match)
export async function POST(request: NextRequest) {
  try {
    const session = (await cookies()).get('bma_session');

    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { userId } = JSON.parse(session.value);
    const { toUserId } = await request.json();

    // Verificar que no sea a sí mismo
    if (userId === toUserId) {
      return NextResponse.json({ error: 'No puedes darte like a ti mismo' }, { status: 400 });
    }

    // Verificar si ya existe el like
    const [existingLike] = await db
      .select()
      .from(networkingLikes)
      .where(
        and(
          eq(networkingLikes.fromUserId, userId),
          eq(networkingLikes.toUserId, toUserId)
        )
      )
      .limit(1);

    if (existingLike) {
      return NextResponse.json({ message: 'Ya le diste like' });
    }

    // Crear el like
    await db.insert(networkingLikes).values({
      fromUserId: userId,
      toUserId,
    });

    // Verificar si hay match (el otro usuario también dio like)
    const [mutualLike] = await db
      .select()
      .from(networkingLikes)
      .where(
        and(
          eq(networkingLikes.fromUserId, toUserId),
          eq(networkingLikes.toUserId, userId)
        )
      )
      .limit(1);

    if (mutualLike) {
      // ¡Es un match! Crear el registro de match
      const [match] = await db
        .insert(networkingMatches)
        .values({
          userAId: userId < toUserId ? userId : toUserId, // Ordenar IDs para evitar duplicados
          userBId: userId < toUserId ? toUserId : userId,
        })
        .returning();

      // Obtener datos del otro usuario para la respuesta
      const [matchedUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, toUserId))
        .limit(1);

      return NextResponse.json({
        isMatch: true,
        match,
        matchedUser: {
          id: matchedUser.id,
          fullName: matchedUser.fullName,
          photoUrl: matchedUser.photoUrl,
          company: matchedUser.company,
          position: matchedUser.position,
        },
      });
    }

    return NextResponse.json({
      isMatch: false,
      message: 'Like enviado',
    });
  } catch (error) {
    console.error('Error processing like:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}
