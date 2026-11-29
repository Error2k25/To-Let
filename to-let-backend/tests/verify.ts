process.env.NODE_ENV = 'test';
import { buildApp } from '../src/app.js';
import {
  normalizePhoneNumber,
  SmsTemplates,
  renderSmsTemplate,
} from '../src/services/sms.service.js';

async function runTests() {
  console.log('=== Starting Fastify Verification Test Suite ===');
  const app = await buildApp();
  await app.ready();

  let failed = false;
  function assert(condition: boolean, message: string) {
    if (!condition) {
      console.error(`❌ FAILED: ${message}`);
      failed = true;
    } else {
      console.log(`✅ PASSED: ${message}`);
    }
  }

  try {
    // 0. Test Phone Number Normalization & SMS Templates (Register & Reset Password)
    console.log('\n--- 0. Testing Phone Normalization & SMS Templates ---');
    assert(normalizePhoneNumber('01712345678') === '8801712345678', 'Prepends 88 to 11-digit 01XXXXXXXXX');
    assert(normalizePhoneNumber('+8801712345678') === '8801712345678', 'Strips leading + from +8801712345678');
    assert(normalizePhoneNumber('8809617171950') === '8809617171950', 'Preserves 8809617171950');
    assert(normalizePhoneNumber('019-1234-5678') === '8801912345678', 'Removes hyphens and formats local number');

    const regOtpMsg = renderSmsTemplate('registrationOtp', { otp: '123456', expiryMinutes: 10 });
    assert(regOtpMsg.includes('123456') && regOtpMsg.includes('10 minutes'), 'Renders registration OTP template correctly');

    const resetOtpMsg = renderSmsTemplate('passwordResetOtp', { otp: '654321', expiryMinutes: 10 });
    assert(resetOtpMsg.includes('654321') && resetOtpMsg.includes('password reset'), 'Renders password reset OTP template correctly');

    // 1. Health check
    console.log('\n--- 1. Testing System Health Check ---');
    const healthRes = await app.inject({ method: 'GET', url: '/health' });
    assert(healthRes.statusCode === 200, 'GET /health returns 200');
    assert(JSON.parse(healthRes.body).status === 'ok', 'Status is "ok"');

    // 2. Swagger docs
    console.log('\n--- 2. Testing API Documentation ---');
    const docsRes = await app.inject({ method: 'GET', url: '/docs' });
    assert(docsRes.statusCode === 200 || docsRes.statusCode === 302, 'GET /docs is accessible');

    // 3. Dedicated Admin Login & Access Control
    console.log('\n--- 3. Testing Dedicated Admin Login & Regular Login ---');
    // Admin login via POST /api/v1/admin/login
    const adminLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/login',
      payload: { email: 'admin@tolet.com', password: 'Admin@123456' },
    });
    assert(adminLoginRes.statusCode === 200, 'Dedicated Admin login POST /api/v1/admin/login succeeds (200)');
    const adminBody = JSON.parse(adminLoginRes.body);
    const adminToken = adminBody.token;
    assert(!!adminToken, 'Admin token returned');
    assert(adminBody.user.role === 'ADMIN', 'Admin user has ADMIN role');

    // Non-admin attempting POST /api/v1/admin/login must be rejected with 403 Forbidden
    const tenantToAdminLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/login',
      payload: { email: 'tenant@tolet.com', password: 'Tenant@123456' },
    });
    assert(tenantToAdminLoginRes.statusCode === 403, 'Non-admin attempting /api/v1/admin/login returns 403 Forbidden');

    // Regular users login via POST /api/v1/auth/login
    const landlordLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'landlord@tolet.com', password: 'Landlord@123456' },
    });
    assert(landlordLoginRes.statusCode === 200, 'Landlord user login succeeds via POST /api/v1/auth/login');
    const landlordToken = JSON.parse(landlordLoginRes.body).token;

    const tenantLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: 'tenant@tolet.com', password: 'Tenant@123456' },
    });
    assert(tenantLoginRes.statusCode === 200, 'Tenant user login succeeds via POST /api/v1/auth/login');
    const tenantToken = JSON.parse(tenantLoginRes.body).token;

    // 4. Authenticated profile and dynamic permissions
    console.log('\n--- 4. Testing Profile and Dynamic Permissions ---');
    const meRes = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${landlordToken}` },
    });
    assert(meRes.statusCode === 200, 'GET /api/v1/auth/me returns 200');
    const meBody = JSON.parse(meRes.body);
    assert(meBody.role === 'LANDLORD', 'Landlord role present');
    assert(meBody.firstName === 'John', 'User has firstName');
    assert(meBody.lastName === 'Landlord', 'User has lastName');
    assert(meBody.permissions.includes('listing:create'), 'Landlord has listing:create permission');

    // 5. User Registration with SMS OTP Verification Flow
    console.log('\n--- 5. Testing User Registration & SMS Verification Flow ---');
    const testPhone = `+1555${Math.floor(1000000 + Math.random() * 9000000)}`;
    const testEmail = `newtenant.${Date.now()}@example.com`;

    // A. Attempt to register as ADMIN -> Should be rejected
    const adminRegAttempt = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        firstName: 'Hacker',
        lastName: 'Admin',
        email: `hacker.${Date.now()}@example.com`,
        phone: '+15559998888',
        password: 'Password@123',
        role: 'ADMIN',
      },
    });
    assert(adminRegAttempt.statusCode === 400 || adminRegAttempt.statusCode === 403, 'Public registration rejects ADMIN role');

    // B. Register a new user with firstName, lastName, email, phone
    const regRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        firstName: 'Sarah',
        lastName: 'Connor',
        email: testEmail,
        phone: testPhone,
        password: 'Password@1234',
        role: 'TENANT',
      },
    });
    assert(regRes.statusCode === 201, 'User registration succeeds with 201 Created');
    const regBody = JSON.parse(regRes.body);
    assert(regBody.isVerified === false, 'Newly registered user is not verified');
    assert(regBody.phone === testPhone, 'Phone number is recorded');

    // C. Verify duplicate email or phone rejection
    const dupEmailRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        firstName: 'Duplicate',
        lastName: 'User',
        email: testEmail,
        phone: '+15550001111',
        password: 'Password@1234',
      },
    });
    assert(dupEmailRes.statusCode === 409, 'Duplicate email registration returns 409 Conflict');

    const dupPhoneRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        firstName: 'Duplicate',
        lastName: 'Phone',
        email: `other.${Date.now()}@example.com`,
        phone: testPhone,
        password: 'Password@1234',
      },
    });
    assert(dupPhoneRes.statusCode === 409, 'Duplicate phone registration returns 409 Conflict');

    // D. Unverified user login attempt -> 403 Forbidden with verification requirement
    const unverifiedLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: testEmail, password: 'Password@1234' },
    });
    assert(unverifiedLoginRes.statusCode === 403, 'Unverified user login returns 403 Forbidden');
    const unverifiedBody = JSON.parse(unverifiedLoginRes.body);
    assert(unverifiedBody.message.includes('verified'), 'Error message specifies verification required');

    // E. Verify OTP with incorrect code -> 400 Bad Request
    const wrongOtpRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-otp',
      payload: { phone: testPhone, otp: '000000' },
    });
    assert(wrongOtpRes.statusCode === 400, 'Invalid OTP code returns 400 Bad Request');

    // F. Retrieve the real OTP stored in Redis by SmsService
    const storedOtpRaw = await app.redis.get(`otp:reg:${testPhone}`);
    assert(!!storedOtpRaw, 'OTP was stored in Redis');
    const { otp: generatedOtp } = JSON.parse(storedOtpRaw!);
    assert(generatedOtp.length === 6, 'Generated OTP is 6 digits');

    // G. Resend OTP cooldown test (attempt immediate resend within 60s cooldown)
    const resendCooldownRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/resend-otp',
      payload: { phone: testPhone },
    });
    assert(resendCooldownRes.statusCode === 429, 'Immediate OTP resend returns 429 Too Many Requests (cooldown)');

    // H. Verify OTP with valid code -> 200 OK & issues token
    const validOtpRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-otp',
      payload: { phone: testPhone, otp: generatedOtp },
    });
    assert(validOtpRes.statusCode === 200, 'Valid OTP verification returns 200 OK');
    const verifiedData = JSON.parse(validOtpRes.body);
    assert(!!verifiedData.token, 'Access token is returned upon successful verification');
    assert(verifiedData.user.isVerified === true, 'User profile is marked verified');
    assert(verifiedData.user.firstName === 'Sarah', 'Profile has correct firstName');
    assert(verifiedData.user.lastName === 'Connor', 'Profile has correct lastName');

    // I. Verified user login succeeds
    const verifiedLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: testEmail, password: 'Password@1234' },
    });
    assert(verifiedLoginRes.statusCode === 200, 'Verified user login now succeeds (200)');

    // 5. Route Segregation & Admin Encapsulation
    console.log('\n--- 5. Testing Route Segregation & Admin Encapsulation ---');
    const tenantAdminAccessRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/users',
      headers: { authorization: `Bearer ${tenantToken}` },
    });
    assert(tenantAdminAccessRes.statusCode === 403, 'Tenant access to /api/v1/admin/* is 403 Forbidden');

    const landlordAdminAccessRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/users',
      headers: { authorization: `Bearer ${landlordToken}` },
    });
    assert(landlordAdminAccessRes.statusCode === 403, 'Landlord access to /api/v1/admin/* is 403 Forbidden');

    const adminUsersRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/users',
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert(adminUsersRes.statusCode === 200, 'Admin access to /api/v1/admin/users succeeds (200)');
    const usersList = JSON.parse(adminUsersRes.body);
    assert(usersList.items.length >= 3, 'Admin retrieves users list');

    // 6. Property Listings & Redis Caching
    console.log('\n--- 6. Testing Property Listings & Redis Search Cache ---');
    const publicListingsRes = await app.inject({
      method: 'GET',
      url: '/api/v1/listings',
    });
    assert(publicListingsRes.statusCode === 200, 'Public search /api/v1/listings succeeds');
    const listings = JSON.parse(publicListingsRes.body);
    assert(listings.items.length >= 1, 'At least 1 listing retrieved');

    // Create a new listing as landlord
    const createListingRes = await app.inject({
      method: 'POST',
      url: '/api/v1/listings',
      headers: { authorization: `Bearer ${landlordToken}` },
      payload: {
        title: 'Luxury 3-Bedroom Penthouse with Sea View',
        description: 'Exquisite penthouse with panoramic ocean views, private elevator, and rooftop pool.',
        propertyType: 'PENTHOUSE',
        address: '789 Ocean Drive, Floor 25',
        city: 'Miami',
        rentAmount: 5500,
        bedrooms: 3,
        bathrooms: 3,
      },
    });
    assert(createListingRes.statusCode === 201, 'Landlord can create listing (201 Created)');
    const createdListing = JSON.parse(createListingRes.body);
    assert(createdListing.title === 'Luxury 3-Bedroom Penthouse with Sea View', 'Listing created with correct title');

    // 7. Booking Application
    console.log('\n--- 7. Testing Tenant Rental Booking Application ---');
    const createBookingRes = await app.inject({
      method: 'POST',
      url: '/api/v1/bookings',
      headers: { authorization: `Bearer ${tenantToken}` },
      payload: {
        listingId: createdListing.id,
        startDate: new Date(Date.now() + 86400000).toISOString(),
        note: 'Looking to move in early next month. I have good credit history.',
      },
    });
    assert(createBookingRes.statusCode === 201, 'Tenant can submit booking application (201)');
    const booking = JSON.parse(createBookingRes.body);

    // Landlord approves the booking
    const approveBookingRes = await app.inject({
      method: 'PATCH',
      url: `/api/v1/bookings/${booking.id}/status`,
      headers: { authorization: `Bearer ${landlordToken}` },
      payload: { status: 'APPROVED' },
    });
    assert(approveBookingRes.statusCode === 200, 'Landlord can approve booking (200)');
    assert(JSON.parse(approveBookingRes.body).status === 'APPROVED', 'Booking status updated to APPROVED');

    // 8. MongoDB Inquiry Threads & Chat
    console.log('\n--- 8. Testing MongoDB Inquiry Threads & Message Messaging ---');
    const sendInquiryRes = await app.inject({
      method: 'POST',
      url: '/api/v1/inquiries',
      headers: { authorization: `Bearer ${tenantToken}` },
      payload: {
        listingId: createdListing.id,
        message: 'Hello, are utilities included in the monthly rent?',
      },
    });
    assert(sendInquiryRes.statusCode === 201, 'Tenant can start inquiry thread in MongoDB (201)');
    const thread = JSON.parse(sendInquiryRes.body);

    const replyInquiryRes = await app.inject({
      method: 'POST',
      url: `/api/v1/inquiries/thread/${thread.id}/messages`,
      headers: { authorization: `Bearer ${landlordToken}` },
      payload: {
        message: 'Water and trash collection are included, electricity is separate.',
      },
    });
    assert(replyInquiryRes.statusCode === 201, 'Landlord can reply to inquiry thread (201)');

    const threadMessagesRes = await app.inject({
      method: 'GET',
      url: `/api/v1/inquiries/thread/${thread.id}`,
      headers: { authorization: `Bearer ${tenantToken}` },
    });
    assert(threadMessagesRes.statusCode === 200, 'Tenant can retrieve full thread with messages');
    const threadData = JSON.parse(threadMessagesRes.body);
    assert(threadData.messages.length === 2, 'Inquiry thread has 2 messages');

    // 9. MongoDB Audit Logs (Admin)
    console.log('\n--- 9. Testing MongoDB Audit Logs Querying ---');
    const auditRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/audit-logs',
      headers: { authorization: `Bearer ${adminToken}` },
    });
    assert(auditRes.statusCode === 200, 'Admin can query MongoDB audit logs');

    // 10. Instantaneous Token Revocation (Logout) via Redis Blocklist
    console.log('\n--- 10. Testing Fastify Token Revocation via Redis Blocklist ---');
    const tempEmail = `logout-test-${Date.now()}@tolet.com`;
    const tempPhone = `+1555${Math.floor(1000000 + Math.random() * 9000000)}`;

    const tempRegRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        firstName: 'Logout',
        lastName: 'Tester',
        email: tempEmail,
        phone: tempPhone,
        password: 'Password@123',
        role: 'TENANT',
      },
    });
    assert(tempRegRes.statusCode === 201, 'Temporary user registered');

    // Retrieve OTP and verify to get token
    const tempOtpRaw = await app.redis.get(`otp:reg:${tempPhone}`);
    const { otp: tempOtp } = JSON.parse(tempOtpRaw!);
    const tempVerifyRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/verify-otp',
      payload: { phone: tempPhone, otp: tempOtp },
    });
    assert(tempVerifyRes.statusCode === 200, 'Temporary user verified and token issued');
    const tempToken = JSON.parse(tempVerifyRes.body).token;

    // Verify token works
    const profileBeforeLogout = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${tempToken}` },
    });
    assert(profileBeforeLogout.statusCode === 200, 'Token valid before logout');

    // Logout
    const logoutRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { authorization: `Bearer ${tempToken}` },
    });
    assert(logoutRes.statusCode === 200, 'Logout succeeds (200)');

    // Attempt to access with revoked token
    const profileAfterLogout = await app.inject({
      method: 'GET',
      url: '/api/v1/auth/me',
      headers: { authorization: `Bearer ${tempToken}` },
    });
    assert(profileAfterLogout.statusCode === 401, 'Access with revoked token returns 401 Unauthorized');
    assert(JSON.parse(profileAfterLogout.body).message === 'Token has been revoked', 'Correct revocation error message');

    // 11. SMS Forgot & Reset Password Flow
    console.log('\n--- 11. Testing SMS Forgot & Reset Password Flow ---');
    // Non-existent phone returns 404
    const notFoundForgotRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/forgot-password',
      payload: { phone: '+15559990000' },
    });
    assert(notFoundForgotRes.statusCode === 404, 'Forgot password with non-existent phone returns 404');

    // Valid phone dispatches reset OTP
    const validForgotRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/forgot-password',
      payload: { phone: tempPhone },
    });
    assert(validForgotRes.statusCode === 200, 'Forgot password dispatches OTP (200 OK)');

    // Immediate request throttled by 60s cooldown
    const cooldownForgotRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/forgot-password',
      payload: { phone: tempPhone },
    });
    assert(cooldownForgotRes.statusCode === 429, 'Immediate forgot-password request returns 429 cooldown');

    // Retrieve reset OTP from Redis
    const resetOtpRaw = await app.redis.get(`otp:reset:${tempPhone}`);
    assert(!!resetOtpRaw, 'Reset OTP stored in Redis');
    const { otp: resetOtp } = JSON.parse(resetOtpRaw!);
    assert(resetOtp.length === 6, 'Reset OTP is 6 digits');

    // Invalid OTP rejected
    const wrongResetRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/reset-password',
      payload: { phone: tempPhone, otp: '999999', newPassword: 'BrandNewPassword@999' },
    });
    assert(wrongResetRes.statusCode === 400, 'Reset password with invalid OTP returns 400');

    // Valid OTP resets password
    const validResetRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/reset-password',
      payload: { phone: tempPhone, otp: resetOtp, newPassword: 'BrandNewPassword@999' },
    });
    assert(validResetRes.statusCode === 200, 'Reset password with valid OTP returns 200 OK');

    // Old password rejected
    const oldPassLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: tempEmail, password: 'Password@123' },
    });
    assert(oldPassLoginRes.statusCode === 401, 'Login with old password fails (401)');

    // New password succeeds
    const newPassLoginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/login',
      payload: { email: tempEmail, password: 'BrandNewPassword@999' },
    });
    assert(newPassLoginRes.statusCode === 200, 'Login with new reset password succeeds (200)');

    console.log('\n=== All Tests Completed ===');
    if (failed) {
      console.error('❌ SOME TESTS FAILED');
      process.exit(1);
    } else {
      console.log('🎉 ALL VERIFICATION CHECKS PASSED PERFECTLY!');
    }
  } finally {
    await app.close();
  }
}

runTests().catch((e) => {
  console.error('Test execution error:', e);
  process.exit(1);
});
