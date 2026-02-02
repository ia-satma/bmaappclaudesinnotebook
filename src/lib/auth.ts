import { db } from './db';
import { magicLinks, users } from './db/schema';
import { eq, and, gt } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { Resend } from 'resend';

// Lazy initialization de Resend
let _resend: Resend | null = null;

function getResend(): Resend {
  if (_resend) return _resend;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      '❌ RESEND_API_KEY no está definida.\n' +
      'Configura la variable de entorno en Vercel.'
    );
  }

  _resend = new Resend(apiKey);
  return _resend;
}

const MAGIC_LINK_EXPIRY_MINUTES = 15;

// Generar y enviar Magic Link
export async function sendMagicLink(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Generar token único
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + MAGIC_LINK_EXPIRY_MINUTES * 60 * 1000);

    // Guardar en BD
    await db.insert(magicLinks).values({
      email: email.toLowerCase(),
      token,
      expiresAt,
    });

    // Construir URL del magic link
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const magicLinkUrl = `${appUrl}/api/auth/verify?token=${token}`;

    // Enviar email con Resend
    const resend = getResend();
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Congreso BMA 2026 <onboarding@resend.dev>',
      to: email,
      subject: '🔐 Tu acceso al Congreso BMA 2026',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
            .header { text-align: center; margin-bottom: 40px; }
            .logo { font-size: 32px; font-weight: bold; color: #1e3a5f; }
            .button { display: inline-block; padding: 16px 32px; background: #1e3a5f; color: white; text-decoration: none; border-radius: 12px; font-weight: 600; margin: 20px 0; }
            .footer { margin-top: 40px; text-align: center; color: #666; font-size: 14px; }
            .warning { background: #fff3cd; border-radius: 8px; padding: 12px; margin-top: 20px; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">⚖️ Congreso BMA 2026</div>
            </div>

            <p>¡Hola!</p>

            <p>Has solicitado acceso a la App del Congreso BMA 2026. Haz clic en el botón para iniciar sesión:</p>

            <div style="text-align: center;">
              <a href="${magicLinkUrl}" class="button">Acceder al Congreso →</a>
            </div>

            <div class="warning">
              ⏱️ Este enlace expira en ${MAGIC_LINK_EXPIRY_MINUTES} minutos y solo puede usarse una vez.
            </div>

            <p>Si no solicitaste este acceso, puedes ignorar este correo.</p>

            <div class="footer">
              <p>© 2026 Barra Mexicana de Abogados</p>
              <p>Este es un correo automático, por favor no respondas.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending magic link:', error);
    return { success: false, error: 'Error enviando el enlace. Intenta de nuevo.' };
  }
}

// Verificar Magic Link y crear sesión
export async function verifyMagicLink(token: string): Promise<{
  success: boolean;
  user?: typeof users.$inferSelect;
  isNewUser?: boolean;
  error?: string
}> {
  try {
    // Buscar token válido (no usado y no expirado)
    const [magicLink] = await db
      .select()
      .from(magicLinks)
      .where(
        and(
          eq(magicLinks.token, token),
          gt(magicLinks.expiresAt, new Date())
        )
      )
      .limit(1);

    if (!magicLink) {
      return { success: false, error: 'Enlace inválido o expirado' };
    }

    if (magicLink.usedAt) {
      return { success: false, error: 'Este enlace ya fue utilizado' };
    }

    // Marcar como usado
    await db
      .update(magicLinks)
      .set({ usedAt: new Date() })
      .where(eq(magicLinks.id, magicLink.id));

    // Buscar o crear usuario
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, magicLink.email))
      .limit(1);

    let isNewUser = false;

    if (!user) {
      // Crear nuevo usuario
      const [newUser] = await db
        .insert(users)
        .values({
          email: magicLink.email,
          profileCompleteness: 10, // Email cuenta como 10%
        })
        .returning();

      user = newUser;
      isNewUser = true;
    }

    // Actualizar última actividad
    await db
      .update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, user.id));

    return { success: true, user, isNewUser };
  } catch (error) {
    console.error('Error verifying magic link:', error);
    return { success: false, error: 'Error verificando el enlace' };
  }
}

// Calcular porcentaje de completitud del perfil
export function calculateProfileCompleteness(user: Partial<typeof users.$inferSelect>): number {
  let score = 0;

  if (user.email) score += 10;
  if (user.fullName) score += 15;
  if (user.photoUrl) score += 15;
  if (user.company) score += 10;
  if (user.position) score += 10;
  if (user.bio && user.bio.length > 20) score += 15;
  if (user.specialties && (user.specialties as string[]).length > 0) score += 15;
  if (user.linkedinUrl) score += 10;

  return Math.min(score, 100);
}
