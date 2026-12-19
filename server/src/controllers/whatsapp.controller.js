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
        replyOnMessenger(event.sender.id, 'Namaste! Tapai ko order paayeu. Hami chhito reply garchhau 🙏')
          .catch((err) => console.log(`Reply failed: ${err.message}`));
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

// Sends a Messenger message from the shop's Page to a customer
async function replyOnMessenger(customerId, text) {
  const token = process.env.MESSENGER_PAGE_TOKEN;
  if (!token) return console.log('No reply sent: add MESSENGER_PAGE_TOKEN to .env');

  const res = await fetch('https://graph.facebook.com/v21.0/me/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ recipient: { id: customerId }, messaging_type: 'RESPONSE', message: { text } }),
  });
  const data = await res.json();
  console.log(res.ok ? `Replied to ${customerId}` : `Reply failed: ${data.error?.message}`);
}

module.exports = { verify, receive };
