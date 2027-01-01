const { Router } = require('express');
const order = require('../controllers/order.controller');
const requireLogin = require('../middleware/requireLogin');

const router = Router();

router.post('/:id/approve', requireLogin, order.approve);

module.exports = router;
