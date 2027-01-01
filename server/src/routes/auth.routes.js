const { Router } = require('express');
const auth = require('../controllers/auth.controller');
const requireLogin = require('../middleware/requireLogin');

const router = Router();

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/logout', auth.logout);
router.get('/me', requireLogin, auth.me);

module.exports = router;
