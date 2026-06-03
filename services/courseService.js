const {Course, Category, Tenant, User} = require('../models');
const ApiError = require('../utils/apiError');
const generateSlug = require('../utils/generateSlug');

// ==========================================
// CATEGORY CRUD SERVICES
// ==========================================

const createCategory = async (tenantId, data) => {
  const {name, description} = data;
  const slug = generateSlug(name);

  // Check unique slug within tenant
  const existing = await Category.findOne({tenantId, slug});
  if (existing) {
    throw new ApiError(400, 'A category with this name already exists in your organization.');
  }

  const category = await Category.create({
    tenantId,
    name,
    slug,
    description,
  });

  return category;
};

const listCategories = async (tenantId) => {
  return Category.find({tenantId}).sort({name: 1});
};

const updateCategory = async (tenantId, categoryId, data) => {
  const {name, description} = data;
  const updates = {};

  if (name !== undefined) {
    updates.name = name;
    updates.slug = generateSlug(name);

    // Check uniqueness
    const existing = await Category.findOne({
      tenantId,
      slug: updates.slug,
      _id: {$ne: categoryId},
    });
    if (existing) {
      throw new ApiError(400, 'Another category with this name already exists.');
    }
  }

  if (description !== undefined) updates.description = description;

  const category = await Category.findOneAndUpdate(
    {_id: categoryId, tenantId},
    updates,
    {new: true, runValidators: true},
  );

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  return category;
};

const deleteCategory = async (tenantId, categoryId) => {
  const category = await Category.findOneAndDelete({_id: categoryId, tenantId});
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  // Set categoryId to null for all courses that referenced this category
  await Course.updateMany({tenantId, categoryId}, {categoryId: null});

  return category;
};

// ==========================================
// COURSE CRUD SERVICES
// ==========================================

const createCourse = async (tenantId, teacherId, data) => {
  const {title, description, categoryId, thumbnailUrl, tags, difficulty, isSequential} = data;
  const {educators, price, currency, saleScope} = data;
  const slug = generateSlug(title);

  // Verify category if provided
  if (categoryId) {
    const category = await Category.findOne({_id: categoryId, tenantId});
    if (!category) {
      throw new ApiError(400, 'Category not found in your organization.');
    }
  }

  // Ensure unique slug in tenant scope
  let finalSlug = slug;
  let count = 0;
  while (await Course.findOne({tenantId, slug: finalSlug})) {
    count++;
    finalSlug = `${slug}-${count}`;
  }

  // Fetch names to store as snapshot fields
  const tenant = await Tenant.findById(tenantId);
  const tenantName = tenant ? tenant.name : '';

  const teacher = await User.findById(teacherId);
  const teacherName = teacher ? teacher.name : '';

  const targetEducators = educators && educators.length ? educators : [teacherId];
  const educatorUsers = await User.find({_id: {$in: targetEducators}});
  const educatorNames = educatorUsers.map((u) => u.name);

  const course = await Course.create({
    tenantId,
    teacherId,
    educators: targetEducators,
    categoryId: categoryId || null,
    title,
    slug: finalSlug,
    description,
    thumbnailUrl: thumbnailUrl || '',
    tags: tags || [],
    difficulty: difficulty || 'beginner',
    isSequential: isSequential || false,
    tenantName,
    teacherName,
    educatorNames,
  });

  // Set optional pricing and sale scope if provided
  if (price !== undefined || currency !== undefined || saleScope !== undefined) {
    course.price = price || 0;
    course.currency = currency || 'USD';
    course.saleScope = saleScope || 'tenant';
    await course.save();
  }

  return course;
};

