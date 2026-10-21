import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, MissionSubmission, Certificate, CertificateCategory, Mission } from '../services/db';
import { QuizService } from '../services/quizService';
import { CertificateDocument } from '../components/CertificateDocument';
import { exportCertificatePDF } from '../services/certificatePdf';
import { 
  UserCheck, 
  Award, 
  Upload, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Plus, 
  ShieldCheck, 
  Camera,
  Calendar,
  Users,
  Target,
  Sparkles,
  Star,
  Info,
  ChevronRight,
  HelpCircle,
  FileText,
  Lock,
  Mail,
  User,
  AlertTriangle,
  LogOut,
  ArrowRight
} from 'lucide-react';

interface VolunteerPageProps {
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

export const VolunteerDashboard: React.FC<VolunteerPageProps> = ({ setActiveTab, openPledgeModal }) => {
  const { user, login, registerVolunteer, logout } = useAuth();

  // Authentication State for Volunteer Portal
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Registration Fields
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regState, setRegState] = useState('Telangana');
  const [regCity, setRegCity] = useState('Hyderabad');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [submissions, setSubmissions] = useState<MissionSubmission[]>(() => db.getSubmissions());
  const [missions] = useState<Mission[]>(() => db.getMissions());

  // Modal states
  const [showForm, setShowForm] = useState(false);
  const [selectedMissionId, setSelectedMissionId] = useState(missions[0]?.id || '');
  const [location, setLocation] = useState('');
  const [conductedDate, setConductedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendeeCount, setAttendeeCount] = useState<number | ''>(45);
  const [pledgesCollected, setPledgesCollected] = useState<number | ''>(10);
  const [notes, setNotes] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);

  // Certificate Preview Modal
  const [previewCategory, setPreviewCategory] = useState<CertificateCategory | null>(null);

  // Auth Handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await login(loginEmail, loginPassword);
      if (!res.success) {
        setAuthError(res.error || 'Invalid credentials.');
      } else {
        setSubmissions(db.getSubmissions());
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (regPassword !== regConfirmPassword) {
      setAuthError('Passwords do not match. Please re-enter.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await registerVolunteer({
        fullName: regFullName,
        email: regEmail,
        phone: regPhone,
        state: regState,
        city: regCity,
        password: regPassword
      });
      if (!res.success) {
        setAuthError(res.error || 'Failed to create volunteer account.');
      } else {
        setSubmissions(db.getSubmissions());
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during registration.');
    } finally {
      setAuthLoading(false);
    }
  };

  // User submissions & activities
  const mySubmissions = submissions.filter(s => s.volunteerId === (user?.id || ''));
  const approvedSubmissions = mySubmissions.filter(s => s.status === 'approved');
  const pendingSubmissions = mySubmissions.filter(s => s.status === 'pending');

  // Quiz credit records for this user
  const userQuizAttempts = user?.email ? QuizService.getAttemptsByUser(user.email) : [];
  const quizCredits = userQuizAttempts.reduce((acc, a) => acc + (a.creditsEarned || 0), 0);
  const missionCredits = approvedSubmissions.length * 20;
  const totalCredits = quizCredits + missionCredits;

  // Objective Certificate Eligibility
  const awarenessEligible = totalCredits >= 10 || userQuizAttempts.length > 0;
  const volunteerEligible = approvedSubmissions.length >= 1 || totalCredits >= 50;
  const contributionEligible = approvedSubmissions.length >= 3 || totalCredits >= 200;

  const awarenessPct = Math.min(100, Math.round(((totalCredits || (userQuizAttempts.length ? 10 : 0)) / 10) * 100));
  const volunteerPct = Math.min(100, Math.round((Math.max(approvedSubmissions.length * 50, totalCredits) / 50) * 100));
  const contributionPct = Math.min(100, Math.round((Math.max(approvedSubmissions.length * 67, totalCredits) / 200) * 100));

  // Badges Earned
  const badges: string[] = [];
  if (userQuizAttempts.length > 0) badges.push('Awareness Learner');
  if (userQuizAttempts.some(a => a.isHighScore)) badges.push('Knowledge Star');
  if (approvedSubmissions.length >= 1) badges.push('Community Advocate');
  if (totalCredits >= 100) badges.push('Active Champion');
  if (totalCredits >= 250) badges.push('Distinguished Leader');

  const handleCreateSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !notes.trim()) return;

    const mission = missions.find(m => m.id === selectedMissionId);
    db.createSubmission({
      volunteerId: user?.id || 'vol-demo-1',
      volunteerName: user?.fullName || 'Rohit K. Murthy',
      missionId: selectedMissionId,
      missionTitle: mission ? mission.title : 'Awareness Drive',
      location: location.trim(),
      conductedDate,
      attendeeCount: Number(attendeeCount) || 0,
      pledgesCollected: Number(pledgesCollected) || 0,
      notes: notes.trim(),
      evidenceUrls: ['/assets/frame-campaign.jpg']
    });

    setSubmissions(db.getSubmissions());
    setShowForm(false);
    setFormSuccess(true);
    setLocation('');
    setNotes('');
    setTimeout(() => setFormSuccess(false), 5000);
  };

  const handleDownloadCertificate = (category: CertificateCategory) => {
    const volunteerId = user?.id || 'vol-demo-1';
    const volunteerName = user?.fullName || 'Rohit K. Murthy';
    const existingCerts = db.getCertificatesForVolunteer(volunteerId);
    let cert = existingCerts.find(c => c.category === category);
    if (!cert) {
      cert = db.issueCertificate(volunteerId, volunteerName, category);
    }
    exportCertificatePDF(cert);
  };

  const getCertificateForCategory = (category: CertificateCategory): Certificate => {
    const volunteerId = user?.id || 'vol-demo-1';
    const volunteerName = user?.fullName || 'Rohit K. Murthy';
    const existingCerts = db.getCertificatesForVolunteer(volunteerId);
    const cert = existingCerts.find(c => c.category === category);
    if (cert) return cert;

    const titleMap: Record<CertificateCategory, string> = {
      awareness_completion: 'Awareness Completion Certificate',
      volunteer_participation: 'Volunteer Participation Certificate',
      outstanding_contribution: 'Outstanding Contribution Certificate'
    };
    const descMap: Record<CertificateCategory, string> = {
      awareness_completion: 'For successfully demonstrating foundational knowledge of Indian organ and tissue donation regulations (THOA 1994), brain-stem death protocols, and family awareness principles.',
      volunteer_participation: 'In recognition of verified active community participation, conducting grassroots awareness drives, and educating citizens on organ and stem cell donation.',
      outstanding_contribution: 'For exceptional leadership, sustained advocacy, and exemplary humanitarian contribution toward organ, tissue, and bone marrow awareness across India.'
    };

    return {
      id: `temp-${category}`,
      certificateId: `VC-${new Date().getFullYear()}-${category === 'awareness_completion' ? 'AWR' : category === 'volunteer_participation' ? 'VOL' : 'CTR'}-SAMPLE`,
      volunteerId,
      recipientName: volunteerName,
      category,
      title: titleMap[category],
      achievementDescription: descMap[category],
      issueDate: new Date().toISOString().split('T')[0],
      qrVerificationHash: `SAMPLE-${category.toUpperCase()}-VC-VERIFIED`,
      isRevoked: false,
      issuedBy: 'VitalConnect Awareness Governance Board'
    };
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Community Action & Recognition</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
              Volunteer Dashboard & Achievements
            </h1>
            <p className="subheading" style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
              Drive meaningful awareness, submit verified community activities, earn transparent credits, and unlock tiered achievement certificates.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          {!user || user.role !== 'volunteer' ? (
            /* VOLUNTEER AUTHENTICATION GATEWAY */
            <div style={{ maxWidth: '640px', margin: '0 auto' }}>
              <div 
                className="card"
                style={{
                  padding: '2.5rem 2rem',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-beige-border)',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                {/* Auth Tab Switcher */}
                <div style={{ display: 'flex', borderBottom: '2px solid var(--color-beige-border)', marginBottom: '2rem' }}>
                  <button
                    type="button"
                    onClick={() => { setAuthTab('signin'); setAuthError(null); }}
                    style={{
                      flex: 1,
                      padding: '0.85rem 1rem',
                      background: 'none',
                      border: 'none',
                      borderBottom: authTab === 'signin' ? '3px solid var(--color-forest)' : '3px solid transparent',
                      marginBottom: '-2px',
                      fontWeight: authTab === 'signin' ? 700 : 500,
                      color: authTab === 'signin' ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Sign In to Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthTab('register'); setAuthError(null); }}
                    style={{
                      flex: 1,
                      padding: '0.85rem 1rem',
                      background: 'none',
                      border: 'none',
                      borderBottom: authTab === 'register' ? '3px solid var(--color-forest)' : '3px solid transparent',
                      marginBottom: '-2px',
                      fontWeight: authTab === 'register' ? 700 : 500,
                      color: authTab === 'register' ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    Register as Volunteer
                  </button>
                </div>

                {/* Error Banner */}
                {authError && (
                  <div 
                    style={{
                      backgroundColor: 'var(--color-status-danger-bg)',
                      color: 'var(--color-status-danger)',
                      padding: '0.85rem 1rem',
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: '1.5rem',
                      fontSize: '0.88rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      border: '1px solid rgba(163, 58, 50, 0.2)'
                    }}
                  >
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>{authError}</span>
                  </div>
                )}

                {authTab === 'signin' ? (
                  <form onSubmit={handleLogin}>
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Mail size={14} /> Registered Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="e.g. rohit.murthy@vitalconnect.org"
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Lock size={14} /> Password
                      </label>
                      <input
                        type="password"
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="form-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', fontWeight: 700 }}
                    >
                      {authLoading ? 'Signing In...' : 'Sign In to Dashboard'}
                    </button>

                    {/* Demo Quick-Fill */}
                    <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-beige-border)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem' }}>
                        Testing with sample volunteer account?
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginEmail('rohit.murthy@vitalconnect.org');
                          setLoginPassword('Volunteer@123');
                        }}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.82rem' }}
                      >
                        Fill Demo Credentials (Rohit K. Murthy)
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleRegister}>
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <User size={14} /> Full Legal Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        placeholder="e.g. Priya Venkatesh"
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Mail size={14} /> Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="e.g. priya.v@example.com"
                        className="form-input"
                      />
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '0.25rem', display: 'block' }}>
                        Must be unique. Your verification certificates and activity records will be linked to this email.
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">State *</label>
                        <select
                          value={regState}
                          onChange={(e) => setRegState(e.target.value)}
                          className="form-select"
                        >
                          <option value="Telangana">Telangana</option>
                          <option value="Andhra Pradesh">Andhra Pradesh</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Kerala">Kerala</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="West Bengal">West Bengal</option>
                          <option value="Other State/UT">Other State/UT</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">City *</label>
                        <input
                          type="text"
                          required
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          placeholder="e.g. Hyderabad"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Mobile Phone (Optional)</label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="form-input"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Lock size={14} /> Password *
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Min 6 characters"
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Confirm Password *</label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={regConfirmPassword}
                          onChange={(e) => setRegConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="form-input"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', fontWeight: 700 }}
                    >
                      {authLoading ? 'Creating Account...' : 'Complete Volunteer Registration'}
                    </button>

                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '1rem', textAlign: 'center', lineHeight: 1.4 }}>
                      By registering, you confirm that you will conduct community awareness in adherence with the Transplantation of Human Organs and Tissues Act (THOTA 1994).
                    </div>
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* AUTHENTICATED VOLUNTEER DASHBOARD */
            <>
              {/* Authenticated Volunteer Profile Bar */}
              <div 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  flexWrap: 'wrap', 
                  gap: '1rem', 
                  marginBottom: '2rem', 
                  padding: '1.25rem 1.5rem', 
                  backgroundColor: '#FFFFFF', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--color-beige-border)' 
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div 
                    style={{ 
                      width: '3rem', 
                      height: '3rem', 
                      borderRadius: '50%', 
                      backgroundColor: 'var(--color-sage-soft)', 
                      color: 'var(--color-forest)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontWeight: 800, 
                      fontSize: '1.25rem' 
                    }}
                  >
                    {user.fullName.charAt(0)}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--color-forest)', fontSize: '1.1rem' }}>{user.fullName}</strong>
                      <span className={`badge ${user.status === 'suspended' ? 'badge-warning' : 'badge-success'}`}>
                        {user.status === 'suspended' ? 'Account Suspended' : user.status === 'pending' ? 'Pending Review' : 'Verified Volunteer'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                      {user.email} &bull; {user.city}, {user.state}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button 
                    type="button" 
                    onClick={logout} 
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>

              {/* Suspended Notice Banner */}
              {user.status === 'suspended' && (
                <div 
                  style={{
                    backgroundColor: 'var(--color-status-danger-bg)',
                    color: 'var(--color-status-danger)',
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '2rem',
                    border: '1px solid rgba(163, 58, 50, 0.25)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem'
                  }}
                >
                  <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 style={{ fontWeight: 700, margin: '0 0 0.25rem 0', fontSize: '1rem' }}>
                      Account Access Suspended
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>
                      Your volunteer account has been suspended by administration. Access to submit new activity documentation, claim credits, and download certificates is restricted. Please contact platform governance if you believe this is in error.
                    </p>
                  </div>
                </div>
              )}

              {/* Success Banner */}
              {formSuccess && (
                <div 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    backgroundColor: 'var(--color-status-success-bg)',
                    color: 'var(--color-status-success)',
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '2rem',
                    border: '1px solid rgba(74, 107, 91, 0.25)'
                  }}
                >
                  <CheckCircle2 size={20} />
                  <span>Activity submission recorded! Institutional reviewers will verify your documentation.</span>
                </div>
              )}

              {/* SECTION: HOW CREDITS WORK */}
              <div 
                className="card"
                style={{
                  padding: '2rem',
                  backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
              <Info size={22} color="var(--color-forest)" />
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: 0, fontSize: '1.4rem' }}>
                How Credits Work
              </h2>
            </div>

            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Credits track volunteer progress, unlock achievement badges, and determine certificate eligibility based on verified awareness activities. 
              <strong> Credits have no monetary value, cannot be exchanged for cash, and do not guarantee employment, medical priority, or official donor status.</strong>
            </p>

            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem'
              }}
            >
              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                  10 Credits
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.35rem' }}>
                  Awareness Quiz
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Awarded once per eligible attempt (daily limit) upon completing all 10 questions.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                  20 Credits
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.35rem' }}>
                  Awareness Activity
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Awarded after hospital reviewer verification of attendance sheets and photos.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                  30 Credits
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.35rem' }}>
                  Verified Campaign
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Participating in multi-day regional drives or hospital partner awareness campaigns.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                  20 Credits
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)', marginBottom: '0.35rem' }}>
                  Educational Mission
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                  Conducting an approved classroom, youth group, or workplace awareness talk.
                </p>
              </div>
            </div>
          </div>

          {/* DASHBOARD SUMMARY CARDS */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
              marginBottom: '2.5rem'
            }}
          >
            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Verified Credits
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-forest)', margin: '0.25rem 0' }}>
                {totalCredits}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                {quizCredits} quiz + {missionCredits} missions
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>
                Completed Activities
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-forest)', margin: '0.25rem 0' }}>
                {approvedSubmissions.length}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-status-success)', fontWeight: 600 }}>
                Approved by hospital reviewers
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>
                Pending Review
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-teal)', margin: '0.25rem 0' }}>
                {pendingSubmissions.length}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                Awaiting coordinator verification
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', fontWeight: 600, textTransform: 'uppercase' }}>
                Earned Badges
              </div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#B8860B', margin: '0.25rem 0' }}>
                {badges.length}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.25rem' }}>
                {badges.map(b => (
                  <span key={b} style={{ fontSize: '0.72rem', backgroundColor: 'var(--color-ivory-warm)', padding: '0.15rem 0.4rem', borderRadius: 'var(--radius-xs)', fontWeight: 600 }}>
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION: CERTIFICATE CATEGORIES & RECOGNITION */}
          <div 
            className="card"
            style={{
              padding: '2.25rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2.5rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: 0, fontSize: '1.4rem' }}>
                  Institutional Recognition Certificates
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                  Transparent recognition for verified humanitarian service. Download or print your verified certificate.
                </p>
              </div>
            </div>

            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1.5rem',
                marginTop: '1.5rem'
              }}
            >
              {/* Category 1: Awareness Completion */}
              <div 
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-forest)' }}>
                      Foundational
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)' }}>
                      Quiz / 10 Credits
                    </span>
                  </div>
                  <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem', fontSize: '1.15rem' }}>
                    Awareness Completion Certificate
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                    Conferred for completing the 10-question educational awareness quiz, understanding brain-stem death criteria, and learning organ donation facts.
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
                    Status: {awarenessEligible ? 'Eligible & Unlocked' : `Progress: ${totalCredits} / 10 credits (${awarenessPct}%)`}
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-beige-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                    <div style={{ width: `${awarenessEligible ? 100 : awarenessPct}%`, height: '100%', backgroundColor: 'var(--color-forest)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setPreviewCategory('awareness_completion')}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={!awarenessEligible}
                    onClick={() => handleDownloadCertificate('awareness_completion')}
                    className="btn btn-primary btn-sm"
                    style={{
                      flex: 1,
                      backgroundColor: awarenessEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      borderColor: awarenessEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      color: awarenessEligible ? '#FFFFFF' : 'var(--color-text-tertiary)',
                      cursor: awarenessEligible ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>

              {/* Category 2: Volunteer Participation */}
              <div 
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-teal)' }}>
                      Field Service
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-teal)', backgroundColor: 'var(--color-teal-soft)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)' }}>
                      1 Activity / 50 Credits
                    </span>
                  </div>
                  <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem', fontSize: '1.15rem' }}>
                    Volunteer Participation Certificate
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                    Conferred for conducting approved volunteer awareness missions, hospital information drives, and engaging citizens in informed family conversations.
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
                    Status: {volunteerEligible ? 'Eligible & Unlocked' : `Approved: ${approvedSubmissions.length}/1 mission (${volunteerPct}%)`}
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-beige-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                    <div style={{ width: `${volunteerEligible ? 100 : volunteerPct}%`, height: '100%', backgroundColor: 'var(--color-teal)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setPreviewCategory('volunteer_participation')}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={!volunteerEligible}
                    onClick={() => handleDownloadCertificate('volunteer_participation')}
                    className="btn btn-primary btn-sm"
                    style={{
                      flex: 1,
                      backgroundColor: volunteerEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      borderColor: volunteerEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      color: volunteerEligible ? '#FFFFFF' : 'var(--color-text-tertiary)',
                      cursor: volunteerEligible ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>

              {/* Category 3: Outstanding Contribution */}
              <div 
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--color-forest)' }}>
                      Distinguished Leadership
                    </span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)' }}>
                      3 Activities / 200 Credits
                    </span>
                  </div>
                  <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem', fontSize: '1.15rem' }}>
                    Outstanding Contribution Certificate
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                    Conferred for sustained leadership, organizing multi-session awareness campaigns, mobilizing donor pledges, and mentoring community chapters.
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginBottom: '0.5rem' }}>
                    Status: {contributionEligible ? 'Eligible & Unlocked' : `Approved: ${approvedSubmissions.length}/3 missions (${contributionPct}%)`}
                  </div>
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-beige-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '1.25rem' }}>
                    <div style={{ width: `${contributionEligible ? 100 : contributionPct}%`, height: '100%', backgroundColor: 'var(--color-forest)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setPreviewCategory('outstanding_contribution')}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={!contributionEligible}
                    onClick={() => handleDownloadCertificate('outstanding_contribution')}
                    className="btn btn-primary btn-sm"
                    style={{
                      flex: 1,
                      backgroundColor: contributionEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      borderColor: contributionEligible ? 'var(--color-forest)' : 'var(--color-beige-border)',
                      color: contributionEligible ? '#FFFFFF' : 'var(--color-text-tertiary)',
                      cursor: contributionEligible ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION: AVAILABLE MISSIONS & SUBMISSION ACTIONS */}
          <div 
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            <div>
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: 0, fontSize: '1.4rem' }}>
                Available Awareness Missions
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                Conduct educational activities and upload private documentation to claim credits.
              </p>
            </div>
            <button
              type="button"
              disabled={user?.status === 'suspended'}
              onClick={() => setShowForm(true)}
              className="btn btn-primary"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.4rem',
                opacity: user?.status === 'suspended' ? 0.6 : 1,
                cursor: user?.status === 'suspended' ? 'not-allowed' : 'pointer'
              }}
              title={user?.status === 'suspended' ? 'Submissions disabled for suspended accounts' : undefined}
            >
              <Plus size={16} /> Submit Completed Activity
            </button>
          </div>

          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
              marginBottom: '3rem'
            }}
          >
            {missions.map(m => (
              <div 
                key={m.id}
                className="card"
                style={{
                  padding: '1.75rem',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-beige-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="badge badge-forest" style={{ fontSize: '0.72rem' }}>
                      {m.category}
                    </span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-teal)' }}>
                      +{m.pointsCredit} Credits
                    </span>
                  </div>
                  <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem', fontSize: '1.15rem' }}>
                    {m.title}
                  </h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '1rem' }}>
                    {m.description}
                  </p>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', backgroundColor: 'var(--color-ivory-warm)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                    <div><strong>Target: </strong>{m.targetAudience}</div>
                    <div><strong>Required Proof: </strong>{m.requiredEvidence}</div>
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMissionId(m.id);
                      setShowForm(true);
                    }}
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', textAlign: 'center' }}
                  >
                    Submit Proof for this Mission
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* MY ACTIVITY SUBMISSIONS TABLE */}
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)'
            }}
          >
            <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
              My Activity Submissions & Verification History
            </h3>

            {mySubmissions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-tertiary)' }}>
                No activity submissions recorded yet. Select an awareness mission above to submit your proof!
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-beige-border)', color: 'var(--color-forest)' }}>
                      <th style={{ padding: '0.75rem' }}>Mission</th>
                      <th style={{ padding: '0.75rem' }}>Location</th>
                      <th style={{ padding: '0.75rem' }}>Date</th>
                      <th style={{ padding: '0.75rem' }}>Attendees</th>
                      <th style={{ padding: '0.75rem' }}>Status</th>
                      <th style={{ padding: '0.75rem' }}>Reviewer Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mySubmissions.map(sub => (
                      <tr key={sub.id} style={{ borderBottom: '1px solid var(--color-ivory-warm)' }}>
                        <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--color-forest)' }}>{sub.missionTitle}</td>
                        <td style={{ padding: '0.75rem' }}>{sub.location}</td>
                        <td style={{ padding: '0.75rem' }}>{sub.conductedDate}</td>
                        <td style={{ padding: '0.75rem' }}>{sub.attendeeCount} citizens</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span 
                            style={{
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              padding: '0.2rem 0.5rem',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: sub.status === 'approved' ? 'var(--color-status-success-bg)' : 'var(--color-ivory-warm)',
                              color: sub.status === 'approved' ? 'var(--color-status-success)' : 'var(--color-teal)'
                            }}
                          >
                            {sub.status === 'approved' ? '✓ Approved' : 'Pending Review'}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', color: 'var(--color-text-secondary)', fontSize: '0.82rem' }}>
                          {sub.reviewerFeedback || (sub.status === 'approved' ? 'Verified by partner coordinator.' : 'Under review.')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </>
        )}
        </div>
      </section>

      {/* MODAL: SUBMIT COMPLETED ACTIVITY */}
      {showForm && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(19, 36, 28, 0.75)',
            backdropFilter: 'blur(5px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            overflowY: 'auto'
          }}
        >
          <div 
            className="card"
            style={{
              width: '100%',
              maxWidth: '560px',
              backgroundColor: '#FFFDF9',
              padding: '2.25rem',
              borderRadius: 'var(--radius-lg)'
            }}
          >
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
              Submit Activity Evidence
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Upload details of your completed awareness drive. Certified transplant coordinators from regional partner hospitals review and verify submissions.
            </p>

            <form onSubmit={handleCreateSubmission} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Select Mission *</label>
                <select 
                  className="form-input"
                  value={selectedMissionId}
                  onChange={(e) => setSelectedMissionId(e.target.value)}
                >
                  {missions.map(m => (
                    <option key={m.id} value={m.id}>{m.title} ({m.category})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Venue / City *</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Osmania Medical College Auditorium, Hyderabad"
                  className="form-input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Date Conducted *</label>
                  <input 
                    type="date"
                    required
                    className="form-input"
                    value={conductedDate}
                    onChange={(e) => setConductedDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontWeight: 600 }}>Approx. Attendees</label>
                  <input 
                    type="number"
                    min="1"
                    className="form-input"
                    value={attendeeCount}
                    onChange={(e) => setAttendeeCount(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 600 }}>Summary & Observations *</label>
                <textarea 
                  required
                  rows={3}
                  placeholder="Summarize the questions raised by attendees, myths addressed, and family discussion outcomes."
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Submit for Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CERTIFICATE PREVIEW */}
      {previewCategory && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(19, 36, 28, 0.75)',
            backdropFilter: 'blur(5px)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            overflowY: 'auto'
          }}
        >
          <div 
            style={{
              width: '100%',
              maxWidth: '920px',
              backgroundColor: '#FFFFFF',
              padding: '1.75rem',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-xl)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-beige-border)', paddingBottom: '0.75rem' }}>
              <div>
                <h2 className="heading-3" style={{ margin: 0, color: 'var(--color-forest)' }}>
                  Certificate Design Preview
                </h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)' }}>
                  Institutional Landscape A4 Recognition Format
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCategory(null)}
                className="btn btn-secondary btn-sm"
              >
                Close Preview
              </button>
            </div>

            <CertificateDocument 
              certificate={getCertificateForCategory(previewCategory)}
              showActions={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};
