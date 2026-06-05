// eslint-disable-next-line
const {body, param} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

/**
 * Validation rules for creating a Category
 */
const validateCategory = [
  body('name')
    .notEmpty()
    .withMessage('Category name is required')
    .trim()
    .isLength({min: 2, max: 50})
    .withMessage('Category name must be between 2 and 50 characters'),
  body('description')
    .optional()
    .trim(),
  validate,
];

/**
 * Validation rules for creating/updating a Course
 */
const validateCourse = [
  body('title')
    .notEmpty()
    .withMessage('Course title is required')
    .trim()
    .isLength({min: 3, max: 150})
    .withMessage('Course title must be between 3 and 150 characters'),
  body('description')
    .notEmpty()
    .withMessage('Course description is required')
    .trim(),
  body('difficulty')
    .optional({nullable: true, checkFalsy: true})
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be one of: beginner, intermediate, advanced'),
  body('categoryId')
    .optional({nullable: true, checkFalsy: true})
    .isMongoId()
    .withMessage('Invalid Category ID format'),
  body('thumbnailUrl')
    .optional({nullable: true, checkFalsy: true})
    .isURL()
    .withMessage('Thumbnail URL must be a valid URL'),
  body('tags')
    .optional({nullable: true, checkFalsy: true})
    .isArray()
    .withMessage('Tags must be an array of strings'),
  body('isSequential')
    .optional({nullable: true, checkFalsy: true})
    .isBoolean()
    .withMessage('isSequential must be a boolean'),
  body('educators')
    .optional({nullable: true, checkFalsy: true})
    .isArray()
    .withMessage('Educators must be an array'),
  body('educators.*')
    .optional()
    .isMongoId()
    .withMessage('Each educator ID must be a valid Mongo ID'),
  validate,
];

/**
 * Validation rules for creating/updating a Module
 */
const validateModule = [
  body('title')
    .notEmpty()
    .withMessage('Module title is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Module title must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim(),
  body('order')
    .optional()
    .isInt({min: 1})
    .withMessage('Order must be a positive integer'),
  validate,
];

/**
 * Validation rules for reordering Modules or Lessons
 */
const validateReorder = [
  body('order')
    .isArray({min: 1})
    .withMessage('Order must be a non-empty array of IDs'),
  body('order.*')
    .isMongoId()
    .withMessage('Each ID in order must be a valid Mongo ID'),
  validate,
];

/**
 * Validation rules for creating/updating a Lesson
 */
const validateLesson = [
  body('title')
    .notEmpty()
    .withMessage('Lesson title is required')
    .trim()
    .isLength({min: 2, max: 150})
    .withMessage('Lesson title must be between 2 and 150 characters'),
  body('type')
    .notEmpty()
    .withMessage('Lesson type is required')
    .isIn(['video', 'text', 'resource', 'mixed'])
    .withMessage('Lesson type must be one of: video, text, resource, mixed'),
  body('order')
    .optional()
    .isInt({min: 1})
    .withMessage('Order must be a positive integer'),
  body('videoUrl')
    .optional()
    .trim(),
  body('videoDuration')
    .optional()
    .isInt({min: 0})
    .withMessage('Video duration must be a non-negative integer'),
  body('textContent')
    .optional()
    .trim(),
  body('resources')
    .optional()
    .isArray()
    .withMessage('Resources must be an array'),
  body('resources.*.label')
    .optional()
    .notEmpty()
    .withMessage('Resource label is required')
    .trim(),
  body('resources.*.url')
    .optional()
    .notEmpty()
    .withMessage('Resource URL is required')
    .trim(),
  body('resources.*.type')
    .optional()
    .isIn(['file', 'link'])
    .withMessage('Resource type must be file or link'),
  body('isFreePreview')
    .optional()
    .isBoolean()
    .withMessage('isFreePreview must be a boolean'),
  validate,
];

/**
 * Validation rules for publishing a Course
 */
const validatePublishCourse = [
  body('price')
    .optional({nullable: true, checkFalsy: true})
    .isFloat({min: 0})
    .withMessage('Price must be a non-negative number'),
  body('accessType')
    .notEmpty()
    .withMessage('Access type is required')
    .isIn(['free_all', 'paid_all', 'paid_tenants'])
    .withMessage('Access type must be one of: free_all, paid_all, paid_tenants'),
  body('allowedTenants')
    .optional({nullable: true, checkFalsy: true})
    .isArray()
    .withMessage('Allowed tenants must be an array of tenant IDs'),
  body('allowedTenants.*')
    .optional()
    .isMongoId()
    .withMessage('Each allowed tenant ID must be a valid Mongo ID'),
  body('freeAccessEmails')
    .optional({nullable: true, checkFalsy: true})
    .isArray()
    .withMessage('Free access emails must be an array of strings'),
  body('freeAccessEmails.*')
    .optional()
    .isEmail()
    .withMessage('Each free access email must be a valid email address'),
  validate,
];

module.exports = {
  validateCategory,
  validateCourse,
  validateModule,
  validateReorder,
  validateLesson,
  validatePublishCourse,
};
