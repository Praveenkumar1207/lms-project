const {BrevoClient} = require('@getbrevo/brevo');
const {
  BREVO_API_KEY,
  BREVO_SENDER_EMAIL,
  BREVO_SENDER_NAME,
  FRONTEND_URL,
} = require('../config');
const logger = require('../utils/logger');

// Resolve the active frontend URL for constructing links
const getFrontendUrl = () => {
  const isProd = FRONTEND_URL && FRONTEND_URL !== '*';
  return isProd ? FRONTEND_URL : 'http://localhost:5173';
};

// Sends a transactional email using the Brevo Node SDK.
const sendEmail = async ({toEmail, toName, subject, htmlContent}) => {
  const isConfigured = BREVO_API_KEY && BREVO_API_KEY !== 'your_brevo_api_key';
  if (!isConfigured) {
    logger.warn(
      `Brevo API key is not configured. Email suppressed: "${subject}" to ${toEmail}`,
    );
    // Return true in development to allow flows to proceed without errors
    return true;
  }

  try {
    const client = new BrevoClient({
      apiKey: BREVO_API_KEY,
    });

    const sendSmtpEmail = {
      sender: {
        name: BREVO_SENDER_NAME || 'LMS Platform',
        email: BREVO_SENDER_EMAIL || 'no-reply@lms.com',
      },
      to: [{email: toEmail, name: toName || toEmail}],
      subject,
      htmlContent,
    };

    await client.transactionalEmails.sendTransacEmail(sendSmtpEmail);
    logger.info(`Email successfully dispatched via Brevo to ${toEmail}: "${subject}"`);
    return true;
  } catch (error) {
    const errMsg = error.response?.body?.message || error.message || error;
    logger.error(`Error delivering email through Brevo SDK: ${errMsg}`);
    return false;
  }
};

// Sends a password reset email to the user.
const sendForgotPasswordEmail = async (user, otp) => {
  const isConfigured = BREVO_API_KEY && BREVO_API_KEY !== 'your_brevo_api_key';
  if (!isConfigured) {
    logger.info(
      `[DEVELOPMENT ONLY] Suppressed reset password OTP for ` +
      `${user.email}: ${otp}`,
    );
  }
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Reset Your Password</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #09090b;
          color: #fafafa;
          margin: 0;
          padding: 40px 20px;
        }
        .card {
          max-width: 500px;
          margin: 0 auto;
          background-color: #18181b;
          border: 1px solid #27272a;
          border-radius: 10px;
          padding: 32px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
        }
        .logo {
          font-size: 20px;
          font-weight: 800;
          color: #0cdeed;
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        h1 {
          font-size: 22px;
          margin-top: 0;
          color: #fafafa;
        }
        p {
          font-size: 15px;
          color: #d4d4d8;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .otp-container {
          margin: 30px 0;
          text-align: center;
        }
        .otp-code {
          display: inline-block;
          font-size: 36px;
          font-weight: 800;
          letter-spacing: 0.15em;
          color: #0cdeed;
          background-color: #09090b;
          padding: 16px 32px;
          border: 1px solid #27272a;
          border-radius: 8px;
        }
        .footer {
          font-size: 12px;
          color: #a1a1aa;
          border-top: 1px solid #27272a;
          padding-top: 16px;
          margin-top: 32px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">LMS Platform</div>
        <h1>Verification Code</h1>
        <p>Hello ${user.name},</p>
        <p>
          We received a request to reset the password for your LMS account.
          Please use the verification code (OTP) below to set a new password.
          This OTP is valid for 2 minutes.
        </p>
        <div class="otp-container">
          <div class="otp-code">${otp}</div>
        </div>
        <p>
          If you did not request a password reset, you can safely ignore this email.
          Your password will remain unchanged.
        </p>
        <div class="footer">
          This is an automated system email. Please do not reply directly to this message.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    toEmail: user.email,
    toName: user.name,
    subject: 'LMS Platform — Password Reset Verification Code',
    htmlContent,
  });
};

