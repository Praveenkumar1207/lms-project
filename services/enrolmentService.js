const {Enrolment} = require('../models');
const {Course} = require('../models');
const {User} = require('../models');
const ApiError = require('../utils/apiError');

const enrol = async (tenantId, studentId, courseId, enrolledBy) => {
  // 1. Fetch course by id (we will enforce tenant scoping based on course.saleScope)
  const course = await Course.findById(courseId);
  if (!course || course.isDeleted) {
    throw new ApiError(404, 'Course not found.');
  }

  if (course.status !== 'published') {
    throw new ApiError(400, 'Cannot enrol in an unpublished course.');
  }


  // 2. Verify student exists and has student role (student may belong to another tenant)
  const student = await User.findOne({_id: studentId, role: 'student', isActive: true});
  if (!student) {
    throw new ApiError(404, 'Student user account not found or is suspended.');
  }

  // eslint-disable-next-line
  // 3. Enforce sale scope: if course.saleScope is 'tenant', only students from same tenant can enroll (bypass if student is enrolling themselves)
  if (course.saleScope === 'tenant' && enrolledBy.toString() !== studentId.toString()) {
    if (!student.tenantId || student.tenantId.toString() !== course.tenantId.toString()) {
      throw new ApiError(403, 'This course is restricted to users of the owning organization.');
    }
  }

  // Enforce payment check for self-enrollment
  const isSelfEnrol = enrolledBy.toString() === studentId.toString();
  const isFree = !course.accessType ||
                 course.accessType === 'free_all' ||
                 (course.freeAccessEmails && course.freeAccessEmails.includes(student.email));

  if (isSelfEnrol && !isFree) {
    if (course.accessType === 'paid_tenants') {
      const isAllowedTenant = course.allowedTenants.some(
        (tid) => tid.toString() === student.tenantId.toString(),
      );
      if (!student.tenantId || !isAllowedTenant) {
        throw new ApiError(403, 'This course is restricted to selected organizations.');
      }
    }

    const Purchase = require('../models/purchase');
    const purchase = await Purchase.findOne({
      studentId,
      courseId,
      paymentStatus: 'completed',
    });
    if (!purchase) {
      throw new ApiError(402, 'Payment required to enroll in this course.');
    }
  }

  // Determine enrolment tenant (student's tenant)
  const enrolmentTenantId = student.tenantId ? student.tenantId.toString() : null;

  // 4. Check for existing enrolment (active/completed/dropped) scoped to student's tenant
  let enrolment = await Enrolment.findOne({studentId, courseId, tenantId: enrolmentTenantId});
  if (enrolment) {
    if (enrolment.status === 'active' || enrolment.status === 'completed') {
      throw new ApiError(409, 'Student is already enrolled in this course.');
    }
    // Re-activate dropped enrolment
    enrolment.status = 'active';
    enrolment.droppedAt = null;
    enrolment.enrolledBy = enrolledBy;
    enrolment.enrolledAt = new Date();
    await enrolment.save();

    const emailService = require('./emailService');
    emailService.sendCourseEnrollmentEmail(student, course).catch((err) => {
      console.error(`[ERROR] Failed to send enrollment email to ${student.email}: ${err.message}`);
    });

    return enrolment;
  }

  // 4. Create new enrolment
  enrolment = await Enrolment.create({
    tenantId: enrolmentTenantId,
    courseId,
    studentId,
    enrolledBy,
    status: 'active',
  });

  const emailService = require('./emailService');
  emailService.sendCourseEnrollmentEmail(student, course).catch((err) => {
    console.error(`[ERROR] Failed to send enrollment email to ${student.email}: ${err.message}`);
  });

  return enrolment;
};

const dropEnrolment = async (tenantId, studentId, courseId) => {
  const enrolment = await Enrolment.findOne({studentId, courseId, tenantId});
  if (!enrolment || enrolment.status === 'dropped') {
    throw new ApiError(404, 'No active enrolment found to drop.');
  }

  enrolment.status = 'dropped';
  enrolment.droppedAt = new Date();
  await enrolment.save();

  return enrolment;
};

