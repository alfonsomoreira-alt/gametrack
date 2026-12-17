
import postgres from 'postgres';
import { DATABASE_URL } from '$app/env/private';

// Conexión privada a PostgreSQL en Supabase
export const db = postgres(DATABASE_URL, {
  ssl: 'require',
  max: 3
});