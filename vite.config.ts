import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: {
      'import.meta.env.PROFESIONAL_SUPABASE_URL': JSON.stringify(env.PROFESIONAL_SUPABASE_URL),
    },
    plugins: [react(), tailwindcss()],
  };
});
