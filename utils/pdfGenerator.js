const PDFDocument = require('pdfkit');

const generateCertificatePDF = (details) => {
  return new Promise((resolve, reject) => {
    const {studentName, courseName, tenantName,
      certificateNumber, verificationCode, issuedAt} = details;

    const doc = new PDFDocument({size: 'A4', layout: 'landscape'});
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Title
    doc.fontSize(28).text('Certificate of Completion', {align: 'center'});
    doc.moveDown();

    // Body
    doc.fontSize(16).text(`This certifies that`, {align: 'center'});
    doc.fontSize(22).text(studentName, {align: 'center'});
    doc.fontSize(16).text(`has successfully completed`, {align: 'center'});
    doc.fontSize(20).text(courseName, {align: 'center'});
    doc.moveDown();

    doc.fontSize(12).text(`Issued by: ${tenantName}`, {align: 'center'});
    doc.text(`Date: ${new Date(issuedAt).toLocaleDateString()}`, {align: 'center'});
    doc.text(`Certificate #: ${certificateNumber}`, {align: 'center'});
    doc.text(`Verification Code: ${verificationCode}`, {align: 'center'});

    doc.end();
  });
};

module.exports = {generateCertificatePDF};
