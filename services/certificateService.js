const {Certificate} = require('../models');
const {Enrolment} = require('../models');
const {Course} = require('../models');
const {User} = require('../models');
const {Tenant} = require('../models');
const Counter = require('../models/counter');
const ApiError = require('../utils/apiError');
const generateVerificationCode = require('../utils/generateVerificationCode');
const {generateCertificatePDF} = require('../utils/pdfGenerator');
const cloudinary = require('../utils/cloudinary');
const {CLOUDINARY_API_SECRET} = require('../config');
const logger = require('../utils/logger');

const issueCertificate = async (studentId, courseId, tenantId) => {
  // 1. Check for existing certificate
  const existing = await Certificate.findOne({studentId, courseId, tenantId});
  if (existing) {
    return existing;
  }

  // 2. Fetch completed enrolment
  const enrolment = await Enrolment.findOne({studentId, courseId, tenantId, status: 'completed'});
  if (!enrolment) {
    // eslint-disable-next-line
    throw new ApiError(400, 'Student must complete all course lessons and quizzes before certificate issuance.');
  }

  // 3. Fetch snapshots of entities
  const student = await User.findById(studentId);
  const course = await Course.findById(courseId);
  const tenant = await Tenant.findById(tenantId);

  if (!student || !course || !tenant) {
    throw new ApiError(404, 'Associated student, course, or tenant not found.');
  }

  // 4. Generate unique certificate number atomically: LMS-YYYY-00001
  const currentYear = new Date().getFullYear();
  const seq = await Counter.nextSequence(`certificate_${currentYear}`);
  const certificateNumber = `LMS-${currentYear}-${String(seq).padStart(5, '0')}`;

  const verificationCode = generateVerificationCode();

  // 5. Generate mock PDF buffer
  const pdfBuffer = await generateCertificatePDF({
    studentName: student.name,
    courseName: course.title,
    tenantName: tenant.name,
    certificateNumber,
    verificationCode,
    issuedAt: new Date(),
  });

  // 6. Upload PDF to Cloudinary or use a mock URL
  // eslint-disable-next-line
  let pdfUrl = `https://res.cloudinary.com/lms_mock/raw/upload/certificates/${verificationCode}.pdf`;

  if (CLOUDINARY_API_SECRET && CLOUDINARY_API_SECRET !== 'dev_cloudinary_secret_key') {
    try {
      const uploadPromise = () =>
        new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: 'certificates',
              public_id: verificationCode,
              resource_type: 'raw',
              format: 'pdf',
            },
            (error, result) => {
              if (error) return reject(error);
              resolve(result.secure_url);
            },
          );
          uploadStream.end(pdfBuffer);
        });

      pdfUrl = await uploadPromise();
    } catch (error) {
      logger.warn(`Cloudinary upload failed, falling back to mock URL: ${error.message}`);
    }
  }

  // 7. Create Certificate document
  const certificate = await Certificate.create({
    tenantId,
    courseId,
    studentId,
    enrolmentId: enrolment._id,
    teacherId: course.teacherId,
    certificateNumber,
    verificationCode,
    pdfUrl,
    studentName: student.name,
    courseName: course.title,
    tenantName: tenant.name,
  });

  const emailService = require('./emailService');
  emailService.sendCourseCompletionEmail(student, course, certificate).catch((err) => {
    logger.error(`Failed to send certificate email to ${student.email}: ${err.message}`);
  });

  return certificate;
};

const getCertificate = async (certificateId, studentId) => {
  const certificate = await Certificate.findOne({_id: certificateId, studentId});
  if (!certificate) {
    throw new ApiError(404, 'Certificate not found or access denied.');
  }

  // Check if enrolment is completed
  const enrolment = await Enrolment.findOne({
    courseId: certificate.courseId,
    studentId,
    status: 'completed',
  });
  if (!enrolment) {
    throw new ApiError(403, 'Certificate is locked. Complete all lessons and quizzes first.');
  }

  return certificate;
};

const listStudentCertificates = async (studentId, tenantId) => {
  const certificates = await Certificate.find({studentId, tenantId}).sort({issuedAt: -1});
  const filteredCertificates = [];
  for (const cert of certificates) {
    const enrolment = await Enrolment.findOne({
      courseId: cert.courseId,
      studentId,
      status: 'completed',
    });
    if (enrolment) {
      filteredCertificates.push(cert);
    }
  }
  return filteredCertificates;
};

const verifyCertificate = async (verificationCode) => {
  const certificate = await Certificate.findOne({verificationCode})
    .populate('studentId', 'name email avatarUrl')
    .populate('courseId', 'title description difficulty')
    .populate('tenantId', 'name logoUrl');

  if (!certificate) {
    throw new ApiError(404, 'Invalid certificate verification code.');
  }

  const enrolment = await Enrolment.findOne({
    courseId: certificate.courseId,
    studentId: certificate.studentId._id,
    status: 'completed',
  });
  if (!enrolment) {
    throw new ApiError(403, 'This certificate is currently suspended/invalid.');
  }

  return certificate;
};

const downloadCertificatePdf = async (certificateId, studentId) => {
  const certificate = await getCertificate(certificateId, studentId);
  const pdfBuffer = await generateCertificatePDF({
    studentName: certificate.studentName,
    courseName: certificate.courseName,
    tenantName: certificate.tenantName,
    certificateNumber: certificate.certificateNumber,
    verificationCode: certificate.verificationCode,
    issuedAt: certificate.issuedAt,
  });
  return pdfBuffer;
};

module.exports = {
  issueCertificate,
  getCertificate,
  listStudentCertificates,
  verifyCertificate,
  downloadCertificatePdf,
};
