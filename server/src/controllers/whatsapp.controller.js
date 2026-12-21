// Handles requests that Meta sends to the WhatsApp webhook.
const Business = require('../models/business.model');
const Customer = require('../models/customer.model');
const Message = require('../models/message.model');
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const { extractOrder } = require('../services/orderAssistant');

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
        handleMessengerMessage(event)
          .catch((err) => console.log(`Messenger message not handled: ${err.message}`));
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

// Saves an incoming Messenger message for the right business, then replies (FR-13)
async function handleMessengerMessage(event) {
  const pageId = event.recipient.id;
  const business = await Business.findOne({ 'channels.messengerPageId': pageId });
  if (!business) return console.log(`No business linked to Page ${pageId}, message not saved`);

  // Find the customer by their Messenger ID, or add them the first time they write
  const customer = await Customer.findOneAndUpdate(
    { business: business._id, channel: 'messenger', channelUserId: event.sender.id },
    { $setOnInsert: { business: business._id } },
    { upsert: true, returnDocument: 'after' },
  );

  let message;
  try {
    message = await Message.create({
      business: business._id,
      channel: 'messenger',
      externalId: event.message.mid,
      sender: event.sender.id,
      customer: customer._id,
      text: event.message.text ?? '',
      receivedAt: event.timestamp ? new Date(event.timestamp) : undefined,
    });
  } catch (err) {
    // Meta can send the same message again; it is saved and answered only once
    if (err.code === 11000) return console.log(`Message ${event.message.mid} already saved, skipped`);
    throw err;
  }
  console.log(`Message saved for ${business.name}`);

  // Read the order from the message and create a pending order for the business to confirm (FR-11, FR-13)
  let reply = 'Namaste! Tapai ko message paayeu. Hami chhito reply garchhau 🙏';
  try {
    const products = await Product.find({ business: business._id });
    const { items, issues } = extractOrder(message.text, products);
    if (items.length > 0) {
      const order = await Order.create({
        business: business._id, customer: customer._id, items, issues, source: 'message', message: message._id,
      });
      message.order = order._id;
      const list = items.map((i) => `${i.quantity ?? '?'} ${i.unit ?? ''} ${i.name}`.replace(/\s+/g, ' ')).join(', ');
      reply = `Namaste! Tapai ko order paayeu: ${list}. Pasal le confirm garepachi khabar garchhau 🙏`;
      console.log(`Pending order created: ${list}${issues.length ? ` (to check: ${issues.join('; ')})` : ''}`);
    } else {
      console.log('No order found in this message');
    }
    message.status = 'processed';
  } catch (err) {
    message.status = 'failed';
    message.error = err.message;
    console.log(`Order not created: ${err.message}`);
  }
  await message.save();

  await replyOnMessenger(event.sender.id, reply);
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
