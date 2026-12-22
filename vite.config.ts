import path from 'node:path';
import { readFileSync } from 'node:fs';
import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// The first paint and installed PWA need concrete colors before CSS loads.
function startupColors(): Plugin {
  const fileName = 'manifest.webmanifest';
  const template = path.resolve(import.meta.dirname, 'src/pwa', fileName);
  const board = path.resolve(import.meta.dirname, 'src/styles/tokens.css');
  function render(source: string) {
    const css = readFileSync(board, 'utf8');
    return source.replace(/__CANVAS_(LIGHT|DARK)__/g, (_, mode: string) => {
      const name = '--canvas-' + mode.toLowerCase();
      const color = css.match(new RegExp(name + ':\\s*(#[0-9a-f]{6});', 'i'))?.[1];
      if (!color) throw new Error('Missing six-digit startup color for ' + name);
      return color;
    });
  }
  const manifest = () => render(readFileSync(template, 'utf8'));
  return {
    name: 'mechanix-startup-colors',
    transformIndexHtml: { order: 'pre', handler: render },
    generateBundle() {
      this.addWatchFile(template);
      this.addWatchFile(board);
      this.emitFile({ type: 'asset', fileName, source: manifest() });
    },
    configureServer(server) {
      server.middlewares.use('/' + fileName, (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : manifest());
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [startupColors(), react(), tailwindcss(), ...(command === 'build' ? [cloudflare()] : [])],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'vendor-react';
          }
          if (
            id.includes('/radix-ui/') ||
            id.includes('/@radix-ui/') ||
            id.includes('/sonner/') ||
            id.includes('/class-variance-authority/') ||
            id.includes('/clsx/') ||
            id.includes('/tailwind-merge/')
          ) {
            return 'vendor-ui';
          }
          if (id.includes('/lucide-react/')) {
            return 'vendor-icons';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: false,
  },
}));