// Sends a course enrollment confirmation email to the student.
const sendCourseEnrollmentEmail = async (student, course) => {
  const courseLink = `${getFrontendUrl()}/learn/courses/${course._id}`;
  const isConfigured = BREVO_API_KEY && BREVO_API_KEY !== 'your_brevo_api_key';
  if (!isConfigured) {
    logger.info(
      `[DEVELOPMENT ONLY] Suppressed course enrollment for ${student.email} ` +
      `to "${course.title}". Course Link: ${courseLink}`,
    );
  }
  const instructorName = course.teacherName || 'your Instructor';
  const enrollmentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to Your Course</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #09090b;
          color: #fafafa;
          margin: 0;
          padding: 40px 20px;
        }
        .card {
          max-width: 500px;
          margin: 0 auto;
          background-color: #18181b;
          border: 1px solid #27272a;
          border-radius: 10px;
          padding: 32px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
        }
        .logo {
          font-size: 20px;
          font-weight: 800;
          color: #0cdeed;
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        h1 {
          font-size: 22px;
          margin-top: 0;
          color: #fafafa;
        }
        p {
          font-size: 15px;
          color: #d4d4d8;
          line-height: 1.6;
        }
        .details-box {
          background-color: #09090b;
          border: 1px solid #27272a;
          border-radius: 8px;
          padding: 20px;
          margin: 24px 0;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 14px;
        }
        .detail-label {
          color: #a1a1aa;
        }
        .detail-value {
          color: #fafafa;
          font-weight: 500;
        }
        .btn-container {
          margin: 30px 0;
        }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          background-color: #0cdeed;
          color: #09090b;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 700;
        }
        .footer {
          font-size: 12px;
          color: #a1a1aa;
          border-top: 1px solid #27272a;
          padding-top: 16px;
          margin-top: 32px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">LMS Platform</div>
        <h1>Course Enrollment Confirmed</h1>
        <p>Hello ${student.name},</p>
        <p>
          You have successfully enrolled in your new course!
          Here are the details of your registration:
        </p>
        <div class="details-box">
          <div class="detail-row">
            <span class="detail-label">Course:</span>
            <span class="detail-value">${course.title}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Instructor:</span>
            <span class="detail-value">${instructorName}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Date:</span>
            <span class="detail-value">${enrollmentDate}</span>
          </div>
        </div>
        <div class="btn-container">
          <a href="${courseLink}" class="btn">Start Learning</a>
        </div>
        <div class="footer">
          This is an automated system email. Please do not reply directly to this message.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    toEmail: student.email,
    toName: student.name,
    subject: `Welcome to "${course.title}"!`,
    htmlContent,
  });
};

