// Configuración de Vite. base './' para que el mismo build funcione en GitHub Pages (/portal_bienes_raices/) y en cualquier carpeta.
// La versión, el commit y la fecha del build se muestran en el pie de la web.
import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const git = (cmd) => { try { return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify((process.env.GITHUB_SHA || git('git rev-parse HEAD')).slice(0, 7)),
    __APP_FECHA__: JSON.stringify(new Date().toISOString()),
  },
});
