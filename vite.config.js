import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function loadLocalEnv() {
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function vercelApiDevPlugin() {
  return {
    name: 'vercel-api-dev',
    configureServer(server) {
      loadLocalEnv();
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        const routeName = req.url.split('?')[0].replace(/^\/api\//, '').replace(/\/+$/, '');
        const handlerPath = path.resolve(process.cwd(), 'api', `${routeName}.js`);
        if (!fs.existsSync(handlerPath)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `API route /api/${routeName} not found` }));
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) chunks.push(chunk);
          const rawBody = Buffer.concat(chunks).toString('utf8');
          if (rawBody && req.headers['content-type']?.includes('application/json')) {
            try {
              req.body = JSON.parse(rawBody);
            } catch {
              req.body = rawBody;
            }
          } else {
            req.body = rawBody;
          }

          const wrappedRes = {
            statusCode: 200,
            status(code) {
              this.statusCode = code;
              res.statusCode = code;
              return this;
            },
            setHeader(name, value) {
              res.setHeader(name, value);
              return this;
            },
            json(payload) {
              if (!res.headersSent) {
                res.statusCode = this.statusCode;
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(JSON.stringify(payload));
              return this;
            },
            send(payload) {
              if (!res.headersSent) res.statusCode = this.statusCode;
              res.end(typeof payload === 'string' ? payload : JSON.stringify(payload));
              return this;
            },
          };

          const mod = await import(`${pathToFileURL(handlerPath).href}?t=${Date.now()}`);
          await mod.default(req, wrappedRes);
        } catch (err) {
          console.error('Local API error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err?.message || 'Internal server error' }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), vercelApiDevPlugin()],
});
