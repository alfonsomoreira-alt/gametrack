# GameTrack 🎮

Biblioteca de videojuegos desarrollada para **Programación Web 2**, usando **SvelteKit 3, Svelte 5, TypeScript y PostgreSQL (Supabase)**.

## Funcionalidades

- Página de inicio y navegación.
- Biblioteca de juegos: consultar, agregar, editar y eliminar registros con SQL (GET + acciones POST).
- Estado, plataforma, progreso, puntuación y notas.
- Acceso temporal protegido con contraseña **solo en desarrollo local**. La autenticación de usuarios y sus políticas RLS serán parte del Sprint 3.

## Empezar en Windows PowerShell

```powershell
npm.cmd install
Copy-Item .env.example .env
```

Editá **solo tu archivo local** `.env`: colocá la conexión Session pooler de Supabase (puerto 5432) y definí dos valores privados de demostración:

- `DATABASE_URL`: conexión PostgreSQL.
- `GAMETRACK_DEMO_PASSWORD`: elegí una clave de 12 o más caracteres.
- `GAMETRACK_DEMO_SESSION_SECRET`: elegí un secreto aleatorio de 32 o más caracteres, diferente de la clave.

> **Nunca subas `.env` a GitHub** ni pegues credenciales en capturas. `.env.example` solo contiene ejemplos.

Iniciá el servidor local y visitá `http://localhost:5173/juegos`:

```powershell
npm.cmd run dev
```

Ingresá la clave local de demostración que configuraste. La aplicación guarda y consulta videojuegos en `public.juegos` de Supabase.

## Base de datos

La tabla `public.juegos` debe existir, con estas columnas:
`id`, `usuario_id`, `nombre`, `plataforma`, `estado`, `progreso`, `calificacion`, `notas`, `creado_en` y `actualizado_en`.

El CRUD temporal del Sprint 2 trabaja **solo con filas cuyo `usuario_id IS NULL`**. No modifica juegos de cuentas autenticadas. Se recomienda usar un proyecto de Supabase exclusivo de pruebas. El Sprint 3 incorporará autenticación verdadera, asociará cada juego a un usuario y eliminará este acceso temporal.

**Seguridad:** La conexión SQL utiliza credenciales privilegiadas y queda exclusivamente en el servidor. No desplegues esta demostración públicamente: por diseño, el CRUD se desactiva cuando no está en modo desarrollo. La clave local no sustituye la autenticación multiusuario.

## Comprobación

```powershell
npm.cmd run check
npm.cmd run build
```

## Próximas etapas

- Sprint 3: usuarios, sesiones, autorización por usuario y RLS.
- Sprint 4: despliegue con credenciales y autenticación configuradas correctamente.
