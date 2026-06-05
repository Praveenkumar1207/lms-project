const express = require('express');
const router = express.Router();
const certificateController = require('../../controllers/certificateController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');

// ==========================================
// PUBLIC ENDPOINTS (No Auth Required)
// ==========================================
router.get('/verify/:verificationCode', certificateController.verifyCertificate);

// ==========================================
// STUDENT PROTECTED ENDPOINTS
// ==========================================
// eslint-disable-next-line
router.get('/certificates', authenticate, authorize('student'), certificateController.listOwnCertificates);
// eslint-disable-next-line
router.get('/certificates/:certificateId', authenticate, authorize('student'), certificateController.getCertificate);
// eslint-disable-next-line
router.get('/certificates/:certificateId/download', authenticate, authorize('student'), certificateController.downloadCertificate);

module.exports = router;
