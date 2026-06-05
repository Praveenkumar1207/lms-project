const express = require('express');
const router = express.Router();
const announcementController = require('../../controllers/announcementController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const courseService = require('../../services/courseService');

// Course pre-loader
const loadCourse = async (req, res, next) => {
  try {
    const {courseId} = req.params;
    if (courseId) {
      req.resource = await courseService.getCourse(req.user.tenantId, courseId, req.user.role);
    }
    next();
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ORGANIZATION LEVEL ANNOUNCEMENTS
// ==========================================
router.get('/announcements', authenticate, announcementController.listAnnouncements);
// eslint-disable-next-line
router.post('/announcements', authenticate, authorize('tenantadmin'), announcementController.createAnnouncement);
// eslint-disable-next-line
router.patch('/announcements/:announcementId', authenticate, authorize('tenantadmin'), announcementController.updateAnnouncement);
// eslint-disable-next-line
router.delete('/announcements/:announcementId', authenticate, authorize('tenantadmin'), announcementController.deleteAnnouncement);

// ==========================================
// COURSE LEVEL ANNOUNCEMENTS
// ==========================================
// eslint-disable-next-line
router.get('/courses/:courseId/announcements', authenticate, announcementController.listAnnouncements);
// eslint-disable-next-line
router.post('/courses/:courseId/announcements', authenticate, authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, announcementController.createAnnouncement);
// eslint-disable-next-line
router.patch('/courses/:courseId/announcements/:announcementId', authenticate, authorize('teacher', 'tenantadmin'), announcementController.updateAnnouncement);
// eslint-disable-next-line
router.delete('/courses/:courseId/announcements/:announcementId', authenticate, authorize('teacher', 'tenantadmin'), announcementController.deleteAnnouncement);

module.exports = router;
