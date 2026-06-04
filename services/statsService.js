const {User} = require('../models');
const {Tenant} = require('../models');
const {Enrolment} = require('../models');
const {Course} = require('../models');
const {Certificate} = require('../models');
const {LessonProgress} = require('../models');
const {QuizAttempt} = require('../models');
const mongoose = require('mongoose');

const getSuperAdminStats = async () => {
  const totalTenants = await Tenant.countDocuments();
  const activeTenants = await Tenant.countDocuments({status: 'active'});
  const suspendedTenants = await Tenant.countDocuments({status: 'suspended'});
  const totalUsers = await User.countDocuments();
  const totalEnrolments = await Enrolment.countDocuments();
  const totalCourses = await Course.countDocuments({isDeleted: false});

  // Calculate total revenue from course enrollments
  const revenueAggregation = await Enrolment.aggregate([
    {
      $lookup: {
        from: 'courses',
        localField: 'courseId',
        foreignField: '_id',
        as: 'course',
      },
    },
    {$unwind: '$course'},
    {
      $group: {
        _id: null,
        totalRevenue: {$sum: '$course.price'},
      },
    },
  ]);
  const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

  // Enrolment trend: last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const enrolmentTrend = await Enrolment.aggregate([
    {$match: {enrolledAt: {$gte: thirtyDaysAgo}}},
    {
      $group: {
        _id: {$dateToString: {format: '%Y-%m-%d', date: '$enrolledAt'}},
        count: {$sum: 1},
      },
    },
    {$sort: {_id: 1}},
  ]);

  return {
    totalTenants,
    activeTenants,
    suspendedTenants,
    totalUsers,
    totalEnrolments,
    totalCourses,
    totalRevenue,
    enrolmentTrend,
  };
};

const getTenantAdminStats = async (tenantId) => {
  const tenantObjectId = new mongoose.Types.ObjectId(tenantId);

  const totalTeachers = await User.countDocuments({tenantId, role: 'teacher'});
  const totalStudents = await User.countDocuments({tenantId, role: 'student'});
  const totalCourses = await Course.countDocuments({tenantId, isDeleted: false});
  const totalEnrolments = await Enrolment.countDocuments({tenantId});

  // Completion Rate
  const completedCount = await Enrolment.countDocuments({tenantId, status: 'completed'});
  // eslint-disable-next-line
  const completionRate = totalEnrolments > 0 ? Math.round((completedCount / totalEnrolments) * 100) : 0;

  // Inactive Learners: students with no LessonProgress access in last 14 days
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  // Find all active enrolments
  // eslint-disable-next-line
  const activeEnrolments = await Enrolment.find({tenantId, status: 'active'}).select('studentId courseId');

  // Find studentIds that have accessed lessons in the last 14 days
  const activeStudentIds = await LessonProgress.distinct('studentId', {
    tenantId,
    updatedAt: {$gte: fourteenDaysAgo},
  });

  // Filter out active students to find inactive ones
  const inactiveStudentsCount = await Enrolment.distinct('studentId', {
    tenantId,
    status: 'active',
    studentId: {$nin: activeStudentIds},
  });

  // Enrolment trend (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const enrolmentTrend = await Enrolment.aggregate([
    {$match: {tenantId: tenantObjectId, enrolledAt: {$gte: thirtyDaysAgo}}},
    {
      $group: {
        _id: {$dateToString: {format: '%Y-%m-%d', date: '$enrolledAt'}},
        count: {$sum: 1},
      },
    },
    {$sort: {_id: 1}},
  ]);

  return {
    totalUsers: totalTeachers + totalStudents,
    totalTeachers,
    totalStudents,
    totalCourses,
    totalEnrolments,
    completionRate,
    inactiveLearnersCount: inactiveStudentsCount.length,
    enrolmentTrend,
  };
};

const getTeacherStats = async (teacherId, tenantId) => {
  // eslint-disable-next-line
  const teacherObjectId = new mongoose.Types.ObjectId(teacherId);

  // Retrieve courses owned or co-educated by this teacher

  const courses = await Course.find({
    tenantId,
    isDeleted: false,
    $or: [{teacherId}, {educators: teacherId}],
  }).select('_id title status');

  const courseIds = courses.map((c) => c._id);

  // Roster metric averages per course using aggregate
  const statsPerCourse = await Enrolment.aggregate([
    {$match: {courseId: {$in: courseIds}, tenantId: new mongoose.Types.ObjectId(tenantId)}},
    {
      $group: {
        _id: '$courseId',
        enrolledCount: {$sum: 1},
        completedCount: {
          $sum: {$cond: [{$eq: ['$status', 'completed']}, 1, 0]},
        },
        avgProgress: {$avg: '$progressPercent'},
      },
    },
  ]);

  // Quiz averages
  const quizAverages = await QuizAttempt.aggregate([
    {$match: {courseId: {$in: courseIds}, tenantId: new mongoose.Types.ObjectId(tenantId)}},
    {
      $group: {
        _id: '$courseId',
        avgQuizScore: {$avg: '$scorePercent'},
      },
    },
  ]);

  // Combine results
  const courseStats = courses.map((c) => {
    const stat = statsPerCourse.find((s) => s._id.toString() === c._id.toString()) || {
      enrolledCount: 0,
      completedCount: 0,
      avgProgress: 0,
    };
    const quizStat = quizAverages.find((q) => q._id.toString() === c._id.toString()) || {
      avgQuizScore: 0,
    };

    return {
      courseId: c._id,
      title: c.title,
      status: c.status,
      enrolledCount: stat.enrolledCount,
      completedCount: stat.completedCount,
      avgProgress: Math.round(stat.avgProgress || 0),
      avgQuizScore: Math.round(quizStat.avgQuizScore || 0),
    };
  });

  return {
    totalCourses: courses.length,
    courseStats,
  };
};

const getStudentStats = async (studentId, tenantId) => {
  const studentObjectId = new mongoose.Types.ObjectId(studentId);

  // eslint-disable-next-line
  const totalEnrolments = await Enrolment.countDocuments({studentId, tenantId, status: {$ne: 'dropped'}});
  // eslint-disable-next-line
  const completedCourses = await Enrolment.countDocuments({studentId, tenantId, status: 'completed'});
  const certificatesEarned = await Certificate.countDocuments({studentId, tenantId});

  // Total watch time
  const watchTimeData = await LessonProgress.aggregate([
    {$match: {studentId: studentObjectId, tenantId: new mongoose.Types.ObjectId(tenantId)}},
    {
      $group: {
        _id: null,
        totalWatchedSeconds: {$sum: '$watchedSeconds'},
      },
    },
  ]);

  // eslint-disable-next-line
  const totalWatchTimeHours = watchTimeData.length > 0 ? Math.round((watchTimeData[0].totalWatchedSeconds / 3600) * 10) / 10 : 0;

  return {
    totalEnrolments,
    completedCourses,
    certificatesEarned,
    totalWatchTimeHours,
  };
};

module.exports = {
  getSuperAdminStats,
  getTenantAdminStats,
  getTeacherStats,
  getStudentStats,
};
