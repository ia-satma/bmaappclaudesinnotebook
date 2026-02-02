import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Lazy initialization - evita errores durante el build de Vercel
let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;
let _client: ReturnType<typeof postgres> | null = null;

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      '❌ DATABASE_URL no está definida.\n' +
      'Asegúrate de configurar las variables de entorno en Vercel.\n' +
      'Formato: postgresql://user:password@host:port/database'
    );
  }
  return url;
}

function getClient() {
  if (_client) return _client;

  const connectionString = getConnectionString();

  _client = postgres(connectionString, {
    prepare: false, // Necesario para Vercel serverless
    ssl: connectionString.includes('railway.app') ? 'require' : false,
    max: process.env.NODE_ENV === 'production' ? 10 : 1,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  return _client;
}

function getDb() {
  if (_db) return _db;
  _db = drizzle(getClient(), { schema });
  return _db;
}

// Proxy para lazy loading - solo se conecta cuando se usa
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
  get(_, prop) {
    const database = getDb();
    const value = database[prop as keyof typeof database];
    if (typeof value === 'function') {
      return value.bind(database);
    }
    return value;
  },
});

// Tipos exportados para uso en la app
export type User = typeof schema.users.$inferSelect;
export type NewUser = typeof schema.users.$inferInsert;
export type Session = typeof schema.sessions.$inferSelect;
export type NewSession = typeof schema.sessions.$inferInsert;
export type UserSchedule = typeof schema.userSchedule.$inferSelect;
export type NetworkingMatch = typeof schema.networkingMatches.$inferSelect;
export type ChatMessage = typeof schema.chatMessages.$inferSelect;

// Función para verificar conexión
export async function testConnection() {
  try {
    const client = getClient();
    const result = await client`SELECT NOW() as time`;
    console.log('✅ Conexión a Railway PostgreSQL exitosa:', result[0].time);
    return true;
  } catch (error) {
    console.error('❌ Error conectando a Railway PostgreSQL:', error);
    return false;
  }
}
