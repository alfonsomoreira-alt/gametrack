import { defineEnvVars } from '@sveltejs/kit/env';

// Todas estas variables son privadas del servidor.
export const variables = defineEnvVars({
  DATABASE_URL: {},
  GAMETRACK_DEMO_PASSWORD: {},
  GAMETRACK_DEMO_SESSION_SECRET: {}
});
