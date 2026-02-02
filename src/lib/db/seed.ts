/**
 * Script de seed para poblar la base de datos con datos de prueba
 * Ejecutar con: npx tsx src/lib/db/seed.ts
 */

import { db } from './index';
import { users, sessions, sponsors, livePolls } from './schema';

const MOCK_USERS = [
  {
    email: 'admin@bma.org.mx',
    fullName: 'Administrador BMA',
    company: 'Barra Mexicana de Abogados',
    position: 'Coordinador General',
    specialties: ['Organización', 'Eventos'],
    role: 'organizer' as const,
    membershipType: 'vip' as const,
    isOnboardingComplete: true,
    profileCompleteness: 100,
  },
  {
    email: 'maria.garcia@example.com',
    fullName: 'María García López',
    company: 'García & Asociados',
    position: 'Socia Fundadora',
    specialties: ['Derecho Corporativo', 'M&A', 'Compliance'],
    lookingFor: ['Socios estratégicos', 'Intercambio de conocimiento'],
    bio: 'Especialista en fusiones y adquisiciones con 15 años de experiencia.',
    photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    role: 'attendee' as const,
    membershipType: 'socio_bma' as const,
    isOnboardingComplete: true,
    profileCompleteness: 90,
  },
  {
    email: 'carlos.rodriguez@example.com',
    fullName: 'Carlos Rodríguez Pérez',
    company: 'Tech Legal MX',
    position: 'Director Legal',
    specialties: ['Derecho Digital', 'Propiedad Intelectual', 'Startups'],
    lookingFor: ['Clientes potenciales', 'Networking general'],
    bio: 'Apasionado por la intersección entre derecho y tecnología.',
    photoUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    role: 'speaker' as const,
    membershipType: 'socio_bma' as const,
    isOnboardingComplete: true,
    profileCompleteness: 95,
  },
];

const MOCK_SESSIONS = [
  {
    title: 'Keynote: El Futuro del Derecho con IA',
    description: 'Explorando cómo la inteligencia artificial está transformando la práctica legal. Analizaremos casos de uso reales, ética y el impacto en la profesión.',
    speakers: ['Dr. Carlos Mendoza', 'Dra. Ana Ruiz'],
    type: 'keynote' as const,
    room: 'Auditorio Principal',
    startsAt: new Date('2026-03-15T09:00:00'),
    endsAt: new Date('2026-03-15T10:00:00'),
    maxCapacity: 500,
    hasLivePolling: true,
    hasQAndA: true,
    tags: ['IA', 'Innovación', 'Tendencias'],
  },
  {
    title: 'Panel: Compliance en la Era Digital',
    description: 'Mejores prácticas para implementar programas de compliance efectivos en un entorno cada vez más digitalizado.',
    speakers: ['Lic. María García', 'Mtro. Juan López', 'Dra. Patricia Hernández'],
    type: 'panel' as const,
    room: 'Sala B',
    startsAt: new Date('2026-03-15T10:30:00'),
    endsAt: new Date('2026-03-15T12:00:00'),
    maxCapacity: 150,
    hasLivePolling: true,
    hasQAndA: true,
    tags: ['Compliance', 'Corporativo', 'Digital'],
  },
  {
    title: 'Networking Lunch',
    description: 'Conecta con otros asistentes durante el almuerzo. Mesas temáticas por área de práctica.',
    speakers: [],
    type: 'networking' as const,
    room: 'Terraza',
    startsAt: new Date('2026-03-15T12:00:00'),
    endsAt: new Date('2026-03-15T14:00:00'),
    tags: ['Networking'],
  },
  {
    title: 'Workshop: Legal Design Thinking',
    description: 'Aprende a aplicar metodologías de diseño en servicios legales. Sesión práctica con ejercicios en equipo.',
    speakers: ['Mtro. Roberto Sánchez'],
    type: 'workshop' as const,
    room: 'Sala C',
    startsAt: new Date('2026-03-15T14:00:00'),
    endsAt: new Date('2026-03-15T16:00:00'),
    maxCapacity: 40,
    tags: ['Innovación', 'Práctica', 'Diseño'],
  },
  {
    title: 'Mesa Redonda: Arbitraje Internacional',
    description: 'Tendencias y desafíos del arbitraje comercial internacional. Panel de expertos.',
    speakers: ['Dr. Fernando Ríos', 'Lic. Carmen Vega', 'Mtro. Luis Aguilar'],
    type: 'panel' as const,
    room: 'Sala A',
    startsAt: new Date('2026-03-15T16:30:00'),
    endsAt: new Date('2026-03-15T18:00:00'),
    maxCapacity: 100,
    hasQAndA: true,
    tags: ['Arbitraje', 'Internacional', 'Litigio'],
  },
  {
    title: 'Cóctel de Clausura',
    description: 'Celebra el final del primer día con networking informal y música en vivo.',
    speakers: [],
    type: 'networking' as const,
    room: 'Salón Principal',
    startsAt: new Date('2026-03-15T19:00:00'),
    endsAt: new Date('2026-03-15T22:00:00'),
    tags: ['Networking', 'Social'],
    isVipOnly: false,
  },
];

