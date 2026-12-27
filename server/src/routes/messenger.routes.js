const { Router } = require('express');
const messenger = require('../controllers/messenger.controller');

const router = Router();

router.get('/', messenger.verify);
router.post('/', messenger.receive);

module.exports = router;
