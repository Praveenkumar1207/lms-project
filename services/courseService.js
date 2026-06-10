const {Course, Category, Tenant, User, Lesson, Enrolment, Module} = require('../models');
const ApiError = require('../utils/apiError');
const generateSlug = require('../utils/generateSlug');


// CATEGORY CRUD SERVICES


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


// COURSE CRUD SERVICES


const createCourse = async (tenantId, teacherId, data) => {
  const {title, description, categoryId, thumbnailUrl, tags, difficulty} = data;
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

  let educatorsList = [teacherId];
  if (educators && educators.length) {
    const uniqueEducators = [...new Set(educators)];
    const validUsersCount = await User.countDocuments({
      _id: {$in: uniqueEducators},
      tenantId,
      role: {$in: ['teacher', 'tenantadmin']},
      isDeleted: false,
    });
    if (validUsersCount !== uniqueEducators.length) {
      throw new ApiError(
        400,
        'All co-educators must be active teachers or admins in your organization.',
      );
    }
    if (!uniqueEducators.some((id) => id.toString() === teacherId.toString())) {
      uniqueEducators.push(teacherId);
    }
    educatorsList = uniqueEducators;
  }

  // Fetch names to store as snapshot fields
  const tenant = await Tenant.findById(tenantId);
  const tenantName = tenant ? tenant.name : '';

  const teacher = await User.findById(teacherId);
  const teacherName = teacher ? teacher.name : '';

  const educatorUsers = await User.find({_id: {$in: educatorsList}});
  const educatorNames = educatorUsers.map((u) => u.name);

  const course = await Course.create({
    tenantId,
    teacherId,
    educators: educatorsList,
    categoryId: categoryId || null,
    title,
    slug: finalSlug,
    description,
    thumbnailUrl: thumbnailUrl || '',
    tags: tags || [],
    difficulty: difficulty || 'beginner',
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
  if (userRole !== 'superadmin' && userRole !== 'student') {
    query.tenantId = tenantId;
  }

  // Role scoping logic
  if (userRole === 'student') {
    query.status = 'published';
  } else if (userRole === 'teacher') {
    // Teachers see published courses, courses they own, or courses where they are co-educators
    query.$or = [
      {status: 'published'},
      {teacherId: userId},
      {educators: userId},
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
      delete query.$or;
      query.teacherId = filters.teacherId;
      query.status = 'published'; // Can only see other teachers' published courses
    } else {
      query.$or = [
        {teacherId: userId},
        {educators: userId},
      ];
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

  // Compute accurate lesson counts for the returned courses in one batch query
  const courseIds = courses.map((c) => c._id);
  const lessonCounts = await Lesson.aggregate([
    {$match: {courseId: {$in: courseIds}, isDeleted: false}},
    {$group: {_id: '$courseId', count: {$sum: 1}}},
  ]);
  const countMap = {};
  lessonCounts.forEach((lc) => {
    countMap[lc._id.toString()] = lc.count;
  });

  // Compute accurate module counts for the returned courses in one batch query
  const moduleCounts = await Module.aggregate([
    {$match: {courseId: {$in: courseIds}, isDeleted: false}},
    {$group: {_id: '$courseId', count: {$sum: 1}}},
  ]);
  const moduleCountMap = {};
  moduleCounts.forEach((mc) => {
    moduleCountMap[mc._id.toString()] = mc.count;
  });

  // Compute accurate enrolment counts for the returned courses (cross-tenant)
  const enrolCounts = await Enrolment.aggregate([
    {$match: {courseId: {$in: courseIds}, status: {$ne: 'dropped'}}},
    {$group: {_id: '$courseId', count: {$sum: 1}}},
  ]);
  const enrolMap = {};
  enrolCounts.forEach((ec) => {
    enrolMap[ec._id.toString()] = ec.count;
  });

  // Merge real counts back onto course objects (toObject to allow modification)
  const enrichedCourses = courses.map((c) => {
    const courseObj = c.toObject();
    courseObj.totalLessons = countMap[c._id.toString()] ?? 0;
    courseObj.enrolledCount = enrolMap[c._id.toString()] ?? 0;
    courseObj.moduleCount = moduleCountMap[c._id.toString()] ?? 0;
    return courseObj;
  });

  return {
    courses: enrichedCourses,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const getCourse = async (tenantId, courseId, userRole) => {
  const query = {_id: courseId, isDeleted: false};
  if (userRole !== 'superadmin' && userRole !== 'student') {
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

  const courseObj = course.toObject();

  const enrolledCount = await Enrolment.countDocuments({
    courseId: course._id,
    status: {$ne: 'dropped'},
  });
  courseObj.enrolledCount = enrolledCount;

  const moduleCount = await Module.countDocuments({
    courseId: course._id,
    isDeleted: false,
  });
  courseObj.moduleCount = moduleCount;

  return courseObj;
};

const updateCourse = async (tenantId, courseId, data) => {
  const {
    title,
    description,
    categoryId,
    thumbnailUrl,
    tags,
    difficulty,
    educators,
    price,
    currency,
    saleScope,
  } = data;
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

  if (educators !== undefined) {
    if (Array.isArray(educators)) {
      const uniqueEducators = [...new Set(educators)];
      const validUsersCount = await User.countDocuments({
        _id: {$in: uniqueEducators},
        tenantId,
        role: {$in: ['teacher', 'tenantadmin']},
        isDeleted: false,
      });
      if (validUsersCount !== uniqueEducators.length) {
        throw new ApiError(
          400,
          'All co-educators must be active teachers or admins in your organization.',
        );
      }

      // Keep the main course teacher/creator in the list
      const existingCourse = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
      if (existingCourse) {
        const creatorId = existingCourse.teacherId.toString();
        if (!uniqueEducators.some((id) => id.toString() === creatorId)) {
          uniqueEducators.push(creatorId);
        }
      }

      updates.educators = uniqueEducators;
    } else {
      throw new ApiError(400, 'educators must be an array of user IDs.');
    }
  }

  if (price !== undefined) updates.price = price;
  if (currency !== undefined) updates.currency = currency;
  if (saleScope !== undefined) updates.saleScope = saleScope;
  if (data.accessType !== undefined) updates.accessType = data.accessType;
  if (data.allowedTenants !== undefined) updates.allowedTenants = data.allowedTenants;
  if (data.freeAccessEmails !== undefined) updates.freeAccessEmails = data.freeAccessEmails;

  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    updates,
    {new: true, runValidators: true},
  )
    .populate('tenantId', 'name logoUrl slug')
    .populate('teacherId', 'name avatarUrl')
    .populate('educators', 'name avatarUrl email role')
    .populate('categoryId', 'name slug');

  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const courseObj = course.toObject();
  const enrolledCount = await Enrolment.countDocuments({
    courseId: course._id,
    status: {$ne: 'dropped'},
  });
  courseObj.enrolledCount = enrolledCount;

  const moduleCount = await Module.countDocuments({
    courseId: course._id,
    isDeleted: false,
  });
  courseObj.moduleCount = moduleCount;

  return courseObj;
};

const publishCourse = async (tenantId, courseId, data = {}) => {
  const {price, accessType, allowedTenants, freeAccessEmails} = data;
  const updates = {status: 'published', publishedAt: new Date()};

  if (price !== undefined) updates.price = price;
  if (accessType !== undefined) updates.accessType = accessType;
  if (allowedTenants !== undefined) updates.allowedTenants = allowedTenants;
  if (freeAccessEmails !== undefined) updates.freeAccessEmails = freeAccessEmails;

  const course = await Course.findOneAndUpdate(
    {_id: courseId, tenantId, isDeleted: false},
    updates,
    {new: true, runValidators: true},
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

const purchaseCourse = async (tenantId, studentId, courseId, data = {}) => {
  const {Purchase, Enrolment, User} = require('../models');
  const enrolmentService = require('./enrolmentService');

  // 1. Fetch student
  const student = await User.findOne({_id: studentId, role: 'student', isActive: true});
  if (!student) {
    throw new ApiError(404, 'Student user account not found or is suspended.');
  }

  // 2. Fetch course by courseId (cross-tenant access is allowed for purchases)
  const course = await Course.findOne({_id: courseId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  if (course.status !== 'published') {
    throw new ApiError(400, 'Cannot purchase an unpublished course.');
  }

  // 3. Enforce access restrictions
  if (course.accessType === 'free_all') {
    throw new ApiError(400, 'This course is free. No purchase required.');
  }

  const isBypassed = course.freeAccessEmails && course.freeAccessEmails.includes(student.email);
  if (!isBypassed) {
    if (course.accessType === 'paid_tenants') {
      const isAllowedTenant = course.allowedTenants.some(
        (tid) => tid.toString() === student.tenantId.toString(),
      );
      if (!student.tenantId || !isAllowedTenant) {
        throw new ApiError(
          403,
          'This course is not available for purchase by your organization.',
        );
      }
    }
  }

  // 4. Check if already purchased
  let purchase = await Purchase.findOne({studentId, courseId, paymentStatus: 'completed'});
  if (purchase) {
    let enrolment = await Enrolment.findOne({studentId, courseId});
    if (!enrolment || enrolment.status === 'dropped') {
      enrolment = await enrolmentService.enrol(student.tenantId, studentId, courseId, studentId);
    }
    return {purchase, enrolment};
  }

  const isDemoPayment = !data.paymentId ||
    data.paymentId.startsWith('pay_mock_') ||
    data.paymentId.startsWith('pay_dummy_');

  // 5. Create Purchase record
  purchase = await Purchase.create({
    tenantId: student.tenantId,
    studentId,
    courseId,
    amount: course.price || 0,
    currency: 'INR',
    paymentId: data.paymentId || `pay_dummy_${Date.now()}`,
    paymentStatus: 'completed',
    isDemo: isDemoPayment,
  });

  // 6. Enrol the student in the course
  const enrolment = await enrolmentService.enrol(student.tenantId, studentId, courseId, studentId);

  return {purchase, enrolment};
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
  purchaseCourse,
};