const listStudentEnrolments = async (tenantId, studentId) => {
  return Enrolment.find({tenantId, studentId, status: {$ne: 'dropped'}})
    .populate({
      path: 'courseId',
      select: 'title description thumbnailUrl difficulty totalLessons tenantName educatorNames',
      populate: [
        {path: 'teacherId', select: 'name avatarUrl'},
        {path: 'tenantId', select: 'name'},
      ],
    })
    .sort({enrolledAt: -1});
};

const listCourseStudents = async (tenantId, courseId, page = 1, limit = 20, userRole) => {
  const skip = (page - 1) * limit;

  // IMPORTANT: Enrolments store the student's OWN tenantId, not the course's tenantId.
  // For cross-tenant / platform-scoped courses, the student's tenant ≠ the teacher's tenant.
  // We scope only by courseId (the course itself is validated by route middleware).
  // Superadmin sees all; teacher/admin queries are implicitly scoped via course ownership check.
  const query = {courseId, status: {$ne: 'dropped'}};

  const total = await Enrolment.countDocuments(query);
  const enrolments = await Enrolment.find(query)
    .populate('studentId', 'name email avatarUrl')
    .sort({enrolledAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    enrolments,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const bulkEnrol = async (tenantId, courseId, studentIds, enrolledBy) => {
  // 1. Verify course
  const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const results = {
    enrolled: [],
    skipped: [],
    failed: [],
  };

  // Process all students in parallel
  const tasks = studentIds.map(async (studentId) => {
    const student = await User.findOne({_id: studentId, tenantId, role: 'student', isActive: true});
    if (!student) {
      return {status: 'failed', studentId, reason: 'Invalid or inactive student account'};
    }

    let enrolment = await Enrolment.findOne({studentId, courseId, tenantId});
    if (enrolment) {
      if (enrolment.status === 'active' || enrolment.status === 'completed') {
        return {status: 'skipped', studentId, reason: 'Already enrolled'};
      }
      enrolment.status = 'active';
      enrolment.droppedAt = null;
      enrolment.enrolledBy = enrolledBy;
      await enrolment.save();

      const emailService = require('./emailService');
      emailService.sendCourseEnrollmentEmail(student, course).catch((err) => {
        console.error(
          `[ERROR] Failed to send enrollment email to ${student.email}: ${err.message}`,
        );
      });

      return {status: 'enrolled', enrolment};
    }

    enrolment = await Enrolment.create({
      tenantId,
      courseId,
      studentId,
      enrolledBy,
      status: 'active',
    });

    const emailService = require('./emailService');
    emailService.sendCourseEnrollmentEmail(student, course).catch((err) => {
      console.error(
        `[ERROR] Failed to send enrollment email to ${student.email}: ${err.message}`,
      );
    });

    return {status: 'enrolled', enrolment};
  });

  const settled = await Promise.allSettled(tasks);

  settled.forEach((result, i) => {
    const studentId = studentIds[i];
    if (result.status === 'rejected') {
      results.failed.push({studentId, reason: result.reason?.message || 'Unknown error'});
    } else {
      const value = result.value;
      if (value.status === 'enrolled') {
        results.enrolled.push(value.enrolment);
      } else if (value.status === 'skipped') {
        results.skipped.push({studentId: value.studentId,
          reason: value.reason});
      } else results.failed.push({studentId: value.studentId, reason: value.reason});
    }
  });

  return results;
};


const listTenantEnrolments = async (tenantId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const total = await Enrolment.countDocuments({tenantId});
  const enrolments = await Enrolment.find({tenantId})
    .populate('studentId', 'name email avatarUrl')
    .populate('courseId', 'title description thumbnailUrl')
    .sort({enrolledAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    enrolments,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const dropEnrolmentById = async (tenantId, enrolmentId) => {
  const enrolment = await Enrolment.findOne({_id: enrolmentId, tenantId});
  if (!enrolment || enrolment.status === 'dropped') {
    throw new ApiError(404, 'Enrolment not found or already dropped.');
  }

  enrolment.status = 'dropped';
  enrolment.droppedAt = new Date();
  await enrolment.save();

  return enrolment;
};

module.exports = {
  enrol,
  dropEnrolment,
  listStudentEnrolments,
  listCourseStudents,
  bulkEnrol,
  listTenantEnrolments,
  dropEnrolmentById,
};
