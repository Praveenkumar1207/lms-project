const mongoose = require('mongoose');
const connectDB = require('./connections/database');
const {User, Course, Quiz} = require('./models');
const requireTenantScope = require('./middleware/requireTenantScopeMiddleware');

async function runDiagnostics() {
  console.log('==================================================');
  console.log('       MULTI-TENANT DATA PRIVACY DIAGNOSTIC       ');
  console.log('==================================================\n');

  try {
    await connectDB();
    console.log('[PASS] Connected to MongoDB database successfully.\n');
  } catch (err) {
    console.error('[FAIL] Database connection failed:', err.message);
    process.exit(1);
  }

  let passedAll = true;

  // Helper to log test status
  const logTest = (name, passed, details = '') => {
    if (passed) {
      console.log(`[PASS] ${name}`);
    } else {
      console.log(`[FAIL] ${name} - ${details}`);
      passedAll = false;
    }
  };

  // Test 1: Verify all non-superadmin users have a tenantId
  try {
    const usersWithoutTenant = await User.find({
      role: {$ne: 'superadmin'},
      tenantId: null,
      isDeleted: false,
    });
    logTest(
      'User Collection Isolation: All non-superadmin users must have a tenantId',
      usersWithoutTenant.length === 0,
      `Found ${usersWithoutTenant.length} isolated users without a tenant ID.`,
    );
  } catch (err) {
    logTest('User Collection Isolation', false, err.message);
  }

  // Test 2: Verify all courses have a tenantId
  try {
    const coursesWithoutTenant = await Course.find({
      tenantId: null,
      isDeleted: false,
    });
    logTest(
      'Course Collection Isolation: All courses must have a tenantId',
      coursesWithoutTenant.length === 0,
      `Found ${coursesWithoutTenant.length} courses without a tenant ID.`,
    );
  } catch (err) {
    logTest('Course Collection Isolation', false, err.message);
  }

  // Test 3: Verify all quizzes have a tenantId
  try {
    const quizzesWithoutTenant = await Quiz.find({
      tenantId: null,
    });
    logTest(
      'Quiz Collection Isolation: All quizzes must have a tenantId',
      quizzesWithoutTenant.length === 0,
      `Found ${quizzesWithoutTenant.length} quizzes without a tenant ID.`,
    );
  } catch (err) {
    logTest('Quiz Collection Isolation', false, err.message);
  }

  // Test 4: Verify requireTenantScope middleware blocks cross-tenant access
  try {
    let middlewareBlocked = false;
    let errorMessage = '';

    const mockReq = {
      user: {
        id: 'user_123',
        role: 'tenantadmin',
        tenantId: 'tenant_alpha',
      },
      resource: {
        tenantId: 'tenant_beta', // Different tenant!
      },
    };

    const mockRes = {};
    const mockNext = (err) => {
      if (err && err.statusCode === 403 && err.message.includes('Access Denied')) {
        middlewareBlocked = true;
      } else {
        errorMessage = err ? err.message : 'No error returned';
      }
    };

    requireTenantScope(mockReq, mockRes, mockNext);

    logTest(
      'Middleware Protection: Cross-tenant resource request boundary checks',
      middlewareBlocked,
      errorMessage || 'Middleware did not block different tenant access.',
    );
  } catch (err) {
    logTest('Middleware Protection', false, err.message);
  }

  // Test 5: Verify requireTenantScope middleware blocks cross-tenant request body manipulation
  try {
    let bodyBlocked = false;
    let errorMessage = '';

    const mockReq = {
      user: {
        id: 'user_123',
        role: 'teacher',
        tenantId: 'tenant_alpha',
      },
      body: {
        tenantId: 'tenant_beta', // Attempting to post to another tenant!
      },
    };

    const mockRes = {};
    const mockNext = (err) => {
      if (err && err.statusCode === 403 && err.message.includes('Access Denied')) {
        bodyBlocked = true;
      } else {
        errorMessage = err ? err.message : 'No error returned';
      }
    };

    requireTenantScope(mockReq, mockRes, mockNext);

    logTest(
      'Middleware Protection: Cross-tenant request body boundary checks',
      bodyBlocked,
      errorMessage || 'Middleware did not block foreign tenantId in request body.',
    );
  } catch (err) {
    logTest('Middleware Protection (Body)', false, err.message);
  }

  console.log('\n==================================================');
  if (passedAll) {
    console.log('       DIAGNOSTIC STATUS: SECURE & COMPLIANT      ');
    console.log('==================================================');
    console.log('All tenant boundaries are properly protected.');
  } else {
    console.log('       DIAGNOSTIC STATUS: PRIVACY VULNERABILITY   ');
    console.log('==================================================');
    console.log('Some tests did not pass. Check details above.');
  }

  await mongoose.disconnect();
}

runDiagnostics().catch(console.error);