const MOCK_SPONSORS = [
  {
    name: 'LexTech Solutions',
    description: 'Soluciones tecnológicas para despachos de abogados',
    logoUrl: 'https://via.placeholder.com/200x100?text=LexTech',
    websiteUrl: 'https://lextech.example.com',
    tier: 'platinum',
    boothLocation: 'Stand A1',
  },
  {
    name: 'Bufete Internacional',
    description: 'Firma global de abogados con presencia en 40 países',
    logoUrl: 'https://via.placeholder.com/200x100?text=Bufete+Intl',
    websiteUrl: 'https://bufeteintl.example.com',
    tier: 'gold',
    boothLocation: 'Stand B3',
  },
  {
    name: 'Legal Cloud MX',
    description: 'Software de gestión para despachos en la nube',
    logoUrl: 'https://via.placeholder.com/200x100?text=LegalCloud',
    websiteUrl: 'https://legalcloud.example.com',
    tier: 'silver',
    boothLocation: 'Stand C5',
  },
];

async function seed() {
  console.log('🌱 Iniciando seed de la base de datos...\n');

  try {
    // Insertar usuarios
    console.log('👥 Insertando usuarios...');
    const insertedUsers = await db.insert(users).values(MOCK_USERS).returning();
    console.log(`   ✅ ${insertedUsers.length} usuarios insertados\n`);

    // Insertar sesiones
    console.log('📅 Insertando sesiones...');
    const insertedSessions = await db.insert(sessions).values(MOCK_SESSIONS).returning();
    console.log(`   ✅ ${insertedSessions.length} sesiones insertadas\n`);

    // Insertar patrocinadores
    console.log('🏢 Insertando patrocinadores...');
    const insertedSponsors = await db.insert(sponsors).values(MOCK_SPONSORS).returning();
    console.log(`   ✅ ${insertedSponsors.length} patrocinadores insertados\n`);

    // Insertar encuesta de prueba
    console.log('📊 Insertando encuesta de prueba...');
    const keynoteSession = insertedSessions.find(s => s.type === 'keynote');
    if (keynoteSession) {
      await db.insert(livePolls).values({
        sessionId: keynoteSession.id,
        question: '¿Crees que la IA reemplazará a los abogados en 10 años?',
        options: ['Sí, completamente', 'Parcialmente', 'No, solo será una herramienta', 'Es difícil predecir'],
        isActive: false,
      });
      console.log('   ✅ Encuesta insertada\n');
    }

    console.log('✨ Seed completado exitosamente!\n');
    console.log('📋 Resumen:');
    console.log(`   - ${insertedUsers.length} usuarios`);
    console.log(`   - ${insertedSessions.length} sesiones`);
    console.log(`   - ${insertedSponsors.length} patrocinadores`);
    console.log(`   - 1 encuesta\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
    process.exit(1);
  }
}

seed();
