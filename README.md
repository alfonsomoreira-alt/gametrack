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

## Modelagem dos dados (Supabase PostgreSQL)

O projeto possui duas tabelas no schema `public`, criadas no SQL Editor do Supabase.

### `public.juegos` — entidade principal do CRUD

| Coluna | Tipo | Restrições / finalidade |
|---|---|---|
| `id` | `BIGINT` | Chave primária, gerada automaticamente (`IDENTITY`). |
| `usuario_id` | `UUID` | FK opcional para `auth.users(id)`, `ON DELETE CASCADE`. Nesta Sprint, é `NULL` nos dados de demonstração. |
| `nombre` | `VARCHAR(100)` | Obrigatório, não permite apenas espaços. |
| `plataforma` | `VARCHAR(40)` | `PC`, `PlayStation`, `Xbox`, `Nintendo Switch` ou `Otra`. |
| `estado` | `VARCHAR(20)` | `Pendiente`, `Jugando`, `Concluido` ou `Abandonado`; padrão `Pendiente`. |
| `progreso` | `INTEGER` | De 0 a 100; padrão 0. |
| `calificacion` | `INTEGER` | Opcional, de 1 a 5. |
| `notas` | `TEXT` | Opcional. |
| `creado_en` | `TIMESTAMPTZ` | Data de criação, `NOW()`. |
| `actualizado_en` | `TIMESTAMPTZ` | Atualizada automaticamente por trigger antes de cada `UPDATE`. |

Há um índice em `juegos(usuario_id)`. O CRUD do Sprint 2 utiliza apenas registros de demonstração cujo `usuario_id IS NULL`.

### `public.perfiles` — perfis para a Sprint 3

| Coluna | Tipo | Restrições / finalidade |
|---|---|---|
| `id` | `UUID` | Chave primária e FK para `auth.users(id)`, `ON DELETE CASCADE`. |
| `nombre` | `VARCHAR(80)` | Nome obrigatório; valor padrão vazio. |
| `creado_en` | `TIMESTAMPTZ` | Data de criação, `NOW()`. |

**Relacionamentos:** `auth.users` 1:N `public.juegos`; `auth.users` 1:1 `public.perfiles`. As tabelas têm Row Level Security (RLS) ativada, com políticas por usuário autenticado para a futura Sprint 3.

### Integração cliente / servidor

- `src/routes/juegos/+page.server.ts`: `load` executa `SELECT` para listar jogos; Form Actions nomeadas `?/agregar`, `?/editar` e `?/eliminar` executam `INSERT`, `UPDATE` e `DELETE` parametrizados no servidor.
- `src/lib/server/db.ts`: configura a conexão PostgreSQL através da variável privada `DATABASE_URL`.
- `src/routes/juegos/+page.svelte`: renderiza os dados e envia os formulários `POST`; não acessa o banco diretamente.
- `src/env.ts` declara as variáveis privadas exigidas pelo projeto.

**Escopo acadêmico e segurança:** o CRUD atual é uma demonstração exclusiva de desenvolvimento local, protegida com chave temporária, sem autenticação multiusuário. A conta PostgreSQL de conexão possui privilégios elevados, portanto **esta versão não deve ser disponibilizada publicamente**. Na Sprint 3, a autenticação real e as permissões por usuário substituirão o acesso de demonstração. A aplicação não publica credenciais e não versiona `.env`.
