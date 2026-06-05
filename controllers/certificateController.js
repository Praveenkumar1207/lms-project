const certificateService = require('../services/certificateService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Student view their own completed course certificates
 */
const listOwnCertificates = asyncHandler(async (req, res) => {
  // eslint-disable-next-line
  const certificates = await certificateService.listStudentCertificates(req.user.id, req.user.tenantId);
  return ApiResponse.success(res, certificates, 'Student certificates list retrieved.');
});

/**
 * Student fetch detailed own certificate
 */
const getCertificate = asyncHandler(async (req, res) => {
  // eslint-disable-next-line
  const certificate = await certificateService.getCertificate(req.params.certificateId, req.user.id);
  return ApiResponse.success(res, certificate, 'Certificate details retrieved successfully.');
});

/**
 * Public route (No Auth) to verify certificate validity via code
 */
const verifyCertificate = asyncHandler(async (req, res) => {
  const certificate = await certificateService.verifyCertificate(req.params.verificationCode);
  // eslint-disable-next-line
  return ApiResponse.success(res, certificate, 'Certificate is valid. Verification metadata retrieved.');
});

/**
 * Student download certificate PDF
 */
const downloadCertificate = asyncHandler(async (req, res) => {
  const pdfBuffer = await certificateService.downloadCertificatePdf(
    req.params.certificateId,
    req.user.id,
  );
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="certificate-${req.params.certificateId}.pdf"`,
  );
  res.send(pdfBuffer);
});

module.exports = {
  listOwnCertificates,
  getCertificate,
  verifyCertificate,
  downloadCertificate,
};
