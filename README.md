# ⚖️ XX Congreso Nacional de Abogados BMA 2026

**App Oficial** | 19-21 Febrero 2026 | Parque Fundidora, Monterrey

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Railway-purple)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)

---

## 🚀 Stack Tecnológico

| Servicio | Propósito |
|----------|-----------|
| **GitHub** | Repositorio y CI/CD |
| **Railway** | Base de datos PostgreSQL |
| **Vercel** | Hosting del frontend (Next.js) |
| **Resend** | Emails transaccionales |

---

## 📋 Configuración Paso a Paso

### 1️⃣ Clonar y Configurar Localmente

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/congreso-bma-2026.git
cd congreso-bma-2026

# Instalar dependencias
npm install

# Copiar archivo de variables de entorno
cp .env.local.example .env.local
```

### 2️⃣ Configurar Railway (Base de Datos)

1. Ve a [Railway](https://railway.app) y crea un nuevo proyecto
2. Agrega un servicio **PostgreSQL**
3. En el servicio PostgreSQL, ve a **Variables** o **Connect**
4. Copia la `DATABASE_URL` (formato: `postgresql://...`)
5. Pégala en tu `.env.local`:
   ```
   DATABASE_URL="postgresql://postgres:xxx@containers-us-west-xxx.railway.app:5432/railway"
   ```

### 3️⃣ Configurar Resend (Emails)

1. Ve a [Resend](https://resend.com) y crea una cuenta
2. Genera una API Key en [API Keys](https://resend.com/api-keys)
3. Agrégala en tu `.env.local`:
   ```
   RESEND_API_KEY="re_xxxxxxxxxxxx"
   ```

### 4️⃣ Inicializar Base de Datos

```bash
# Crear las tablas en Railway
npm run db:push

# (Opcional) Poblar con datos de prueba
npx tsx src/lib/db/seed.ts

# (Opcional) Ver la base de datos con Drizzle Studio
npm run db:studio
```

### 5️⃣ Ejecutar en Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) 🎉

---

## 🚀 Deploy a Producción

### Configurar Vercel

1. Ve a [Vercel](https://vercel.com) e importa tu repositorio de GitHub
2. En **Settings > Environment Variables**, agrega:

| Variable | Valor |
|----------|-------|
| `DATABASE_URL` | Tu URL de Railway |
| `RESEND_API_KEY` | Tu API key de Resend |
| `NEXT_PUBLIC_APP_URL` | `https://tu-dominio.vercel.app` |

3. Deploy automático con cada push a `main` ✅

### Configurar GitHub Actions (CI/CD)

Agrega estos secrets en tu repositorio de GitHub:
- **Settings > Secrets and variables > Actions**

| Secret | Descripción |
|--------|-------------|
| `DATABASE_URL` | URL de Railway para migraciones |
| `NEXT_PUBLIC_APP_URL` | URL de producción |

---

## 📁 Estructura del Proyecto

```
congreso-bma-2026/
├── src/
│   ├── app/                    # App Router (Next.js 14)
│   │   ├── (app)/             # Rutas autenticadas
│   │   │   ├── agenda/        # 📅 Vista de agenda (Bento Grid)
│   │   │   ├── networking/    # 🤝 Business Tinder
│   │   │   └── layout.tsx     # Layout con navegación
│   │   ├── api/               # API Routes
│   │   │   ├── auth/          # 🔐 Magic Links
│   │   │   ├── agenda/        # 📋 CRUD agenda
│   │   │   └── networking/    # 💕 Matchmaking
│   │   ├── onboarding/        # ✨ Flujo gamificado
│   │   └── page.tsx           # 🏠 Landing page
│   ├── hooks/                 # Custom hooks (offline)
│   └── lib/
│       ├── db/
│       │   ├── schema.ts      # 📊 Esquema Drizzle
│       │   ├── index.ts       # 🔌 Conexión Railway
│       │   └── seed.ts        # 🌱 Datos de prueba
│       ├── auth.ts            # 🔐 Magic Links
│       └── utils.ts           # 🛠️ Utilidades
├── public/
│   └── manifest.json          # 📱 PWA config
├── .github/
│   └── workflows/ci.yml       # 🔄 GitHub Actions
├── vercel.json                # ⚡ Config Vercel
└── drizzle.config.ts          # 🗄️ Config Drizzle
```

---

## 🗄️ Esquema de Base de Datos

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   users     │────▶│ user_schedule │◀────│    sessions     │
└─────────────┘     └──────────────┘     └─────────────────┘
       │                                          │
       │            ┌──────────────────┐          │
       └───────────▶│ networking_likes │◀─────────┘
                    └──────────────────┘
                             │
                    ┌────────▼─────────┐
                    │networking_matches│
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │  chat_messages   │
                    └──────────────────┘
```

---

## ✨ Características

### 🎫 Acceso sin Contraseña
- Magic Links via email (Resend)
- Sesiones seguras con cookies httpOnly

### 📅 Agenda Inteligente
- Vista Bento Grid moderna
- Detección de conflictos de horario
- Modo offline con localStorage
- Sincronización automática

### 🤝 Networking "Business Tinder"
- Swipe cards con Framer Motion
- Matchmaking de doble opt-in
- Chat privado entre matches

### 📱 PWA Ready
- Instalable en móvil
- Funciona sin conexión
- Actualizaciones automáticas

---

## 🛠️ Scripts Disponibles

```bash
npm run dev          # Desarrollo local
npm run build        # Build de producción
npm run start        # Iniciar producción
npm run lint         # Verificar código
npm run db:push      # Sincronizar esquema con Railway
npm run db:generate  # Generar migraciones
npm run db:studio    # Abrir Drizzle Studio
```

---

## 📊 Variables de Entorno

| Variable | Requerida | Descripción |
|----------|-----------|-------------|
| `DATABASE_URL` | ✅ | URL de PostgreSQL (Railway) |
| `NEXT_PUBLIC_APP_URL` | ✅ | URL de la app |
| `RESEND_API_KEY` | ✅ | API key de Resend |
| `STRIPE_SECRET_KEY` | ❌ | Para pagos (futuro) |
| `SESSION_SECRET` | ❌ | Secret para sesiones |

---

## 📈 Roadmap

- [x] Landing page con countdown
- [x] Sistema de autenticación Magic Links
- [x] Onboarding gamificado
- [x] Agenda con vista Bento Grid
- [x] Networking swipeable
- [x] Modo offline
- [ ] Panel de administración
- [ ] Push notifications
- [ ] Integración con streaming
- [ ] Analytics dashboard

---

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📄 Licencia

Desarrollado para la **Barra Mexicana de Abogados** © 2026

---

<p align="center">
  <strong>XX Congreso Nacional de Abogados</strong><br>
  📍 Parque Fundidora - Nave Lewis, Monterrey, N.L.<br>
  📅 19 - 21 de Febrero 2026
</p>