// Sends a congratulations and certificate download link to the student.
const sendCourseCompletionEmail = async (student, course, certificate) => {
  const downloadLink = certificate.pdfUrl;
  const isConfigured = BREVO_API_KEY && BREVO_API_KEY !== 'your_brevo_api_key';
  if (!isConfigured) {
    logger.info(
      `[DEVELOPMENT ONLY] Suppressed course completion for ${student.email} ` +
      `to "${course.title}". Certificate Download Link: ${downloadLink}`,
    );
  }
  const completionDate = new Date(certificate.issuedAt || Date.now()).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Congratulations on Completing the Course!</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #09090b;
          color: #fafafa;
          margin: 0;
          padding: 40px 20px;
        }
        .card {
          max-width: 500px;
          margin: 0 auto;
          background-color: #18181b;
          border: 1px solid #27272a;
          border-radius: 10px;
          padding: 32px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
          text-align: center;
        }
        .logo {
          font-size: 20px;
          font-weight: 800;
          color: #0cdeed;
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          text-align: left;
        }
        .congrats-banner {
          font-size: 48px;
          margin: 20px 0;
        }
        h1 {
          font-size: 24px;
          margin-top: 0;
          color: #fafafa;
        }
        p {
          font-size: 15px;
          color: #d4d4d8;
          line-height: 1.6;
          text-align: left;
        }
        .details-box {
          background-color: #09090b;
          border: 1px solid #27272a;
          border-radius: 8px;
          padding: 20px;
          margin: 24px 0;
          text-align: left;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 14px;
        }
        .detail-label {
          color: #a1a1aa;
        }
        .detail-value {
          color: #fafafa;
          font-weight: 500;
        }
        .btn-container {
          margin: 30px 0;
        }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          background-color: #0cdeed;
          color: #09090b;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 700;
        }
        .footer {
          font-size: 12px;
          color: #a1a1aa;
          border-top: 1px solid #27272a;
          padding-top: 16px;
          margin-top: 32px;
          text-align: left;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">LMS Platform</div>
        <div class="congrats-banner">🎓</div>
        <h1>Congratulations, ${student.name}!</h1>
        <p>
          You have successfully completed all lessons, assignments, and requirements
          for this course. Your hard work has paid off!
        </p>
        <div class="details-box">
          <div class="detail-row">
            <span class="detail-label">Course Completed:</span>
            <span class="detail-value">${course.title}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Completion Date:</span>
            <span class="detail-value">${completionDate}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Certificate ID:</span>
            <span class="detail-value">${certificate.certificateNumber}</span>
          </div>
        </div>
        <div class="btn-container">
          <a href="${downloadLink}" class="btn" target="_blank">Download Certificate</a>
        </div>
        <div class="footer">
          This is an automated system email. Please do not reply directly to this message.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    toEmail: student.email,
    toName: student.name,
    subject: `Congratulations on completing "${course.title}"!`,
    htmlContent,
  });
};

// Sends a support message email to the platform administrator.
const sendSupportEmail = async (name, email, messageText) => {
  const isConfigured = BREVO_API_KEY && BREVO_API_KEY !== 'your_brevo_api_key';
  if (!isConfigured) {
    logger.info(
      `[DEVELOPMENT ONLY] Suppressed support message from ${email} (${name}): ${messageText}`,
    );
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>LMS Support Request</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #09090b;
          color: #fafafa;
          margin: 0;
          padding: 40px 20px;
        }
        .card {
          max-width: 500px;
          margin: 0 auto;
          background-color: #18181b;
          border: 1px solid #27272a;
          border-radius: 10px;
          padding: 32px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.5);
        }
        .logo {
          font-size: 20px;
          font-weight: 800;
          color: #0cdeed;
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        h1 {
          font-size: 22px;
          margin-top: 0;
          color: #fafafa;
        }
        p {
          font-size: 15px;
          color: #d4d4d8;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .details-box {
          background-color: #09090b;
          border: 1px solid #27272a;
          border-radius: 8px;
          padding: 20px;
          margin: 24px 0;
        }
        .detail-row {
          margin-bottom: 12px;
          font-size: 14px;
        }
        .detail-label {
          color: #a1a1aa;
          font-weight: 700;
          text-transform: uppercase;
          font-size: 11px;
        }
        .detail-value {
          color: #fafafa;
          margin-top: 4px;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo">LMS Platform</div>
        <h1>Support Request Submitted</h1>
        <p>
          A user has submitted a contact request from the Explore Page support form.
        </p>
        <div class="details-box">
          <div class="detail-row">
            <div class="detail-label">Name:</div>
            <div class="detail-value">${name}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">Email:</div>
            <div class="detail-value">${email}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">Message:</div>
            <div class="detail-value">${messageText}</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    toEmail: 'praveenkumarv1207@gmail.com',
    toName: 'Praveen Kumar',
    subject: `LMS Support Form: Message from ${name}`,
    htmlContent,
  });
};

module.exports = {
  sendForgotPasswordEmail,
  sendCourseEnrollmentEmail,
  sendCourseCompletionEmail,
  sendSupportEmail,
};
