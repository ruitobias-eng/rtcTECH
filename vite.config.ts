
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

function buildAllowedHosts(env: Record<string, string>): string[] {
  const hosts = new Set<string>([
    'localhost',
    '127.0.0.1',
    '.run.app',
    'ruitobias-eng.github.io',
  ]);

  const rawHosts = env.ALLOWED_HOSTS || '';
  for (const item of rawHosts.split(',')) {
    const trimmed = item.trim();
    if (trimmed && trimmed !== '*') {
      hosts.add(trimmed);
    }
  }

  const rawOrigins = env.ALLOWED_ORIGINS || '';
  for (const origin of rawOrigins.split(',')) {
    const trimmed = origin.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname) {
        hosts.add(parsed.hostname);
      }
    } catch {
      // Malformed origins are surfaced by serverConfig validation
    }
  }

  return Array.from(hosts);
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: './',

    plugins: [
      react(),
      tailwindcss()
    ],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: buildAllowedHosts(env),

      // HMR configuration
      hmr: process.env.DISABLE_HMR !== 'true',

      // File watching configuration
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
