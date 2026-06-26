const express = require('express');
const router = express.Router();
const mediaController = require('../../controllers/mediaController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const upload = require('../../middleware/uploadMiddleware');

// All media routes require active session with teacher or tenantadmin access
router.use(authenticate);
router.use(authorize('teacher', 'tenantadmin'));

router.post('/sign', mediaController.signUpload);
router.get('/videos', mediaController.listVideos);
router.post('/video', upload.single('video'), mediaController.uploadVideo);

module.exports = router;
