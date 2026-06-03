const enrolmentService = require('../services/enrolmentService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Student self-enrol in a course
 */
const enrolSelf = asyncHandler(async (req, res) => {
  const enrolment = await enrolmentService.enrol(
    req.user.tenantId,
    req.user.id,
    req.params.courseId,
    req.user.id,
  );
  return ApiResponse.success(res, enrolment, 'Enrolled in course successfully.', 201);
});

/**
 * Student drop own enrolment in a course
 */
const dropSelf = asyncHandler(async (req, res) => {
  const enrolment = await enrolmentService.dropEnrolment(
    req.user.tenantId,
    req.user.id,
    req.params.courseId,
  );
  return ApiResponse.success(res, enrolment, 'Dropped course successfully.');
});

/**
 * Student view their own course enrolments
 */
const listOwnEnrolments = asyncHandler(async (req, res) => {
  const enrolments = await enrolmentService.listStudentEnrolments(req.user.tenantId, req.user.id);
  return ApiResponse.success(res, enrolments, 'Student enrolments retrieved successfully.');
});

/**
 * Tenant Admin list all enrolments in their organization
 */
const listTenantEnrolments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const result = await enrolmentService.listTenantEnrolments(req.user.tenantId, page, limit);
  return ApiResponse.success(res, result, 'Organization enrolments list retrieved successfully.');
});

/**
 * Tenant Admin bulk enrol students into a course
 */
const bulkEnrol = asyncHandler(async (req, res) => {
  const {courseId, studentIds} = req.body;
  const result = await enrolmentService.bulkEnrol(
    req.user.tenantId,
    courseId,
    studentIds,
    req.user.id,
  );
  return ApiResponse.success(res, result, 'Bulk enrolment execution completed.');
});

/**
 * Tenant Admin drop a student's enrolment administratively
 */
const adminDropEnrolment = asyncHandler(async (req, res) => {
  // eslint-disable-next-line
  const enrolment = await enrolmentService.dropEnrolmentById(req.user.tenantId, req.params.enrolmentId);
  return ApiResponse.success(res, enrolment, 'Student enrolment dropped administratively.');
});

/**
 * Teacher or Admin list enrolled students in a specific course
 */
const listCourseStudents = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const result = await enrolmentService.listCourseStudents(
    req.user.tenantId,
    req.params.courseId,
    page,
    limit,
    req.user.role,
  );
  return ApiResponse.success(res, result, 'Course roster list retrieved successfully.');
});

module.exports = {
  enrolSelf,
  dropSelf,
  listOwnEnrolments,
  listTenantEnrolments,
  bulkEnrol,
  adminDropEnrolment,
  listCourseStudents,
};
