import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localWaitlistApi() {
  const attach = (middlewares) => {
    middlewares.use('/api/waitlist', async (req, res, next) => {
      if (req.method !== 'POST') return next();
      try {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const rawBody = Buffer.concat(chunks).toString('utf8');

        const { POST } = await import('./api/waitlist.js');
        const webReq = new Request('http://localhost/api/waitlist', {
          method: 'POST',
          headers: { 'content-type': req.headers['content-type'] || 'application/json' },
          body: rawBody,
        });

        const webRes = await POST(webReq);
        res.statusCode = webRes.status;
        webRes.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await webRes.text());
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
  };

  return {
    name: 'onset-local-waitlist-api',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of ['RESEND_API_KEY', 'WAITLIST_FROM_EMAIL', 'RESEND_AUDIENCE_ID']) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key];
    }
  }

  return {
    plugins: [react(), tailwindcss(), localWaitlistApi()],
  };
});
