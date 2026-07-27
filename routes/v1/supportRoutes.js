const express = require('express');
const router = express.Router();
const supportController = require('../../controllers/supportController');
const authenticate = require('../../middleware/authenticateMiddleware');
const {validateContactSupport} = require('../../validations/supportValidation');

router.post('/contact', authenticate, validateContactSupport, supportController.contactSupport);

module.exports = router;
