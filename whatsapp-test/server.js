// Small test to check that WhatsApp messages reach our server.
// Run: node --env-file=.env server.js
const http = require('node:http');

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname !== '/webhook') {
    res.writeHead(404).end();
    return;
  }

  // Meta calls this once when the webhook is saved in the dashboard
  if (req.method === 'GET') {
    const ok = url.searchParams.get('hub.mode') === 'subscribe'
      && url.searchParams.get('hub.verify_token') === VERIFY_TOKEN;
    res.writeHead(ok ? 200 : 403).end(ok ? url.searchParams.get('hub.challenge') : '');
    console.log(ok ? 'Webhook verified' : 'Webhook verification failed');
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      res.writeHead(200).end();
      try {
        const data = JSON.parse(body);
        for (const entry of data.entry ?? []) {
          for (const change of entry.changes ?? []) {
            for (const msg of change.value?.messages ?? []) {
              console.log(`Message from ${msg.from}: ${msg.text?.body ?? `[${msg.type}]`}`);
            }
            // Delivery updates for messages we send (sent, delivered, read, failed)
            for (const st of change.value?.statuses ?? []) {
              const why = st.errors?.map((e) => `${e.code} ${e.title}`).join(', ');
              console.log(`Status for ${st.recipient_id}: ${st.status}${why ? ` (${why})` : ''}`);
            }
          }
        }
      } catch {
        console.log('Could not read request body');
      }
    });
    return;
  }

  res.writeHead(405).end();
});

server.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}/webhook`));
