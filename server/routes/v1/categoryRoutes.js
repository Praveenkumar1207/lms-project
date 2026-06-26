const express = require('express');
const router = express.Router();
const categoryController = require('../../controllers/categoryController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const {validateCategory} = require('../../validations/courseValidation');

// All category routes require active session
router.use(authenticate);

// List categories is open to all org users (students, teachers, admins)
router.get('/', categoryController.listCategories);

// Category modifications are restricted to Tenant Admins
router.post('/', authorize('tenantadmin'), validateCategory, categoryController.createCategory);
// eslint-disable-next-line
router.patch('/:categoryId', authorize('tenantadmin'), validateCategory, categoryController.updateCategory);
router.delete('/:categoryId', authorize('tenantadmin'), categoryController.deleteCategory);

module.exports = router;
