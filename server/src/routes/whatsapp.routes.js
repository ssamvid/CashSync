const { Router } = require('express');
const whatsapp = require('../controllers/whatsapp.controller');

const router = Router();

router.get('/', whatsapp.verify);
router.post('/', whatsapp.receive);

module.exports = router;
