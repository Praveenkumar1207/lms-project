const {User} = require('../models');
const {Tenant} = require('../models');
const ApiError = require('../utils/apiError');

// Helper to ensure user email is globally unique
const checkEmailUnique = async (email) => {
  const user = await User.findOne({email, isDeleted: false});
  if (user) {
    // eslint-disable-next-line
    throw new ApiError(499, 'Email address is already in use.', [{field: 'email', message: 'Email address is already in use.'}]);
  }
};

// Create a Tenant Admin user (Super Admin operation)
const createTenantAdmin = async (tenantId, data) => {
  const {name, email, password} = data;

  if (!tenantId) {
    throw new ApiError(400, 'tenantId is required for Tenant Admin creation.');
  }

  // Verify Tenant exists
  const tenant = await Tenant.findById(tenantId);
  if (!tenant) {
    throw new ApiError(404, 'Associated tenant organization not found.');
  }

  // Ensure unique email
  await checkEmailUnique(email);

  const newAdmin = await User.create({
    name,
    email,
    passwordHash: password, // user model pre-save hook handles hashing
    role: 'tenantadmin',
    tenantId,
    isActive: true,
  });

  return newAdmin;
};

// List all users across the entire platform (Super Admin only, paginated)
const listPlatformUsers = async (role, isActive, page = 1, limit = 20) => {
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive;

  const skip = (page - 1) * limit;
  filter.isDeleted = false;
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .populate('tenantId', 'name slug')
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    users,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

// Reset a user's password globally (Super Admin or Tenant Admin with scope checking)
const resetUserPassword = async (userId, newPassword, tenantId = null) => {
  const query = {_id: userId};
  if (tenantId) {
    query.tenantId = tenantId; // restrict scope
  }

  query.isDeleted = false;
  const user = await User.findOne(query);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  // Assign raw password; Schema pre-save hook hashes it automatically
  user.passwordHash = newPassword;
  await user.save();
};

// Toggle a user's active status globally
const toggleUserStatus = async (userId, tenantId = null) => {
  const query = {_id: userId};
  if (tenantId) {
    query.tenantId = tenantId;
  }

  query.isDeleted = false;
  const user = await User.findOne(query);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.isActive = !user.isActive;
  await user.save({validateBeforeSave: false});
  return user;
};

// Get a user's active status globally
const getUserStatus = async (userId, tenantId = null) => {
  const query = {_id: userId, isDeleted: false};
  if (tenantId) {
    query.tenantId = tenantId;
  }

  const user = await User.findOne(query).select('isActive role tenantId name email');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return {
    userId: user._id,
    status: user.isActive ? 'active' : 'inactive',
    isActive: user.isActive,
    role: user.role,
    tenantId: user.tenantId,
    name: user.name,
    email: user.email,
  };
};

// ==========================================
// TENANT ADMIN SPECIFIC SERVICES (B-20 / PHASE 2)
// ==========================================

// Create a Teacher account under a Tenant (Tenant Admin operation)
const createTeacher = async (tenantId, data) => {
  const {name, email, password} = data;
  await checkEmailUnique(email);

  const newTeacher = await User.create({
    name,
    email,
    passwordHash: password,
    role: 'teacher',
    tenantId,
    isActive: true,
  });

  return newTeacher;
};

// Create a Student account under a Tenant (Tenant Admin operation)
const createStudent = async (tenantId, data) => {
  const {name, email, password} = data;
  await checkEmailUnique(email);

  const newStudent = await User.create({
    name,
    email,
    passwordHash: password,
    role: 'student',
    tenantId,
    isActive: true,
  });

  return newStudent;
};

// List users belonging to a specific Tenant organization (paginated, role filterable)
const listTenantUsers = async (tenantId, role, page = 1, limit = 20) => {
  const filter = {tenantId};
  if (role) {
    filter.role = role;
  }

  const skip = (page - 1) * limit;
  filter.isDeleted = false;
  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    users,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

// Fetch a single user inside a specific Tenant organization
const getTenantUser = async (tenantId, userId) => {
  const user = await User.findOne({_id: userId, tenantId, isDeleted: false});
  if (!user) {
    throw new ApiError(404, 'User not found in your organization.');
  }
  return user;
};

// Update any user's profile details and association (Super Admin only)
const updateUser = async (userId, data) => {
  const {name, email, role, tenantId} = data;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (role !== undefined) updates.role = role;

  if (email !== undefined) {
    const existing = await User.findOne({email, _id: {$ne: userId}, isDeleted: false});
    if (existing) {
      throw new ApiError(400, 'Email address is already in use.');
    }
    updates.email = email;
  }

  if (tenantId !== undefined) {
    if (tenantId === null || tenantId === '') {
      updates.tenantId = null;
    } else {
      const tenant = await Tenant.findById(tenantId);
      if (!tenant) {
        throw new ApiError(404, 'Organisation not found.');
      }
      updates.tenantId = tenantId;
    }
  }

  const user = await User.findByIdAndUpdate(
    userId,
    updates,
    {new: true, runValidators: true},
  ).populate('tenantId', 'name slug');

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return user;
};

// List all users capable of being educators (teachers and tenantadmins) in a tenant
const listTenantEducators = async (tenantId) => {
  return User.find({
    tenantId,
    role: {$in: ['teacher', 'tenantadmin']},
    isDeleted: false,
    isActive: true,
  }).select('name email role avatarUrl');
};

module.exports = {
  createTenantAdmin,
  listPlatformUsers,
  resetUserPassword,
  toggleUserStatus,
  createTeacher,
  createStudent,
  listTenantUsers,
  getTenantUser,
  getUserStatus,
  updateUser,
  listTenantEducators,
};
