/**
 * Simulates generating a high-quality certificate PDF.
 * Returns a document buffer containing all static verification metadata.
 * @param {Object} details
 * @returns {Promise<Buffer>} Mock PDF file Buffer
 */
const generateCertificatePDF = async (details) => {
  const {
    studentName, courseName, tenantName, certificateNumber, verificationCode, issuedAt,
  } = details;

  // Render text-based mock PDF structure
  const pdfMockHeader = '%PDF-1.4\n';
  const pdfMetadata = `
/Title (LMS Certificate - ${certificateNumber})
/Author (${tenantName})
/Subject (Course Completion Certificate for ${studentName})
/Creator (LMS Platform Certificate Generator)
`;
  const pdfMockBody = `
=========================================
      COURSE COMPLETION CERTIFICATE
=========================================
Organization:  ${tenantName}
Awarded To:    ${studentName}
Course Name:   ${courseName}
Date of Issue: ${
  issuedAt ? new Date(issuedAt).toLocaleDateString() : new Date().toLocaleDateString()
}
Certificate #: ${certificateNumber}
Verification:  ${verificationCode}
=========================================
This document certifies that the individual named above has successfully
completed all required lessons, assessments, and quizzes for the course.
`;
  const pdfMockFooter = '\n%%EOF';

  const fullPdfMockString = `${pdfMockHeader}${pdfMetadata}${pdfMockBody}${pdfMockFooter}`;

  return Buffer.from(fullPdfMockString, 'utf-8');
};

module.exports = {
  generateCertificatePDF,
};
