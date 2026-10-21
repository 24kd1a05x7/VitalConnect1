import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { db, MissionSubmission, Institution } from '../services/db';
import { 
  Building2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  FileText, 
  Eye, 
  MessageSquare,
  AlertCircle,
  Calendar,
  Users
} from 'lucide-react';

export const HospitalDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [submissions, setSubmissions] = useState<MissionSubmission[]>(() => db.getSubmissions());
  const [institutions, setInstitutions] = useState<Institution[]>(() => db.getInstitutions());
  const [selectedSub, setSelectedSub] = useState<MissionSubmission | null>(null);
  const [reviewerFeedback, setReviewerFeedback] = useState('Reviewed with verified attendance list. Presentation content adheres to THOTA standards.');
  const [decisionSuccess, setDecisionSuccess] = useState<string | null>(null);

  // Institution Registration Form Modal
  const [showInstForm, setShowInstForm] = useState(false);
  const [instName, setInstName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [instState, setInstState] = useState('Telangana');
  const [instCity, setInstCity] = useState('Hyderabad');
  const [nodalOfficer, setNodalOfficer] = useState('');
  const [instEmail, setInstEmail] = useState('');

  const pendingSubmissions = submissions.filter(s => s.status === 'pending');
  const reviewedSubmissions = submissions.filter(s => s.status !== 'pending');

  const handleDecision = (submissionId: string, status: 'approved' | 'rejected') => {
    const success = db.reviewSubmission(
      submissionId,
      status,
      user?.id || 'reviewer-apollo',
      user?.fullName || 'Dr. Ananya Sharma (Apollo Health City)',
      reviewerFeedback
    );

    if (success) {
      setSubmissions(db.getSubmissions());
      setSelectedSub(null);
      setDecisionSuccess(`Submission ${status === 'approved' ? 'Approved & Credited' : 'Returned for Revisions'}!`);
      setTimeout(() => setDecisionSuccess(null), 3500);
    }
  };

  const handleRegisterInstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim() || !regNo.trim()) return;

    db.registerInstitution({
      name: instName.trim(),
      officialRegistrationNo: regNo.trim(),
      state: instState,
      city: instCity.trim(),
      contactEmail: instEmail.trim(),
      nodalOfficerName: nodalOfficer.trim()
    });

    setInstitutions(db.getInstitutions());
    setShowInstForm(false);
    setDecisionSuccess('Institution registration submitted for National Admin approval.');
    setTimeout(() => setDecisionSuccess(null), 3500);
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '2.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-teal">{t.dashboards.hospital.title}</span>
              <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.2rem' }}>
                {user?.fullName || 'Dr. Ananya Sharma'}
              </h1>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                {user?.institutionName || "Apollo Health City / Nizam's Institute of Medical Sciences (NIMS)"}
              </p>
            </div>

            <button
              onClick={() => setShowInstForm(true)}
              className="btn btn-secondary btn-sm"
            >
              <Building2 size={16} /> Register New Partner Hospital
            </button>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.5rem' }}>
        {decisionSuccess && (
          <div 
            style={{
              backgroundColor: 'var(--color-status-success-bg)',
              color: 'var(--color-status-success)',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              border: '1px solid var(--color-status-success)'
            }}
          >
            <CheckCircle2 size={20} />
            <span>{decisionSuccess}</span>
          </div>
        )}

        {/* Pending Submissions Queue */}
        <div className="card" style={{ marginBottom: '3rem', padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Clock size={22} color="var(--color-teal)" />
              <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                {t.dashboards.hospital.pendingReview} ({pendingSubmissions.length})
              </h2>
            </div>
            <span className="badge badge-teal">Authorized Clinical Reviewer Desk</span>
          </div>

          {pendingSubmissions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingSubmissions.map((sub) => (
                <div 
                  key={sub.id} 
                  style={{
                    border: '1px solid var(--color-beige-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1.25rem',
                    backgroundColor: 'var(--color-ivory-warm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                      <span className="badge badge-forest">{sub.missionTitle}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-text-tertiary)' }}>{sub.conductedDate}</span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-forest)' }}>
                      Volunteer: {sub.volunteerName}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                      Location: {sub.location} • Attendees: {sub.attendeeCount} • Pledges: {sub.pledgesCollected}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedSub(sub);
                      setReviewerFeedback('Event evidence verified. Educational messaging aligns with THOTA guidelines.');
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    <Eye size={15} /> Review Evidence & Decide
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
              <CheckCircle2 size={32} color="var(--color-status-success)" style={{ margin: '0 auto 0.5rem auto' }} />
              <div>All assigned volunteer submissions have been evaluated. No pending reviews in queue.</div>
            </div>
          )}
        </div>

        {/* Review Decision Modal */}
        {selectedSub && (
          <div 
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(19, 36, 28, 0.75)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              overflowY: 'auto'
            }}
          >
            <div 
              className="card"
              style={{
                width: '100%',
                maxWidth: '680px',
                maxHeight: '90vh',
                overflowY: 'auto',
                backgroundColor: '#FFFFFF',
                padding: '2rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                  Institutional Review & Verification
                </h2>
                <button
                  onClick={() => setSelectedSub(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Close
                </button>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div><strong>Volunteer:</strong> {selectedSub.volunteerName}</div>
                  <div><strong>Campaign:</strong> {selectedSub.missionTitle}</div>
                  <div><strong>Venue:</strong> {selectedSub.location}</div>
                  <div><strong>Date:</strong> {selectedSub.conductedDate}</div>
                  <div><strong>Attendees:</strong> {selectedSub.attendeeCount}</div>
                  <div><strong>Pledges Recorded:</strong> {selectedSub.pledgesCollected}</div>
                </div>
                <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '0.75rem' }}>
                  <strong>Volunteer Notes:</strong>
                  <p style={{ marginTop: '0.25rem', color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                    "{selectedSub.notes}"
                  </p>
                </div>
              </div>

              {/* Private Evidence Preview */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                  Uploaded Private Photographic / Document Evidence:
                </div>
                <div style={{ height: '200px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--color-beige-border)' }}>
                  <img
                    src="/assets/frame-campaign.jpg"
                    alt="Uploaded campaign evidence"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '0.3rem' }}>
                  Geo-tagged & timestamped image verified from Osmania University Auditorium.
                </div>
              </div>

              {/* Reviewer Feedback Form */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">{t.dashboards.hospital.reviewerNotes} *</label>
                <textarea
                  rows={3}
                  className="form-textarea"
                  value={reviewerFeedback}
                  onChange={(e) => setReviewerFeedback(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => handleDecision(selectedSub.id, 'approved')}
                  className="btn btn-primary"
                  style={{ flexGrow: 1 }}
                >
                  <CheckCircle2 size={16} /> {t.dashboards.hospital.approveBtn}
                </button>
                <button
                  onClick={() => handleDecision(selectedSub.id, 'rejected')}
                  className="btn btn-secondary"
                  style={{ color: 'var(--color-status-danger)' }}
                >
                  <XCircle size={16} /> {t.dashboards.hospital.rejectBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reviewed Submissions History */}
        <div className="card" style={{ padding: '2rem' }}>
          <h2 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
            {t.dashboards.hospital.reviewedHistory}
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-beige-border)', color: 'var(--color-text-tertiary)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Volunteer</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Campaign</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Location</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Decision</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Reviewer & Clinical Notes</th>
                </tr>
              </thead>
              <tbody>
                {reviewedSubmissions.map((sub) => (
                  <tr key={sub.id} style={{ borderBottom: '1px solid var(--color-beige-border)' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 600 }}>
                      {sub.volunteerName}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {sub.missionTitle}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                      {sub.location}
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {sub.status === 'approved' ? (
                        <span className="badge badge-success">Approved</span>
                      ) : (
                        <span className="badge badge-warning">Clarification Requested</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                      <div>"{sub.reviewerFeedback}"</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', marginTop: '0.2rem' }}>
                        {sub.reviewerName} • {sub.reviewedAt ? new Date(sub.reviewedAt).toLocaleDateString() : ''}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Hospital Registration Modal */}
      {showInstForm && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(19, 36, 28, 0.75)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            overflowY: 'auto'
          }}
        >
          <div 
            className="card"
            style={{
              width: '100%',
              maxWidth: '600px',
              backgroundColor: '#FFFFFF',
              padding: '2rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                Register Hospital / Institution
              </h2>
              <button onClick={() => setShowInstForm(false)} className="btn btn-secondary btn-sm">
                Cancel
              </button>
            </div>

            <form onSubmit={handleRegisterInstitution}>
              <div className="form-group">
                <label className="form-label">Hospital / Medical Center Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Yashoda Hospitals, Somajiguda"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">THOTA Registration / License Number *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. TS-YASHODA-THOTA-8821"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={instState}
                    onChange={(e) => setInstState(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={instCity}
                    onChange={(e) => setInstCity(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Designated Nodal Officer / Coordinator Name *</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Dr. Ramesh Chander (Transplant Coordinator)"
                  value={nodalOfficer}
                  onChange={(e) => setNodalOfficer(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Institution Email *</label>
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="transplant@yashodamail.com"
                  value={instEmail}
                  onChange={(e) => setInstEmail(e.target.value)}
                />
              </div>

              <div className="disclaimer-banner" style={{ marginBottom: '1.25rem', fontSize: '0.82rem' }}>
                <ShieldCheck size={18} style={{ flexShrink: 0 }} />
                <span>Registrations require validation by VitalConnect administrators against the state transplant directorate database before review access is granted.</span>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                Submit Institutional Verification Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