const listCourses = async (tenantId, filters, page = 1, limit = 20, userRole, userId) => {
  const query = {isDeleted: false};
  if (userRole !== 'superadmin') {
    query.tenantId = tenantId;
  }

  // Role scoping logic
  if (userRole === 'student') {
    query.status = 'published';
  } else if (userRole === 'teacher') {
    // Teachers see published courses or their own courses
    query.$or = [
      {status: 'published'},
      {teacherId: userId},
    ];
  }

  // Filter application
  if (filters.difficulty) {
    query.difficulty = filters.difficulty;
  }
  if (filters.categoryId) {
    query.categoryId = filters.categoryId;
  }
  if (filters.teacherId) {
    // Override teacherId filter for teachers to avoid leaking drafts
    if (userRole === 'teacher' && filters.teacherId !== userId.toString()) {
      query.teacherId = filters.teacherId;
      query.status = 'published'; // Can only see other teachers' published courses
    } else {
      query.teacherId = filters.teacherId;
    }
  }
  if (filters.status && userRole !== 'student') {
    query.status = filters.status;
  }

  // Text search filter
  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    if (query.$or) {
      // eslint-disable-next-line
      // If $or is already populated (for teachers), we must handle it cleanly by nesting it inside $and
      const roleOrCondition = query.$or;
      delete query.$or;
      query.$and = [
        {$or: roleOrCondition},
        {
          $or: [
            {title: {$regex: searchRegex}},
            {description: {$regex: searchRegex}},
          ],
        },
      ];
    } else {
      query.$or = [
        {title: {$regex: searchRegex}},
        {description: {$regex: searchRegex}},
      ];
    }
  }

  const skip = (page - 1) * limit;
  const total = await Course.countDocuments(query);
  const courses = await Course.find(query)
    .populate('tenantId', 'name logoUrl slug')
    .populate('teacherId', 'name avatarUrl')
    .populate('educators', 'name avatarUrl')
    .populate('categoryId', 'name slug')
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    courses,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const getCourse = async (tenantId, courseId, userRole) => {
  const query = {_id: courseId, isDeleted: false};
  if (userRole !== 'superadmin') {
    query.tenantId = tenantId;
  }
  const course = await Course.findOne(query)
    .populate('tenantId', 'name logoUrl slug')
    .populate('teacherId', 'name avatarUrl email')
    .populate('educators', 'name avatarUrl email')
    .populate('categoryId', 'name slug');

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  return course;
};

const updateCourse = async (tenantId, courseId, data) => {
  const {title, description, categoryId, thumbnailUrl, tags, difficulty, isSequential} = data;
  const updates = {};

  if (title !== undefined) {
    updates.title = title;
    const baseSlug = generateSlug(title);

    // Ensure unique slug in tenant scope
    let finalSlug = baseSlug;
    let count = 0;
    while (await Course.findOne({tenantId, slug: finalSlug, _id: {$ne: courseId}})) {
      count++;
      finalSlug = `${baseSlug}-${count}`;
    }
    updates.slug = finalSlug;
  }

  if (description !== undefined) updates.description = description;
  if (thumbnailUrl !== undefined) updates.thumbnailUrl = thumbnailUrl;
  if (tags !== undefined) updates.tags = tags;
  if (difficulty !== undefined) updates.difficulty = difficulty;
  if (isSequential !== undefined) updates.isSequential = isSequential;

  if (data.teacherId !== undefined) {
    updates.teacherId = data.teacherId;
    const teacher = await User.findById(data.teacherId);
    updates.teacherName = teacher ? teacher.name : '';
  }

  if (data.educators !== undefined) {
    updates.educators = data.educators;
    const educatorUsers = await User.find({_id: {$in: data.educators}});
    updates.educatorNames = educatorUsers.map((u) => u.name);
  }

  // Ensure tenantName snapshot is populated
  const tenant = await Tenant.findById(tenantId);
  if (tenant) {
    updates.tenantName = tenant.name;
  }

  if (categoryId !== undefined) {
    if (categoryId) {
      const category = await Category.findOne({_id: categoryId, tenantId});
      if (!category) {
        throw new ApiError(400, 'Category not found in your organization.');
      }
      updates.categoryId = categoryId;
    } else {
      updates.categoryId = null;
    }
  }

  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    updates,
    {new: true, runValidators: true},
  )
    .populate('tenantId', 'name logoUrl slug')
    .populate('teacherId', 'name avatarUrl')
    .populate('categoryId', 'name slug');

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  return course;
};

const publishCourse = async (tenantId, courseId) => {
  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    {status: 'published', publishedAt: new Date()},
    {new: true},
  );

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  return course;
};

const archiveCourse = async (tenantId, courseId) => {
  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    {status: 'archived', archivedAt: new Date()},
    {new: true},
  );

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  return course;
};

const deleteCourse = async (tenantId, courseId) => {
  // Soft delete
  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    {isDeleted: true},
    {new: true},
  );

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  return course;
};

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
  createCourse,
  listCourses,
  getCourse,
  updateCourse,
  publishCourse,
  archiveCourse,
  deleteCourse,
};
