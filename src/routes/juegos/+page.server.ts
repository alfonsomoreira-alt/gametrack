import { dev } from '$app/env';
import {
  GAMETRACK_DEMO_PASSWORD,
  GAMETRACK_DEMO_SESSION_SECRET
} from '$app/env/private';
import { fail } from '@sveltejs/kit';
import { db } from '#lib/server/db.js';
import type { Actions, PageServerLoad } from './$types';

type JuegoDB = {
  id: string | number;
  nombre: string;
  plataforma: string;
  estado: string;
  progreso: number;
  calificacion: number | null;
  notas: string | null;
};

const COOKIE = 'gametrack_demo';
const PLATAFORMAS = ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Otra'];
const ESTADOS = ['Pendiente', 'Jugando', 'Concluido', 'Abandonado'];

// Esta prueba se habilita SOLO en desarrollo local; nunca en un deploy público.
// Sprint 3 sustituirá este acceso temporal con autenticación real y RLS.
const configurado = () =>
  dev &&
  GAMETRACK_DEMO_PASSWORD.length >= 12 &&
  GAMETRACK_DEMO_SESSION_SECRET.length >= 32;

// Web Crypto es compatible con Node y no requiere dependencias de tipos extra.
const codificar = (valor: string) => new TextEncoder().encode(valor);

async function mismoValor(a: string, b: string) {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', codificar(a)),
    crypto.subtle.digest('SHA-256', codificar(b))
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diferencia = 0;
  for (let i = 0; i < bytesA.length; i++) diferencia |= bytesA[i] ^ bytesB[i];
  return diferencia === 0;
}

