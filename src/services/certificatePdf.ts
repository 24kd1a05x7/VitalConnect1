import jsPDF from 'jspdf';
import { Certificate } from './db';

/**
 * Generates an elegant, institutional landscape A4 certificate PDF.
 * Follows strict design guidelines:
 * - Landscape A4 (297mm x 210mm)
 * - Warm ivory background (#FCFBF7)
 * - Dark forest-green typography (#163024 / #1B382B)
 * - Refined, thin border with subtle geometric detailing
 * - Clear typography hierarchy & generous whitespace
 * - Avoids metallic gradients, fake endorsements, or childish graphics
 */
export const exportCertificatePDF = (cert: Certificate): void => {
  try {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = 297;
    const pageHeight = 210;
    const centerX = pageWidth / 2;

    // 1. Warm ivory background fill
    doc.setFillColor(252, 251, 247); // #FCFBF7
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // 2. Refined outer geometric hairline border in dark forest green
    doc.setDrawColor(27, 56, 43); // #1B382B
    doc.setLineWidth(0.8);
    doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

    // 3. Subtle inner geometric rule in muted champagne/beige
    doc.setDrawColor(196, 186, 163); // #C4BAA3
    doc.setLineWidth(0.35);
    doc.rect(15, 15, pageWidth - 30, pageHeight - 30);

    // 4. Subtle corner geometric micro-accents
    const cornerSize = 4;
    doc.setDrawColor(27, 56, 43);
    doc.setLineWidth(0.5);
    // Top-left
    doc.line(13.5, 13.5, 13.5 + cornerSize, 13.5);
    doc.line(13.5, 13.5, 13.5, 13.5 + cornerSize);
    // Top-right
    doc.line(pageWidth - 13.5, 13.5, pageWidth - 13.5 - cornerSize, 13.5);
    doc.line(pageWidth - 13.5, 13.5, pageWidth - 13.5, 13.5 + cornerSize);
    // Bottom-left
    doc.line(13.5, pageHeight - 13.5, 13.5 + cornerSize, pageHeight - 13.5);
    doc.line(13.5, pageHeight - 13.5, 13.5, pageHeight - 13.5 - cornerSize);
    // Bottom-right
    doc.line(pageWidth - 13.5, pageHeight - 13.5, pageWidth - 13.5 - cornerSize, pageHeight - 13.5);
    doc.line(pageWidth - 13.5, pageHeight - 13.5, pageWidth - 13.5, pageHeight - 13.5 - cornerSize);

    // 5. Header emblem / monogram
    doc.setDrawColor(27, 56, 43);
    doc.setFillColor(250, 247, 240);
    doc.circle(centerX, 28, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(27, 56, 43);
    doc.text('VC', centerX, 29.5, { align: 'center' });

    // 6. Organization name & subheader
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(27, 56, 43);
    doc.text('VITALCONNECT', centerX, 41, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(97, 115, 105);
    doc.text('NATIONAL AWARENESS & CIVIC SERVICE INITIATIVE', centerX, 46, { align: 'center' });

    // Thin separator under brand header
    doc.setDrawColor(220, 215, 203);
    doc.setLineWidth(0.3);
    doc.line(centerX - 35, 49, centerX + 35, 49);

    // 7. Certificate of Recognition Header
    doc.setFont('times', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(22, 48, 36);
    doc.text('CERTIFICATE OF RECOGNITION', centerX, 61, { align: 'center' });

    // 8. "This certificate is presented to"
    doc.setFont('times', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(85, 105, 93);
    doc.text('This certificate is proudly presented to', centerX, 71, { align: 'center' });

    // 9. Recipient Name
    doc.setFont('times', 'bold');
    doc.setFontSize(25);
    doc.setTextColor(22, 48, 36);
    doc.text(cert.recipientName, centerX, 84, { align: 'center' });

    // Name underline
    const nameWidth = Math.max(doc.getTextWidth(cert.recipientName) + 16, 75);
    doc.setDrawColor(200, 190, 172);
    doc.setLineWidth(0.4);
    doc.line(centerX - nameWidth / 2, 87, centerX + nameWidth / 2, 87);

    // 10. Category Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(27, 56, 43);
    const catTitle = (cert.title || 'AWARENESS COMPLETION CERTIFICATE').toUpperCase();
    doc.text(catTitle, centerX, 97, { align: 'center' });

    // 11. Specific Achievement Description
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(56, 76, 65);
    const descText = cert.achievementDescription || 
      'For completing the required awareness curriculum and demonstrating verified proficiency in Indian organ and stem cell donation facts.';
    const splitDesc = doc.splitTextToSize(descText, 190);
    doc.text(splitDesc, centerX, 106, { align: 'center' });

    // 12. Bottom Metadata Grid Divider
    doc.setDrawColor(215, 208, 194);
    doc.setLineWidth(0.35);
    doc.line(26, 142, pageWidth - 26, 142);

    // 13. Left Metadata: ID & Issue Date
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(85, 107, 95);

    doc.text('Certificate Identifier:', 28, 151);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(27, 56, 43);
    doc.text(cert.certificateId, 58, 151);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(85, 107, 95);
    doc.text('Date of Issuance:', 28, 157);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(27, 56, 43);
    doc.text(cert.issueDate, 58, 157);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(85, 107, 95);
    doc.text('Verification Code:', 28, 163);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(85, 107, 95);
    doc.text(cert.qrVerificationHash, 58, 163);

    // 14. Center: Verification Link / QR Box
    doc.setDrawColor(196, 186, 163);
    doc.setFillColor(255, 255, 255);
    doc.rect(centerX - 17, 147, 34, 18, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(27, 56, 43);
    doc.text('VERIFIED RECORD', centerX, 154, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(110, 125, 115);
    doc.text('vitalconnect.org/verify', centerX, 160, { align: 'center' });

    // 15. Right: Authorized Issuer Signature
    const sigRightX = pageWidth - 28;
    doc.setDrawColor(27, 56, 43);
    doc.setLineWidth(0.4);
    doc.line(sigRightX - 60, 161, sigRightX, 161);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(27, 56, 43);
    doc.text('VitalConnect Governance Board', sigRightX, 166, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(110, 125, 115);
    doc.text('Authorized Awareness Oversight Committee', sigRightX, 170, { align: 'right' });

    // 16. Statutory integrity note at bottom
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(140, 150, 145);
    const legalNotice = 'This certificate recognizes voluntary educational awareness participation. It does not constitute a clinical licence, medical qualification, or official government organ donor registration.';
    doc.text(legalNotice, centerX, 187, { align: 'center' });

    // 17. Save PDF
    const cleanId = cert.certificateId.replace(/[^a-zA-Z0-9_-]/g, '_');
    doc.save(`${cleanId}_VitalConnect.pdf`);
  } catch (err) {
    console.error('Error generating PDF:', err);
    alert('Could not export PDF. Please try printing via the print button.');
  }
};
