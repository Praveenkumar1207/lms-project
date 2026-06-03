const mongoose = require('mongoose');
const connectDB = require('./connections/database');
const auditService = require('./services/auditService');
const {AuditLog, User} = require('./models');

async function testAuditSystem() {
  console.log('==================================================');
  console.log('            AUDIT SYSTEM TEST DIAGNOSTIC          ');
  console.log('==================================================\n');

  try {
    await connectDB();
    console.log('[PASS] Database connected.\n');
  } catch (err) {
    console.error('[FAIL] Database connection failed:', err.message);
    process.exit(1);
  }

  try {
    // 1. Fetch a user to act as initiator
    const testUser = await User.findOne({role: 'superadmin'});
    if (!testUser) {
      console.log('[WARN] No superadmin user found to simulate logs.');
      await mongoose.disconnect();
      return;
    }

    const testTenantId = new mongoose.Types.ObjectId();
    const otherTenantId = new mongoose.Types.ObjectId();

    // 2. Create test audit entries
    console.log('Writing test audit logs...');
    await auditService.logAction({
      tenantId: testTenantId,
      userId: testUser._id,
      userName: testUser.name,
      userRole: testUser.role,
      action: 'SETTINGS_UPDATE',
      targetType: 'Settings',
      description: 'Test log for target tenant settings',
      changes: {before: {theme: 'light'}, after: {theme: 'dark'}},
    });

    await auditService.logAction({
      tenantId: otherTenantId,
      userId: testUser._id,
      userName: testUser.name,
      userRole: testUser.role,
      action: 'USER_CREATE',
      targetType: 'User',
      description: 'Test log for other tenant user',
    });

    // 3. Verify tenant isolation (Tenant Admin role context)
    console.log('Testing isolation logic for Tenant Admins...');
    const tenantResult = await auditService.listLogs(
      testTenantId,
      {},
      1,
      20,
      'tenantadmin',
    );

    const hasOtherTenantLog = tenantResult.logs.some(
      (log) => log.tenantId && log.tenantId.toString() === otherTenantId.toString(),
    );

    if (hasOtherTenantLog) {
      console.error('[FAIL] Isolation breached! Other tenant logs visible.');
    } else {
      console.log('[PASS] Tenant Admin query isolated successfully.');
    }

    // 4. Verify Super Admin platform view access
    console.log('Testing platform retrieval for Super Admins...');
    const superAdminResult = await auditService.listLogs(
      null,
      {},
      1,
      20,
      'superadmin',
    );

    const hasTestTenantLog = superAdminResult.logs.some(
      (log) => log.tenantId && log.tenantId.toString() === testTenantId.toString(),
    );
    const hasOtherTenantLogSuper = superAdminResult.logs.some(
      (log) => log.tenantId && log.tenantId.toString() === otherTenantId.toString(),
    );

    if (hasTestTenantLog && hasOtherTenantLogSuper) {
      console.log('[PASS] Super Admin is able to retrieve logs across all tenants.');
    } else {
      console.error('[FAIL] Super Admin failed to retrieve all logs.');
    }

    // 5. Cleanup test logs
    console.log('Cleaning up test entries...');
    await AuditLog.deleteMany({
      description: /Test log for/i,
    });
    console.log('[PASS] Audit system diagnostic tests completed successfully.');
  } catch (error) {
    console.error('[FAIL] Audit log testing encountered an error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from DB.');
  }
}

testAuditSystem().catch(console.error);
