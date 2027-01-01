const { isValidObjectId } = require('mongoose');
const { approveOrder } = require('../services/order');

// The owner or staff approves a pending order; it is never approved by itself (FR-07)
async function approve(req, res) {
  if (!['owner', 'staff'].includes(req.user.role)) return res.status(403).json({ error: 'Only the owner or staff can approve orders' });
  if (!isValidObjectId(req.params.id)) return res.status(404).json({ error: 'This order was not found' });
  const { status, error } = await approveOrder(req.user, req.params.id, req.body?.quantities ?? {});
  res.status(status).json(error ? { error } : { id: req.params.id, status: 'confirmed' });
}

module.exports = { approve };
