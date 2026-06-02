const {Tenant} = require('../models');
const ApiError = require('../utils/apiError');
const generateSlug = require('../utils/generateSlug');

/**
 * Onboard a new Tenant organization
 * @param {Object} data - Tenant inputs { name, primaryContact, plan, logoUrl, settings }
 * @returns {Promise<Object>} Created Tenant
 */
const createTenant = async (data) => {
  const {name, primaryContact, plan, logoUrl, settings} = data;

  if (!name) {
    throw new ApiError(400, 'Tenant organization name is required.');
  }

  // Generate unique slug
  const slug = generateSlug(name);

  // Check if slug is unique, append short unique identifier if exists
  let count = 0;
  let uniqueSlug = slug;
  while (await Tenant.findOne({slug: uniqueSlug})) {
    count++;
    uniqueSlug = `${slug}-${count}`;
  }

  const newTenant = await Tenant.create({
    name,
    slug: uniqueSlug,
    primaryContact,
    plan: plan || 'free',
    logoUrl: logoUrl || '',
    status: 'active',
    settings: settings || {allowSelfEnrolment: true, allowStudentSignup: true},
  });

  return newTenant;
};

/**
 * List all Tenant organizations with pagination
 * @param {number} page
 * @param {number} limit
 * @returns {Promise<Object>} paginated results
 */
const listTenants = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit;

  const total = await Tenant.countDocuments();
  const tenants = await Tenant.find()
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  const totalPages = Math.ceil(total / limit);

  return {
    tenants,
    page,
    limit,
    total,
    totalPages,
  };
};

/**
 * Get details of a single Tenant
 * @param {string} tenantId
 * @returns {Promise<Object>} Tenant document
 */
const getTenant = async (tenantId) => {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    throw new ApiError(404, 'Tenant organization not found.');
  }
  return tenant;
};

/**
 * Get the current status of a tenant
 * @param {string} tenantId
 * @returns {Promise<Object>} Tenant status payload
 */
const getTenantStatus = async (tenantId) => {
  const tenant = await Tenant.findById(tenantId).select('status');
  if (!tenant) {
    throw new ApiError(404, 'Tenant organization not found.');
  }

  return {
    tenantId: tenant._id,
    status: tenant.status,
  };
};

/**
 * Update Tenant details
 * @param {string} tenantId
 * @param {Object} data - update parameters
 * @returns {Promise<Object>} Updated Tenant
 */
const updateTenant = async (tenantId, data) => {
  const {name, primaryContact, plan, logoUrl, settings} = data;

  const updates = {};
  if (name !== undefined) {
    updates.name = name;
    // Generate new slug if name is updated
    updates.slug = generateSlug(name);
  }
  if (primaryContact !== undefined) updates.primaryContact = primaryContact;
  if (plan !== undefined) updates.plan = plan;
  if (logoUrl !== undefined) updates.logoUrl = logoUrl;
  if (settings !== undefined) updates.settings = settings;

  const tenant = await Tenant.findByIdAndUpdate(tenantId, updates, {
    new: true,
    runValidators: true,
  });

  if (!tenant) {
    throw new ApiError(404, 'Tenant organization not found.');
  }

  return tenant;
};

/**
 * Activate or Suspend a Tenant
 * @param {string} tenantId
 * @param {string} status - 'active' or 'suspended'
 * @returns {Promise<Object>} Updated Tenant
 */
const setTenantStatus = async (tenantId, status) => {
  if (!['active', 'suspended'].includes(status)) {
    throw new ApiError(400, 'Invalid status. Choose active or suspended.');
  }

  const tenant = await Tenant.findByIdAndUpdate(
    tenantId,
    {status},
    {new: true, runValidators: true},
  );

  if (!tenant) {
    throw new ApiError(404, 'Tenant organization not found.');
  }

  // Deactivate all users of this tenant if suspended
  if (status === 'suspended') {
    const {User} = require('../models'); // lazy import
    await User.updateMany({tenantId}, {isActive: false});
  } else if (status === 'active') {
    // Reactivate users when tenant is reactivated
    const {User} = require('../models'); // lazy import
    await User.updateMany({tenantId}, {isActive: true});
  }

  return tenant;
};

/**
 * Hard Delete a Tenant organization
 * @param {string} tenantId
 * @returns {Promise<void>}
 */
const deleteTenant = async (tenantId) => {
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    throw new ApiError(404, 'Tenant organization not found.');
  }

  // Cascade delete all associated tenant data
  const {
    User, Course, Enrolment, Module, Lesson, Quiz,
    QuizAttempt, Certificate, Announcement, MediaAsset, LessonProgress,
  } = require('../models'); // lazy import

  await Promise.all([
    User.deleteMany({tenantId}),
    Course.deleteMany({tenantId}),
    Enrolment.deleteMany({tenantId}),
    Module.deleteMany({tenantId}),
    Lesson.deleteMany({tenantId}),
    Quiz.deleteMany({tenantId}),
    QuizAttempt.deleteMany({tenantId}),
    Certificate.deleteMany({tenantId}),
    Announcement.deleteMany({tenantId}),
    MediaAsset.deleteMany({tenantId}),
    LessonProgress.deleteMany({tenantId}),
  ]);

  await Tenant.findByIdAndDelete(tenantId);
};

module.exports = {
  createTenant,
  listTenants,
  getTenant,
  getTenantStatus,
  updateTenant,
  setTenantStatus,
  deleteTenant,
};