async function tokenSesion() {
  const clave = await crypto.subtle.importKey(
    'raw',
    codificar(GAMETRACK_DEMO_SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const firma = new Uint8Array(await crypto.subtle.sign(
    'HMAC',
    clave,
    codificar('gametrack-sprint2-demo-v1')
  ));
  return Array.from(firma, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function autorizado(cookies: { get: (nombre: string) => string | undefined }) {
  return configurado() && await mismoValor(cookies.get(COOKIE) ?? '', await tokenSesion());
}

function texto(datos: FormData, campo: string) {
  const valor = datos.get(campo);
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarJuego(datos: FormData) {
  const nombre = texto(datos, 'nombre');
  const plataforma = texto(datos, 'plataforma');
  const estado = texto(datos, 'estado') || 'Pendiente';
  const progresoTexto = texto(datos, 'progreso') || '0';
  const calificacionTexto = texto(datos, 'calificacion');
  const notas = texto(datos, 'notas');
  const progreso = Number(progresoTexto);
  const calificacion = calificacionTexto === '' ? null : Number(calificacionTexto);

  if (!nombre || nombre.length > 100) return { error: 'El nombre debe tener entre 1 y 100 caracteres.' };
  if (!PLATAFORMAS.includes(plataforma)) return { error: 'La plataforma seleccionada no es válida.' };
  if (!ESTADOS.includes(estado)) return { error: 'El estado seleccionado no es válido.' };
  if (!Number.isInteger(progreso) || progreso < 0 || progreso > 100) return { error: 'El progreso debe estar entre 0 y 100.' };
  if (calificacion !== null && (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5)) return { error: 'La calificación debe estar entre 1 y 5.' };
  if (notas.length > 2000) return { error: 'Las notas no pueden superar los 2000 caracteres.' };

  return { juego: { nombre, plataforma, estado, progreso, calificacion, notas: notas || null } };
}

function idValido(datos: FormData) {
  const id = Number(texto(datos, 'id'));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export const load: PageServerLoad = async ({ cookies }) => {
  const disponible = configurado();
  const acceso = await autorizado(cookies);

  if (!acceso) {
    return { disponible, acceso: false, juegos: [] as JuegoDB[] };
  }

  // Los registros sin usuario son exclusivamente de prueba para Sprint 2.
  // No se muestran ni modifican los juegos de cuentas reales.
  try {
    const filas = await db<JuegoDB[]>`
      SELECT id, nombre, plataforma, estado, progreso, calificacion, notas
      FROM public.juegos
      WHERE usuario_id IS NULL
      ORDER BY creado_en DESC, id DESC
    `;

    return {
      disponible,
      acceso: true,
      juegos: filas.map((juego: JuegoDB) => ({ ...juego, id: Number(juego.id) }))
    };
  } catch {
    return { disponible, acceso: true, juegos: [] as JuegoDB[], errorConexion: 'No se pudo consultar PostgreSQL. Revisa la conexión privada en .env.' };
  }
};

export const actions = {
  entrar: async ({ request, cookies }) => {
    if (!configurado()) {
      return fail(503, { ok: false, mensaje: 'Configurá las variables de la demostración en .env y ejecutá npm run dev.' });
    }

    const datos = await request.formData();
    if (!(await mismoValor(texto(datos, 'clave'), GAMETRACK_DEMO_PASSWORD))) {
      return fail(403, { ok: false, mensaje: 'Clave de demostración incorrecta.' });
    }

    cookies.set(COOKIE, await tokenSesion(), {
      path: '/juegos',
      httpOnly: true,
      sameSite: 'strict',
      secure: false, // La demostración solo funciona en localhost (dev).
      maxAge: 60 * 60
    });
    return { ok: true, mensaje: 'Acceso temporal habilitado.' };
  },

  salir: async ({ cookies }) => {
    cookies.delete(COOKIE, { path: '/juegos' });
    return { ok: true, mensaje: 'Sesión de demostración cerrada.' };
  },

  agregar: async ({ request, cookies }) => {
    if (!(await autorizado(cookies))) return fail(403, { ok: false, mensaje: 'Acceso no autorizado.' });
    const validacion = validarJuego(await request.formData());
    if ('error' in validacion) return fail(400, { ok: false, mensaje: validacion.error });
    const juego = validacion.juego!;
    try {
      await db`
        INSERT INTO public.juegos
          (nombre, plataforma, estado, progreso, calificacion, notas, usuario_id)
        VALUES
          (${juego.nombre}, ${juego.plataforma}, ${juego.estado}, ${juego.progreso},
           ${juego.calificacion}, ${juego.notas}, NULL)
      `;
      return { ok: true, mensaje: 'Videojuego agregado a PostgreSQL.' };
    } catch {
      return fail(500, { ok: false, mensaje: 'No se pudo guardar el juego en PostgreSQL.' });
    }
  },

  editar: async ({ request, cookies }) => {
    if (!(await autorizado(cookies))) return fail(403, { ok: false, mensaje: 'Acceso no autorizado.' });
    const datos = await request.formData();
    const id = idValido(datos);
    const validacion = validarJuego(datos);
    if (id === null) return fail(400, { ok: false, mensaje: 'Identificador inválido.' });
    if ('error' in validacion) return fail(400, { ok: false, mensaje: validacion.error });
    const juego = validacion.juego!;
    try {
      const resultado = await db`
        UPDATE public.juegos
        SET nombre = ${juego.nombre}, plataforma = ${juego.plataforma},
            estado = ${juego.estado}, progreso = ${juego.progreso},
            calificacion = ${juego.calificacion}, notas = ${juego.notas}
        WHERE id = ${id} AND usuario_id IS NULL
        RETURNING id
      `;
      if (resultado.length === 0) return fail(404, { ok: false, mensaje: 'No se encontró el juego de demostración.' });
      return { ok: true, mensaje: 'Videojuego actualizado correctamente.' };
    } catch {
      return fail(500, { ok: false, mensaje: 'No se pudo actualizar el juego.' });
    }
  },

  eliminar: async ({ request, cookies }) => {
    if (!(await autorizado(cookies))) return fail(403, { ok: false, mensaje: 'Acceso no autorizado.' });
    const id = idValido(await request.formData());
    if (id === null) return fail(400, { ok: false, mensaje: 'Identificador inválido.' });
    try {
      const resultado = await db`
        DELETE FROM public.juegos
        WHERE id = ${id} AND usuario_id IS NULL
        RETURNING id
      `;
      if (resultado.length === 0) return fail(404, { ok: false, mensaje: 'No se encontró el juego de demostración.' });
      return { ok: true, mensaje: 'Videojuego eliminado correctamente.' };
    } catch {
      return fail(500, { ok: false, mensaje: 'No se pudo eliminar el juego.' });
    }
  }
} satisfies Actions;
