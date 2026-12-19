// Handles requests that Meta sends to the WhatsApp webhook.

// Meta calls this once when the webhook is saved in the dashboard
function verify(req, res) {
  const ok = req.query['hub.mode'] === 'subscribe'
    && req.query['hub.verify_token'] === process.env.WHATSAPP_VERIFY_TOKEN;
  console.log(ok ? 'Webhook verified' : 'Webhook verification failed');
  if (!ok) return res.sendStatus(403);
  res.send(req.query['hub.challenge']);
}

// Meta calls this for every new message and delivery update
function receive(req, res) {
  res.sendStatus(200); // reply straight away so Meta does not send it again

  for (const entry of req.body?.entry ?? []) {
    // Messenger messages sent to the shop's Facebook Page
    for (const event of entry.messaging ?? []) {
      if (event.message && !event.message.is_echo) {
        console.log(`Messenger message from ${event.sender.id}: ${event.message.text ?? '[attachment]'}`);
      }
    }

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
}

module.exports = { verify, receive };
