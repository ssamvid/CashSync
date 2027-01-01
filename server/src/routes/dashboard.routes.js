const { Router } = require('express');
const dashboard = require('../controllers/dashboard.controller');
const requireLogin = require('../middleware/requireLogin');

const router = Router();

router.get('/', requireLogin, dashboard.show);

module.exports = router;
