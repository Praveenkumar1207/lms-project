const {User} = require('../models');
const {Tenant} = require('../models');
const {Enrolment} = require('../models');
const {Course} = require('../models');
const {Certificate} = require('../models');
const {LessonProgress} = require('../models');
const {QuizAttempt} = require('../models');
const {Quiz} = require('../models');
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
  const completedCount = await Enrolment.countDocuments({
    tenantId,
    $or: [{status: 'completed'}, {progressPercent: {$gte: 100}}],
  });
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
  // Remove tenantId matching because student enrolments store the student's tenant ID
  const statsPerCourse = await Enrolment.aggregate([
    {$match: {courseId: {$in: courseIds}}},
    {
      $group: {
        _id: '$courseId',
        enrolledCount: {$sum: 1},
        completedCount: {
          $sum: {
            $cond: [
              {
                $or: [
                  {$eq: ['$status', 'completed']},
                  {$gte: ['$progressPercent', 100]},
                ],
              },
              1,
              0,
            ],
          },
        },
        avgProgress: {$avg: '$progressPercent'},
      },
    },
  ]);

  // Quiz averages
  // Fetch quizzes of these courses first
  const quizzes = await Quiz.find({
    courseId: {$in: courseIds},
  }).select('_id courseId');

  const quizToCourseMap = {};
  const quizIds = quizzes.map((q) => {
    quizToCourseMap[q._id.toString()] = q.courseId.toString();
    return q._id;
  });

  // Query attempts for these quizzes (scoped to teacher's tenant for security)
  const attempts = await QuizAttempt.find({
    quizId: {$in: quizIds},
    tenantId: new mongoose.Types.ObjectId(tenantId),
  }).select('quizId scorePercent');

  const quizScoresPerCourse = {};
  attempts.forEach((att) => {
    const cid = quizToCourseMap[att.quizId.toString()];
    if (cid) {
      if (!quizScoresPerCourse[cid]) {
        quizScoresPerCourse[cid] = [];
      }
      quizScoresPerCourse[cid].push(att.scorePercent);
    }
  });

  const quizAveragesMap = {};
  Object.keys(quizScoresPerCourse).forEach((cid) => {
    const scores = quizScoresPerCourse[cid];
    const sum = scores.reduce((a, b) => a + b, 0);
    quizAveragesMap[cid] = sum / scores.length;
  });

  // Combine results
  const courseStats = courses.map((c) => {
    const stat = statsPerCourse.find((s) => s._id.toString() === c._id.toString()) || {
      enrolledCount: 0,
      completedCount: 0,
      avgProgress: 0,
    };
    const avgQuizScore = quizAveragesMap[c._id.toString()] || 0;

    return {
      courseId: c._id,
      title: c.title,
      status: c.status,
      enrolledCount: stat.enrolledCount,
      completedCount: stat.completedCount,
      avgProgress: Math.round(stat.avgProgress || 0),
      avgQuizScore: Math.round(avgQuizScore),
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
  const completedCourses = await Enrolment.countDocuments({
    studentId,
    tenantId,
    $or: [{status: 'completed'}, {progressPercent: {$gte: 100}}],
  });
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
