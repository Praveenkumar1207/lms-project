// eslint-disable-next-line
const mongoose = require('mongoose');
const connectDB = require('./connections/database');
const logger = require('./utils/logger');

// Import all models from the centralized models entry point
const {
  Tenant,
  User,
  RefreshToken,
  Category,
  Course,
  Module,
  Lesson,
  Enrolment,
  LessonProgress,
  Quiz,
  Question,
  QuizAttempt,
  Certificate,
  Announcement,
} = require('./models');

const seedData = async () => {
  try {
    await connectDB();

    logger.info('[SEED] Purging existing database collections...');
    await Tenant.deleteMany({});
    await User.deleteMany({});
    await RefreshToken.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await Module.deleteMany({});
    await Lesson.deleteMany({});
    await Enrolment.deleteMany({});
    await LessonProgress.deleteMany({});
    await Quiz.deleteMany({});
    await Question.deleteMany({});
    await QuizAttempt.deleteMany({});
    await Certificate.deleteMany({});
    await Announcement.deleteMany({});

    logger.info('[SEED] Seeding Tenants...');
    const tenantAlpha = await Tenant.create({
      name: 'Alpha Academy',
      slug: 'alpha-academy',
      primaryContact: 'contact@alpha.com',
      plan: 'pro',
      status: 'active',
      settings: {allowSelfEnrolment: true, allowStudentSignup: true},
    });

    const tenantBeta = await Tenant.create({
      name: 'Beta School',
      slug: 'beta-school',
      primaryContact: 'contact@beta.com',
      plan: 'free',
      status: 'active',
      settings: {allowSelfEnrolment: true, allowStudentSignup: false},
    });

    logger.info('[SEED] Seeding Platform and Tenant Administrators...');
    // Platform Super Admin
    await User.create({
      name: 'Platform Administrator',
      email: 'admin@platform.com',
      passwordHash: 'superadmin123',
      role: 'superadmin',
      tenantId: null,
      isActive: true,
    });

    // Tenant Admins
    const alphaAdmin = await User.create({
      name: 'Alpha Administrator',
      email: 'admin@alpha.com',
      passwordHash: 'tenantadmin123',
      role: 'tenantadmin',
      tenantId: tenantAlpha._id,
      isActive: true,
    });

    // eslint-disable-next-line
    const betaAdmin = await User.create({
      name: 'Beta Administrator',
      email: 'admin@beta.com',
      passwordHash: 'tenantadmin123',
      role: 'tenantadmin',
      tenantId: tenantBeta._id,
      isActive: true,
    });

    logger.info('[SEED] Seeding Teachers and Students...');
    // Teachers (2 per tenant)
    const teachersAlpha = [];
    const teachersBeta = [];

    teachersAlpha.push(await User.create({
      name: 'Dr. Evelyn Martinez',
      email: 'evelyn@alpha.com',
      passwordHash: 'teacher123',
      role: 'teacher',
      tenantId: tenantAlpha._id,
      isActive: true,
    }));

    teachersAlpha.push(await User.create({
      name: 'Marcus Vance',
      email: 'marcus@alpha.com',
      passwordHash: 'teacher123',
      role: 'teacher',
      tenantId: tenantAlpha._id,
      isActive: true,
    }));

    teachersBeta.push(await User.create({
      name: 'Dr. Raymond Holt',
      email: 'raymond@beta.com',
      passwordHash: 'teacher123',
      role: 'teacher',
      tenantId: tenantBeta._id,
      isActive: true,
    }));

    teachersBeta.push(await User.create({
      name: 'Sarah Connor',
      email: 'sarah@beta.com',
      passwordHash: 'teacher123',
      role: 'teacher',
      tenantId: tenantBeta._id,
      isActive: true,
    }));

    // Students (4 per tenant)
    const studentsAlpha = [];
    const studentsBeta = [];

    for (let i = 1; i <= 4; i++) {
      studentsAlpha.push(await User.create({
        name: `Student Alpha ${i}`,
        email: `student${i}@alpha.com`,
        passwordHash: 'student123',
        role: 'student',
        tenantId: tenantAlpha._id,
        isActive: true,
      }));

      studentsBeta.push(await User.create({
        name: `Student Beta ${i}`,
        email: `student${i}@beta.com`,
        passwordHash: 'student123',
        role: 'student',
        tenantId: tenantBeta._id,
        isActive: true,
      }));
    }

    logger.info('[SEED] Seeding Categories...');
    // eslint-disable-next-line
    const catDevAlpha = await Category.create({tenantId: tenantAlpha._id, name: 'Development', slug: 'development', description: 'Coding & Tech'});
    // eslint-disable-next-line
    const catBizAlpha = await Category.create({tenantId: tenantAlpha._id, name: 'Business', slug: 'business', description: 'Management & Marketing'});

    // eslint-disable-next-line
    const catDevBeta = await Category.create({tenantId: tenantBeta._id, name: 'Science', slug: 'science', description: 'Biology, Physics & Math'});
    // eslint-disable-next-line
    const catBizBeta = await Category.create({tenantId: tenantBeta._id, name: 'Humanities', slug: 'humanities', description: 'Arts & History'});

    logger.info('[SEED] Seeding Courses, Modules, and Lessons...');
    // Alpha Tenant Course 1: Full-Stack Web Development (Published)
    const courseAlpha1 = await Course.create({
      tenantId: tenantAlpha._id,
      teacherId: teachersAlpha[0]._id,
      categoryId: catDevAlpha._id,
      title: 'Full-Stack React Development',
      slug: 'full-stack-react-development',
      // eslint-disable-next-line
      description: 'Learn modern Web Development from scratch, mastering React, Node.js, and MongoDB.',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee',
      tags: ['react', 'node', 'mongodb'],
      difficulty: 'intermediate',
      status: 'published',
      totalLessons: 2,
      publishedAt: new Date(),
    });

    const modAlpha1 = await Module.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      title: 'Getting Started with React',
      order: 1,
      totalLessons: 2,
    });

    const lesAlpha1 = await Lesson.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      moduleId: modAlpha1._id,
      title: 'Introduction to JSX',
      order: 1,
      type: 'video',
      videoUrl: 'https://res.cloudinary.com/demo/video/upload/dog.mp4',
      videoDuration: 180,
      textContent: 'JSX is a syntax extension for Javascript.',
    });

    const lesAlpha2 = await Lesson.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      moduleId: modAlpha1._id,
      title: 'React Functional Components',
      order: 2,
      type: 'text',
      textContent: 'Functional components are simple JavaScript functions that return JSX.',
    });

    // Alpha Tenant Course 2: Advanced Data Structures (Draft)
    await Course.create({
      tenantId: tenantAlpha._id,
      teacherId: teachersAlpha[0]._id,
      categoryId: catDevAlpha._id,
      title: 'Advanced Data Structures & Algorithms',
      slug: 'advanced-data-structures-and-algorithms',
      description: 'Master trees, graphs, and algorithmic complexity mapping.',
      thumbnailUrl: '',
      difficulty: 'advanced',
      status: 'draft',
    });

    // Beta Tenant Course 1: Organic Chemistry (Published)
    const courseBeta1 = await Course.create({
      tenantId: tenantBeta._id,
      teacherId: teachersBeta[0]._id,
      categoryId: catDevBeta._id,
      title: 'Introduction to Organic Chemistry',
      slug: 'introduction-to-organic-chemistry',
      // eslint-disable-next-line
      description: 'A study of structure, properties, composition, and reactions of organic compounds.',
      thumbnailUrl: '',
      difficulty: 'beginner',
      status: 'published',
      saleScope: 'platform',
      totalLessons: 1,
      publishedAt: new Date(),
    });

    const modBeta1 = await Module.create({
      tenantId: tenantBeta._id,
      courseId: courseBeta1._id,
      title: 'Structure and Bonding',
      order: 1,
      totalLessons: 1,
    });

    const lesBeta1 = await Lesson.create({
      tenantId: tenantBeta._id,
      courseId: courseBeta1._id,
      moduleId: modBeta1._id,
      title: 'Hybridization of Carbon Atoms',
      order: 1,
      type: 'text',
      textContent: 'Carbon hybridizes to sp3, sp2, and sp states.',
    });

    logger.info('[SEED] Seeding Quizzes and Questions...');
    // Quiz for Alpha Course 1
    const quizAlpha1 = await Quiz.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      lessonId: lesAlpha2._id,
      moduleId: modAlpha1._id,
      title: 'React Basics Assessment',
      description: 'Test your understanding of JSX and Components',
      passMark: 80,
      allowRetake: true,
      timeLimit: 10,
      isPublished: true,
    });

    await Question.create({
      quizId: quizAlpha1._id,
      order: 1,
      type: 'mcq',
      text: 'What does JSX stand for?',
      options: [
        {label: 'A', text: 'JavaScript XML'},
        {label: 'B', text: 'Java Syntax Extension'},
        {label: 'C', text: 'JSON XML'},
      ],
      correctOption: 'A',
      marks: 1,
    });

    await Question.create({
      quizId: quizAlpha1._id,
      order: 2,
      type: 'true_false',
      text: 'Functional components in React must return JSX.',
      correctBool: true,
      marks: 1,
    });

    await Question.create({
      quizId: quizAlpha1._id,
      order: 3,
      type: 'short_answer',
      text: 'Explain what a React Hook is.',
      marks: 2,
      explanation: 'Hooks let you use state and other React features without writing a class.',
    });

    logger.info('[SEED] Seeding Enrolments, Progress, and Attempts...');
    // 1. Student 1 Alpha: Completed course (triggers certificate!)
    const enrolAlpha1 = await Enrolment.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      studentId: studentsAlpha[0]._id,
      status: 'completed',
      progressPercent: 100,
      completedLessons: 2,
      lastAccessedLessonId: lesAlpha2._id,
      enrolledBy: studentsAlpha[0]._id,
      completedAt: new Date(),
    });

    await LessonProgress.create({
      tenantId: tenantAlpha._id,
      enrolmentId: enrolAlpha1._id,
      lessonId: lesAlpha1._id,
      studentId: studentsAlpha[0]._id,
      courseId: courseAlpha1._id,
      isCompleted: true,
      completedAt: new Date(),
      watchedSeconds: 180,
    });

    await LessonProgress.create({
      tenantId: tenantAlpha._id,
      enrolmentId: enrolAlpha1._id,
      lessonId: lesAlpha2._id,
      studentId: studentsAlpha[0]._id,
      courseId: courseAlpha1._id,
      isCompleted: true,
      completedAt: new Date(),
    });

    // Student 1 Quiz Attempt - Passed (graded MCQ & True/False, manually graded text)
    await QuizAttempt.create({
      tenantId: tenantAlpha._id,
      quizId: quizAlpha1._id,
      studentId: studentsAlpha[0]._id,
      enrolmentId: enrolAlpha1._id,
      answers: [
        // eslint-disable-next-line
        {questionId: (await Question.findOne({quizId: quizAlpha1._id, order: 1}))._id, selectedOption: 'A', isCorrect: true, marksAwarded: 1},
        // eslint-disable-next-line
        {questionId: (await Question.findOne({quizId: quizAlpha1._id, order: 2}))._id, selectedBool: true, isCorrect: true, marksAwarded: 1},
        // eslint-disable-next-line
        {questionId: (await Question.findOne({quizId: quizAlpha1._id, order: 3}))._id, textAnswer: 'A hook is a function that lets you hook into React state.', isCorrect: true, marksAwarded: 2, gradedBy: teachersAlpha[0]._id, gradedAt: new Date()},
      ],
      totalMarks: 4,
      earnedMarks: 4,
      scorePercent: 100,
      status: 'graded',
      isPassed: true,
      submittedAt: new Date(),
      gradedAt: new Date(),
    });

    // Create Certificate for Student 1
    const generateVerificationCode = require('./utils/generateVerificationCode');
    const verificationCode = generateVerificationCode();
    await Certificate.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      studentId: studentsAlpha[0]._id,
      enrolmentId: enrolAlpha1._id,
      teacherId: teachersAlpha[0]._id,
      certificateNumber: 'LMS-2026-00001',
      verificationCode,
      pdfUrl: `https://res.cloudinary.com/lms_mock/raw/upload/certificates/${verificationCode}.pdf`,
      studentName: studentsAlpha[0].name,
      courseName: courseAlpha1.title,
      tenantName: tenantAlpha.name,
      issuedAt: new Date(),
    });

    // 2. Student 2 Alpha: Partial progress (50%)
    const enrolAlpha2 = await Enrolment.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      studentId: studentsAlpha[1]._id,
      status: 'active',
      progressPercent: 50,
      completedLessons: 1,
      lastAccessedLessonId: lesAlpha1._id,
      enrolledBy: studentsAlpha[1]._id,
    });

    await LessonProgress.create({
      tenantId: tenantAlpha._id,
      enrolmentId: enrolAlpha2._id,
      lessonId: lesAlpha1._id,
      studentId: studentsAlpha[1]._id,
      courseId: courseAlpha1._id,
      isCompleted: true,
      completedAt: new Date(),
      watchedSeconds: 120,
    });

    // 3. Student 3 Alpha: No progress (0%)
    await Enrolment.create({
      tenantId: tenantAlpha._id,
      courseId: courseAlpha1._id,
      studentId: studentsAlpha[2]._id,
      status: 'active',
      progressPercent: 0,
      completedLessons: 0,
      enrolledBy: alphaAdmin._id,
    });

    // 4. Student 1 Beta: Complete Organic Chemistry (Triggers certificate!)
    const enrolBeta1 = await Enrolment.create({
      tenantId: tenantBeta._id,
      courseId: courseBeta1._id,
      studentId: studentsBeta[0]._id,
      status: 'completed',
      progressPercent: 100,
      completedLessons: 1,
      lastAccessedLessonId: lesBeta1._id,
      enrolledBy: studentsBeta[0]._id,
      completedAt: new Date(),
    });

    await LessonProgress.create({
      tenantId: tenantBeta._id,
      enrolmentId: enrolBeta1._id,
      lessonId: lesBeta1._id,
      studentId: studentsBeta[0]._id,
      courseId: courseBeta1._id,
      isCompleted: true,
      completedAt: new Date(),
    });

    const verificationCodeBeta = generateVerificationCode();
    await Certificate.create({
      tenantId: tenantBeta._id,
      courseId: courseBeta1._id,
      studentId: studentsBeta[0]._id,
      enrolmentId: enrolBeta1._id,
      teacherId: teachersBeta[0]._id,
      certificateNumber: 'LMS-2026-00002',
      verificationCode: verificationCodeBeta,
      // eslint-disable-next-line
      pdfUrl: `https://res.cloudinary.com/lms_mock/raw/upload/certificates/${verificationCodeBeta}.pdf`,
      studentName: studentsBeta[0].name,
      courseName: courseBeta1.title,
      tenantName: tenantBeta.name,
      issuedAt: new Date(),
    });

    logger.info('[SEED] Seeding Scoped Announcements...');
    await Announcement.create({
      tenantId: tenantAlpha._id,
      scope: 'org',
      authorId: alphaAdmin._id,
      title: 'Welcome to Alpha Academy!',
      body: 'We are thrilled to launch our new multi-tenant learning system today!',
    });

    await Announcement.create({
      tenantId: tenantAlpha._id,
      scope: 'course',
      courseId: courseAlpha1._id,
      authorId: teachersAlpha[0]._id,
      title: 'JSX Quiz Added',
      body: 'Please complete the newly added JSX functional components quiz by Friday.',
    });

    logger.info('\n==================================================');
    logger.info('            SANDBOX SEEDING COMPLETED             ');
    logger.info('==================================================');
    logger.info('Credentials Details:');
    logger.info('--------------------------------------------------');
    logger.info('1. Super Admin:');
    logger.info('   - Email:    admin@platform.com');
    logger.info('   - Password: superadmin123');
    logger.info('--------------------------------------------------');
    logger.info('2. Alpha Academy (Tenant ID: ' + tenantAlpha._id + '):');
    logger.info('   - Admin Email:    admin@alpha.com');
    logger.info('   - Teacher Email:  evelyn@alpha.com');
    logger.info('   - Student Email:  student1@alpha.com');
    logger.info('   - Password:       tenantadmin123 / teacher123 / student123');
    logger.info('--------------------------------------------------');
    logger.info('3. Beta School (Tenant ID: ' + tenantBeta._id + '):');
    logger.info('   - Admin Email:    admin@beta.com');
    logger.info('   - Teacher Email:  raymond@beta.com');
    logger.info('   - Student Email:  student1@beta.com');
    logger.info('   - Password:       tenantadmin123 / teacher123 / student123');
    logger.info('==================================================\n');

    process.exit(0);
  } catch (error) {
    logger.error(`Seeding database failed: ${error.message}`);
    if (error.stack) logger.error(error.stack);
    process.exit(1);
  }
};

seedData();
