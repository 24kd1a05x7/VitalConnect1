import React from 'react';
import { Certificate } from '../services/db';
import { exportCertificatePDF } from '../services/certificatePdf';
import { Download, Printer, ShieldCheck, HeartHandshake, CheckCircle2, AlertOctagon } from 'lucide-react';

interface CertificateDocumentProps {
  certificate: Certificate;
  onVerifyClick?: (id: string) => void;
  showActions?: boolean;
}

export const CertificateDocument: React.FC<CertificateDocumentProps> = ({
  certificate,
  onVerifyClick,
  showActions = true
}) => {
  const isRevoked = certificate.isRevoked;

  return (
    <div style={{ maxWidth: '920px', margin: '0 auto' }}>
      {showActions && (
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
            <span style={{ fontWeight: 600, color: 'var(--color-forest)' }}>
              Institutional Recognition Document
            </span>
            <span style={{ color: 'var(--color-text-tertiary)' }}>•</span>
            <span>A4 Landscape Compatible</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => exportCertificatePDF(certificate)}
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Download size={14} />
              <span>Download Official PDF</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-secondary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Printer size={14} />
              <span>Print</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Certificate Visual Frame */}
      <div className="certificate-frame-modern">
        {/* Revocation Warning Overlay if applicable */}
        {isRevoked && (
          <div 
            style={{ 
              position: 'absolute', 
              top: '1.25rem', 
              right: '1.5rem', 
              backgroundColor: 'var(--color-status-danger-bg)', 
              color: 'var(--color-status-danger)',
              border: '1px solid var(--color-status-danger)',
              padding: '0.35rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.78rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              zIndex: 10
            }}
          >
            <AlertOctagon size={14} />
            <span>REVOKED RECORD</span>
          </div>
        )}

        <div className="certificate-border-outer">
          {/* Subtle Geometric Corner Details */}
          <div className="cert-corner cert-corner-tl" />
          <div className="cert-corner cert-corner-tr" />
          <div className="cert-corner cert-corner-bl" />
          <div className="cert-corner cert-corner-br" />

          <div className="certificate-border-inner">
            {/* Header Emblem */}
            <div className="cert-emblem">
              <HeartHandshake size={24} color="#1B382B" />
            </div>

            {/* Brand Header */}
            <div className="cert-org-title">VitalConnect</div>
            <div className="cert-sub-header">
              National Awareness & Civic Service Initiative
            </div>

            {/* Title */}
            <div className="cert-main-heading">
              Certificate of Recognition
            </div>

            {/* Award Line */}
            <div className="cert-present-text">
              This certificate is proudly presented to
            </div>

            {/* Recipient Name */}
            <div>
              <span className="cert-recipient-name">
                {certificate.recipientName}
              </span>
            </div>

            {/* Certificate Category Title */}
            <div className="cert-category-title">
              {certificate.title}
            </div>

            {/* Achievement Description */}
            <p className="cert-description">
              {certificate.achievementDescription}
            </p>

            {/* Metadata & Signature Grid */}
            <div className="cert-meta-grid">
              {/* Left Column: Metadata */}
              <div className="cert-meta-col">
                <div>
                  <span className="cert-meta-label">Certificate ID: </span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{certificate.certificateId}</span>
                </div>
                <div>
                  <span className="cert-meta-label">Issue Date: </span>
                  <span>{certificate.issueDate}</span>
                </div>
                <div>
                  <span className="cert-meta-label">Verification Code: </span>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{certificate.qrVerificationHash}</span>
                </div>
              </div>

              {/* Center Column: Verification Seal */}
              <div style={{ textAlign: 'center' }}>
                <div 
                  onClick={() => onVerifyClick && onVerifyClick(certificate.certificateId)}
                  style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '0.5rem 0.85rem',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #D8D0BE',
                    borderRadius: '4px',
                    cursor: onVerifyClick ? 'pointer' : 'default',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                  }}
                  title="Click to verify this certificate on platform registry"
                >
                  <ShieldCheck size={20} color="#1B382B" style={{ marginBottom: '2px' }} />
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#1B382B', letterSpacing: '0.06em' }}>
                    VERIFIED RECORD
                  </span>
                  <span style={{ fontSize: '0.62rem', color: '#687A70' }}>
                    vitalconnect.org/verify
                  </span>
                </div>
              </div>

              {/* Right Column: Platform Signatory */}
              <div className="cert-signature-area">
                <div className="cert-signature-line" />
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1B382B' }}>
                  VitalConnect Governance Board
                </div>
                <div style={{ fontSize: '0.72rem', color: '#687A70' }}>
                  Authorized Awareness Oversight Committee
                </div>
              </div>
            </div>

            {/* Integrity Disclaimer */}
            <div className="cert-disclaimer">
              Notice: This certificate validates non-remunerative educational participation under the VitalConnect Awareness Framework.
              It does not constitute a clinical licence, medical qualification, or official government organ donor registration.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
