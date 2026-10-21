import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, Certificate, CertificateCategory } from '../services/db';
import { CertificateDocument } from '../components/CertificateDocument';
import { exportCertificatePDF } from '../services/certificatePdf';
import { 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertOctagon, 
  Download, 
  Printer, 
  ShieldCheck, 
  ExternalLink,
  Award,
  BookOpen,
  Users,
  Star,
  Info,
  Lock
} from 'lucide-react';

interface CertificatesPageProps {
  setActiveTab?: (tab: string) => void;
}

export const CertificatesPage: React.FC<CertificatesPageProps> = ({ setActiveTab }) => {
  const { user, role } = useAuth();
  const [searchCode, setSearchCode] = useState('');
  const [searched, setSearched] = useState(false);
  const [verificationResult, setVerificationResult] = useState<Certificate | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CertificateCategory>('awareness_completion');
  
  // Admin revocation states
  const [allCertificates, setAllCertificates] = useState<Certificate[]>(() => db.getAllCertificates());
  const [revocationReason, setRevocationReason] = useState('');
  const [revokingCertId, setRevokingCertId] = useState<string | null>(null);

  // Check URL query parameters for ?id=
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const idParam = urlParams.get('id');
    if (idParam) {
      setSearchCode(idParam);
      const res = db.verifyCertificate(idParam);
      setVerificationResult(res);
      setSearched(true);
    }
  }, []);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;
    const result = db.verifyCertificate(searchCode.trim());
    setVerificationResult(result);
    setSearched(true);
  };

  const handleQuickVerify = (id: string) => {
    setSearchCode(id);
    const result = db.verifyCertificate(id);
    setVerificationResult(result);
    setSearched(true);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleAdminRevoke = (certId: string) => {
    if (!revocationReason.trim()) {
      alert('Please enter a specific reason for revoking this certificate.');
      return;
    }
    const adminName = user?.fullName || 'Platform Administrator';
    db.revokeCertificate(certId, revocationReason.trim(), adminName);
    setAllCertificates(db.getAllCertificates());
    setRevokingCertId(null);
    setRevocationReason('');
    // Re-verify if currently searched
    if (verificationResult && verificationResult.certificateId === certId) {
      setVerificationResult(db.verifyCertificate(certId));
    }
  };

  const handleAdminReinstate = (certId: string) => {
    db.reinstateCertificate(certId);
    setAllCertificates(db.getAllCertificates());
    if (verificationResult && verificationResult.certificateId === certId) {
      setVerificationResult(db.verifyCertificate(certId));
    }
  };

  // Sample previews for each category
  const categorySamples: Record<CertificateCategory, Certificate> = {
    awareness_completion: {
      id: 'preview-awr',
      certificateId: 'VC-2026-AWR-8849',
      volunteerId: 'sample-user',
      recipientName: user?.fullName || 'Rohit K. Murthy',
      category: 'awareness_completion',
      title: 'Awareness Completion Certificate',
      achievementDescription: 'For successfully demonstrating foundational knowledge of Indian organ and tissue donation regulations (THOA 1994), brain-stem death protocols, and family awareness principles.',
      issueDate: '2026-03-15',
      qrVerificationHash: '8849-AWR-IND-VC-VERIFIED',
      isRevoked: false,
      issuedBy: 'VitalConnect Awareness Governance Board'
    },
    volunteer_participation: {
      id: 'preview-vol',
      certificateId: 'VC-2026-VOL-5214',
      volunteerId: 'sample-user',
      recipientName: user?.fullName || 'Rohit K. Murthy',
      category: 'volunteer_participation',
      title: 'Volunteer Participation Certificate',
      achievementDescription: 'In recognition of verified active community participation, conducting grassroots awareness drives, and educating citizens on organ and stem cell donation.',
      issueDate: '2026-03-20',
      qrVerificationHash: '5214-VOL-IND-VC-VERIFIED',
      isRevoked: false,
      issuedBy: 'VitalConnect Community Awareness Initiative'
    },
    outstanding_contribution: {
      id: 'preview-ctr',
      certificateId: 'VC-2026-CTR-9932',
      volunteerId: 'sample-user',
      recipientName: user?.fullName || 'Rohit K. Murthy',
      category: 'outstanding_contribution',
      title: 'Outstanding Contribution Certificate',
      achievementDescription: 'For exceptional leadership, sustained advocacy, and exemplary humanitarian contribution toward organ, tissue, and bone marrow awareness across India.',
      issueDate: '2026-03-22',
      qrVerificationHash: '9932-CTR-IND-VC-VERIFIED',
      isRevoked: false,
      issuedBy: 'VitalConnect Awareness Governance Board'
    }
  };

  const previewCert = categorySamples[selectedCategory];

  // User's own earned certificates from verified database
  const userCerts = user ? db.getCertificatesForVolunteer(user.id) : [];

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Page Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <span className="badge badge-forest" style={{ letterSpacing: '0.04em' }}>
              Institutional Recognition
            </span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
              Verified Recognition Certificates
            </h1>
            <p className="subheading" style={{ color: 'var(--color-text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
              A modern, elegant recognition framework honoring verified awareness achievements and volunteer community service.
              Every certificate carries an immutable, cryptographically verifiable identifier.
            </p>
          </div>

          {/* Instant Verification Registry Search Bar */}
          <div style={{ maxWidth: '720px', margin: '2rem auto 0 auto' }}>
            <div 
              className="card" 
              style={{ 
                padding: '1.75rem', 
                backgroundColor: '#FFFFFF', 
                borderRadius: 'var(--radius-lg)', 
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--color-forest)', fontWeight: 700 }}>
                <ShieldCheck size={20} />
                <span>Certificate Verification & Authenticity Registry</span>
              </div>

              <form onSubmit={handleVerify} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flexGrow: 1, minWidth: '260px', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                  placeholder="Enter Certificate ID (e.g. VC-2026-AWR-8849)"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Search size={16} /> Verify Authenticity
                </button>
              </form>

              {/* Verification Outcome */}
              {searched && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-beige-border)' }}>
                  {verificationResult ? (
                    verificationResult.isRevoked ? (
                      <div 
                        style={{ 
                          backgroundColor: 'var(--color-status-danger-bg)', 
                          border: '1px solid var(--color-status-danger)', 
                          borderRadius: 'var(--radius-md)', 
                          padding: '1.25rem', 
                          color: 'var(--color-status-danger)' 
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>
                          <AlertOctagon size={20} />
                          <span>REVOKED CERTIFICATE RECORD</span>
                        </div>
                        <p style={{ fontSize: '0.88rem', margin: '0 0 0.75rem 0', color: 'var(--color-text-primary)' }}>
                          This certificate record was revoked by an authorized platform administrator and is no longer valid.
                        </p>
                        <div style={{ fontSize: '0.82rem', backgroundColor: '#FFFFFF', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                          <div><strong>Certificate ID:</strong> {verificationResult.certificateId}</div>
                          <div><strong>Recipient:</strong> {verificationResult.recipientName}</div>
                          <div><strong>Revocation Reason:</strong> {verificationResult.revocationReason || 'Administrative revocation'}</div>
                          <div><strong>Revoked By:</strong> {verificationResult.revokedBy || 'System Admin'}</div>
                        </div>
                      </div>
                    ) : (
                      <div 
                        style={{ 
                          backgroundColor: 'var(--color-status-success-bg)', 
                          border: '1px solid var(--color-status-success)', 
                          borderRadius: 'var(--radius-md)', 
                          padding: '1.25rem' 
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-status-success)', fontWeight: 700, fontSize: '1rem', marginBottom: '0.75rem' }}>
                          <CheckCircle2 size={20} />
                          <span>Authenticated Institutional Certificate</span>
                        </div>

                        <div className="grid-2" style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', gap: '0.5rem', marginBottom: '1rem' }}>
                          <div><strong>Recipient:</strong> {verificationResult.recipientName}</div>
                          <div><strong>Title:</strong> {verificationResult.title}</div>
                          <div><strong>Certificate ID:</strong> {verificationResult.certificateId}</div>
                          <div><strong>Date of Issue:</strong> {verificationResult.issueDate}</div>
                          <div><strong>Verification Hash:</strong> <span style={{ fontFamily: 'monospace' }}>{verificationResult.qrVerificationHash}</span></div>
                          <div><strong>Issuing Authority:</strong> {verificationResult.issuedBy}</div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', borderTop: '1px solid #C4DFC9', paddingTop: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => exportCertificatePDF(verificationResult)}
                            className="btn btn-primary btn-sm"
                          >
                            <Download size={14} /> Download Verified PDF
                          </button>
                        </div>
                      </div>
                    )
                  ) : (
                    <div 
                      style={{ 
                        backgroundColor: 'var(--color-status-danger-bg)', 
                        border: '1px solid var(--color-status-danger)', 
                        borderRadius: 'var(--radius-md)', 
                        padding: '1.25rem', 
                        color: 'var(--color-status-danger)' 
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                        <XCircle size={20} />
                        <span>No Certificate Record Found</span>
                      </div>
                      <p style={{ fontSize: '0.88rem', margin: '0.4rem 0 0 0' }}>
                        No certificate matching <strong>"{searchCode}"</strong> exists in the database. Please verify the identifier or contact the issuing authority.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '3.5rem' }}>
        {/* STATUTORY DISCLAIMER ON ENDORSEMENTS */}
        <div 
          className="card"
          style={{
            backgroundColor: '#FCFAF5',
            border: '1px solid #E5DEC9',
            borderLeft: '5px solid var(--color-forest)',
            padding: '1.25rem 1.5rem',
            marginBottom: '3rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem'
          }}
        >
          <Info size={22} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--color-forest)' }}>Institutional Integrity & Statutory Boundary: </strong>
            VitalConnect certificates recognize voluntary educational awareness participation, verified mission hours, and informed community advocacy.
            They do not constitute a medical degree, clinical license, or official government donor registration under NOTTO. VitalConnect does not fabricate hospital or government endorsements.
          </div>
        </div>

        {/* RECOGNITION CATEGORIES SECTION */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="badge badge-teal">Clear Categories</span>
          <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
            Certificate Categories & Objective Criteria
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Earned exclusively through verified platform participation and independent reviewer evaluation.
          </p>
        </div>

        {/* 3 Categories Grid */}
        <div className="grid-3" style={{ gap: '1.5rem', marginBottom: '3.5rem' }}>
          {/* Category 1: Awareness Completion */}
          <div 
            className="card"
            style={{
              padding: '1.75rem',
              backgroundColor: selectedCategory === 'awareness_completion' ? '#FBF9F2' : '#FFFFFF',
              border: selectedCategory === 'awareness_completion' ? '2px solid var(--color-forest)' : '1px solid var(--color-beige-border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: selectedCategory === 'awareness_completion' ? 'var(--shadow-md)' : 'none'
            }}
            onClick={() => setSelectedCategory('awareness_completion')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span className="badge badge-sage">Foundational</span>
                <BookOpen size={18} color="var(--color-forest)" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Awareness Completion Certificate
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Conferred for completing the 10-question educational awareness quiz, understanding brain-stem death criteria, and learning organ donation facts.
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <strong>Criteria:</strong> Complete 10-question Quiz (Score &ge; 60%)
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-forest)' }}>
              Click to preview design &rarr;
            </div>
          </div>

          {/* Category 2: Volunteer Participation */}
          <div 
            className="card"
            style={{
              padding: '1.75rem',
              backgroundColor: selectedCategory === 'volunteer_participation' ? '#FBF9F2' : '#FFFFFF',
              border: selectedCategory === 'volunteer_participation' ? '2px solid var(--color-forest)' : '1px solid var(--color-beige-border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: selectedCategory === 'volunteer_participation' ? 'var(--shadow-md)' : 'none'
            }}
            onClick={() => setSelectedCategory('volunteer_participation')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span className="badge badge-teal">Field Service</span>
                <Users size={18} color="var(--color-teal)" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Volunteer Participation Certificate
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Conferred for executing verified community awareness missions, distributing educational flyers, or organizing campus/hospital information desks.
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <strong>Criteria:</strong> &ge; 1 Approved Mission or 50+ Verified Credits
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-forest)' }}>
              Click to preview design &rarr;
            </div>
          </div>

          {/* Category 3: Outstanding Contribution */}
          <div 
            className="card"
            style={{
              padding: '1.75rem',
              backgroundColor: selectedCategory === 'outstanding_contribution' ? '#FBF9F2' : '#FFFFFF',
              border: selectedCategory === 'outstanding_contribution' ? '2px solid var(--color-forest)' : '1px solid var(--color-beige-border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: selectedCategory === 'outstanding_contribution' ? 'var(--shadow-md)' : 'none'
            }}
            onClick={() => setSelectedCategory('outstanding_contribution')}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span className="badge badge-forest">Leadership</span>
                <Star size={18} color="var(--color-forest)" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Outstanding Contribution Certificate
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Conferred for sustained leadership, mentoring community chapters, mobilizing 50+ donor pledges, or completing extensive verified campaigns.
              </p>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' }}>
                <strong>Criteria:</strong> &ge; 3 Approved Missions or 200+ Verified Credits
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-forest)' }}>
              Click to preview design &rarr;
            </div>
          </div>
        </div>

        {/* OFFICIAL CERTIFICATE LIVE PREVIEW FRAME */}
        <div style={{ marginBottom: '4rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2 className="heading-3" style={{ color: 'var(--color-forest)', margin: '0 0 0.35rem 0' }}>
              Official Institutional Certificate Layout
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem' }}>
              Previewing: <strong style={{ color: 'var(--color-forest)' }}>{previewCert.title}</strong>
            </p>
          </div>

          <CertificateDocument 
            certificate={previewCert} 
            onVerifyClick={handleQuickVerify} 
          />
        </div>

        {/* USER'S OWN EARNED CERTIFICATES (DATABASE RECORDS) */}
        {user && (
          <div 
            className="card"
            style={{
              padding: '2.5rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '3.5rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 className="heading-3" style={{ color: 'var(--color-forest)', margin: 0 }}>
                  My Earned Certificates ({user.fullName})
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', margin: '0.25rem 0 0 0' }}>
                  Retrieved directly from verified database records.
                </p>
              </div>

              {setActiveTab && (
                <button
                  type="button"
                  onClick={() => setActiveTab('volunteer')}
                  className="btn btn-secondary btn-sm"
                >
                  View Volunteer Missions & Credits
                </button>
              )}
            </div>

            {userCerts.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                {userCerts.map((cert) => (
                  <div 
                    key={cert.id}
                    style={{
                      border: '1px solid #D8D0BE',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.5rem',
                      backgroundColor: '#FCFBF7',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest)', textTransform: 'uppercase' }}>
                          Verified
                        </span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)' }}>
                          {cert.issueDate}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                        {cert.title}
                      </h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
                        {cert.achievementDescription}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', fontFamily: 'monospace' }}>
                        ID: {cert.certificateId}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                      <button
                        type="button"
                        onClick={() => exportCertificatePDF(cert)}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <Download size={14} /> PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickVerify(cert.certificateId)}
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                      >
                        Verify Record
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)' }}>
                <Award size={36} color="var(--color-text-tertiary)" style={{ margin: '0 auto 0.75rem auto' }} />
                <h3 style={{ fontSize: '1.05rem', color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                  No certificates issued yet for this account
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', maxWidth: '480px', margin: '0 auto 1.25rem auto' }}>
                  Take the 10-question awareness quiz to immediately qualify for your Awareness Completion Certificate, or record verified volunteer hours.
                </p>
                {setActiveTab && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('quiz')}
                    className="btn btn-primary btn-sm"
                  >
                    Take the Awareness Quiz
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ADMIN REVOCATION CONTROL DESK (ONLY VISIBLE FOR AUTHORIZED ADMINS) */}
        {(role === 'platform_admin' || role === 'hospital_admin') && (
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid #E8A8A8',
              marginBottom: '3.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem', color: 'var(--color-status-danger)' }}>
              <Lock size={20} />
              <h2 className="heading-3" style={{ margin: 0, color: 'var(--color-forest)' }}>
                Administrator Governance: Certificate Revocation Registry
              </h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              Authorized administrators can audit and revoke certificates if volunteer evidence is retracted, fraudulent, or non-compliant with platform governance standards.
            </p>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-beige-border)', color: 'var(--color-text-tertiary)', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Certificate ID</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Recipient</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Issued</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 0.5rem' }}>Admin Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allCertificates.map((c) => (
                    <tr key={c.id} style={{ borderBottom: '1px solid var(--color-beige-border)' }}>
                      <td style={{ padding: '0.85rem 0.5rem', fontFamily: 'monospace', fontWeight: 600 }}>
                        {c.certificateId}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        {c.recipientName}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        {c.title}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        {c.issueDate}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        {c.isRevoked ? (
                          <span style={{ color: 'var(--color-status-danger)', fontWeight: 700, fontSize: '0.8rem' }}>
                            Revoked
                          </span>
                        ) : (
                          <span style={{ color: 'var(--color-status-success)', fontWeight: 600, fontSize: '0.8rem' }}>
                            Active
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 0.5rem' }}>
                        {c.isRevoked ? (
                          <button
                            type="button"
                            onClick={() => handleAdminReinstate(c.certificateId)}
                            className="btn btn-secondary btn-sm"
                            style={{ fontSize: '0.78rem', padding: '0.25rem 0.5rem' }}
                          >
                            Reinstate
                          </button>
                        ) : revokingCertId === c.certificateId ? (
                          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                            <input
                              type="text"
                              placeholder="Reason for revocation"
                              value={revocationReason}
                              onChange={(e) => setRevocationReason(e.target.value)}
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.78rem', borderRadius: '4px', border: '1px solid var(--color-beige-border)' }}
                            />
                            <button
                              type="button"
                              onClick={() => handleAdminRevoke(c.certificateId)}
                              className="btn btn-primary btn-sm"
                              style={{ backgroundColor: 'var(--color-status-danger)', borderColor: 'var(--color-status-danger)', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setRevokingCertId(null)}
                              className="btn btn-secondary btn-sm"
                              style={{ fontSize: '0.75rem', padding: '0.25rem 0.4rem' }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRevokingCertId(c.certificateId);
                              setRevocationReason('');
                            }}
                            className="btn btn-secondary btn-sm"
                            style={{ color: 'var(--color-status-danger)', fontSize: '0.78rem', padding: '0.25rem 0.5rem' }}
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
