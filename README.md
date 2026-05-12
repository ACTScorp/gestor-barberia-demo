# Gestor Barbería — Demo

Sistema de gestión para barberías con IA integrada. Demo funcional construida con Next.js 15, Supabase y Shadcn UI.

## Stack

- **Framework**: Next.js 16 (App Router, React Server Components, Turbopack)
- **Base de datos**: Supabase (PostgreSQL)
- **UI**: Shadcn UI + Tailwind CSS v4
- **Lenguaje**: TypeScript estricto
- **Validación**: Zod
- **Fechas**: date-fns (locale `es`)
- **Íconos de plataformas**: @icons-pack/react-simple-icons

## Funcionalidades

| Sección | Descripción |
|---------|-------------|
| **Dashboard** | 7 métricas calculadas en tiempo real: turnos de hoy/semana, conversaciones activas, mensajes sin leer, ingresos estimados, top servicios, próximo turno |
| **Agente IA** | Wizard de 5 pasos para personalizar nombre, personalidad, tono y saludo. Editor de prompt del sistema con restauración a default |
| **Conversaciones** | Lista filtrable por plataforma (Instagram, WhatsApp, Messenger, TikTok) con logos oficiales. Chat individual con burbujas por sender |
| **Agenda** | Vista semanal Lun-Sáb navegable. Modal lateral con datos del lead, detalle del turno e historial |
| **Configuración** | 5 toggles de conexión (IG, WA, Messenger, TikTok, Google Calendar) con persistencia en DB |

## Comandos

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Lint
npm run lint
```

## Variables de entorno

Crear `.env.local` con:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Ver `.env.example` para referencia.

## Deploy en Vercel

1. Conectar el repositorio en [vercel.com](https://vercel.com)
2. Agregar las 3 variables de entorno en Settings → Environment Variables
3. Deploy automático en cada push a `main`

## Notas de diseño

- **Sin autenticación**: demo pública, todas las rutas son accesibles
- **Single-tenant**: una sola barbería (`Barbería Capital`)
- **RLS desactivado**: intencional para la demo
- **Diseño neutral Shadcn**: preparado para reemplazo de sistema de diseño en fase posterior
