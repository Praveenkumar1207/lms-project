const PDFDocument = require('pdfkit');

const generateCertificatePDF = (details) => {
  return new Promise((resolve, reject) => {
    const {studentName, courseName,
      certificateNumber, verificationCode} = details;

    const doc = new PDFDocument({size: 'A4', layout: 'landscape', margin: 0});
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const width = doc.page.width;
    const height = doc.page.height;

    // 1. Background (Dark)
    doc.rect(0, 0, width, height).fill('#0a0a0a');

    // 2. Inner Border (Orange with rounded corners)
    const margin = 40;
    doc.roundedRect(margin, margin, width - margin * 2, height - margin * 2, 15)
      .lineWidth(2)
      .strokeOpacity(0.5)
      .stroke('#f97316');
    doc.strokeOpacity(1); // reset

    // 3. Top Left Texts
    doc.fillColor('#f97316')
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('CERTIFICATE OF MERIT', margin + 30, margin + 30, {characterSpacing: 2});

    doc.fillColor('#ffffff')
      .fontSize(22)
      .text('VERIFIED CREDENTIAL', margin + 30, margin + 45);

    // 4. Top Right (Shield Icon Approximation)
    const shieldX = width - margin - 60;
    const shieldY = margin + 30;
    doc.path(
      `M ${shieldX} ${shieldY} ` +
        `L ${shieldX + 15} ${shieldY - 5} ` +
        `L ${shieldX + 30} ${shieldY} ` +
        `L ${shieldX + 30} ${shieldY + 15} ` +
        `C ${shieldX + 30} ${shieldY + 30}, ${shieldX + 15} ${shieldY + 40}, ` +
        `${shieldX + 15} ${shieldY + 40} ` +
        `C ${shieldX + 15} ${shieldY + 40}, ${shieldX} ${shieldY + 30}, ` +
        `${shieldX} ${shieldY + 15} Z`,
    )
      .lineWidth(2)
      .stroke('#ffffff');
    // Checkmark inside shield
    doc.path(
      `M ${shieldX + 8} ${shieldY + 15} ` +
        `L ${shieldX + 14} ${shieldY + 21} ` +
        `L ${shieldX + 22} ${shieldY + 10}`,
    )
      .lineWidth(2)
      .stroke('#ffffff');

    // 5. Middle Section
    const centerY = height / 2;

    doc.fillColor('#a1a1aa')
      .fontSize(12)
      .font('Helvetica-Bold')
      .text(
        'THIS IS SUCCESSFULLY AWARDED TO',
        0,
        centerY - 40,
        {align: 'center', characterSpacing: 1},
      );

    doc.fillColor('#ffffff')
      .fontSize(40)
      .text(studentName || 'Student Name', 0, centerY - 15, {align: 'center'});

    // Divider
    doc.rect(width / 2 - 150, centerY + 35, 300, 1)
      .fill('#27272a');

    if (courseName) {
      doc.fillColor('#d4d4d8')
        .fontSize(14)
        .font('Helvetica')
        .text(`For completing: ${courseName}`, 0, centerY + 55, {align: 'center'});
    }

    // 6. Bottom Section
    const bottomY = height - margin - 60;

    // Bottom Left
    doc.fillColor('#a1a1aa')
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('VERIFY CODE', margin + 30, bottomY, {characterSpacing: 1});

    doc.fillColor('#f97316')
      .fontSize(14)
      .text(
        verificationCode || certificateNumber || 'LMS-XXXX-XXXX',
        margin + 30,
        bottomY + 15,
        {characterSpacing: 1},
      );

    // Bottom Right (Grid Icon)
    const gridX = width - margin - 70;
    const gridY = bottomY - 5;

    // Outer box
    doc.roundedRect(gridX, gridY, 40, 40, 8)
      .fillAndStroke('#18181b', '#27272a');

    // Inner squares (4 dots)
    doc.rect(gridX + 10, gridY + 10, 8, 8).fill('#ffffff');
    doc.rect(gridX + 22, gridY + 10, 8, 8).fill('#ffffff');
    doc.rect(gridX + 10, gridY + 22, 8, 8).fillOpacity(0.2).fill('#ffffff').fillOpacity(1); // faint
    doc.rect(gridX + 22, gridY + 22, 8, 8).fill('#ffffff');

    doc.end();
  });
};

module.exports = {generateCertificatePDF};
