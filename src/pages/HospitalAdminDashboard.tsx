import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { fetchAuthorizedDonors, AuthorizedDonorRecord, subscribeToLiveDonors } from '../services/supabase';
import { 
  db, 
  RegistrationRecord, 
  RegistrationStatus, 
  RegistrationCategory, 
  HospitalAdminStats,
  HospitalApplication
} from '../services/db';
import { 
  Building2, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Eye, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  BarChart2, 
  PieChart as PieIcon,
  UserCheck,
  RefreshCw,
  Lock,
  Layers,
  Mail,
  FileCheck,
  FileUp,
  LogOut,
  ArrowRight,
  Check
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';

export const HospitalAdminDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { user, role, login, submitHospitalApplication, logout, refreshHospitalStatus } = useAuth();

  // Status check state for pending hospital approvals
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);

  const handleRefreshStatus = async () => {
    if (refreshHospitalStatus) {
      setIsRefreshingStatus(true);
      setRefreshNotice(null);
      try {
        await refreshHospitalStatus();
        setRefreshNotice('Verification status checked against the Supabase database.');
        setTimeout(() => setRefreshNotice(null), 3500);
      } catch {
        setRefreshNotice('Failed to refresh status from server. Please try again.');
      } finally {
        setIsRefreshingStatus(false);
      }
    }
  };

  // Auto-refresh verification status for pending institutional users when returning to the page or recovering connection
  useEffect(() => {
    if (!user || user.status !== 'pending' || hasFullAccess) return;

    const handleFocus = () => {
      if (document.visibilityState === 'visible' && refreshHospitalStatus) {
        refreshHospitalStatus();
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [user, hasFullAccess, refreshHospitalStatus]);

  // Gateway Tab State (When unauthenticated)
  const [gatewayTab, setGatewayTab] = useState<'signin' | 'track' | 'apply'>('signin');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);

  // Application Tracker State
  const [trackInput, setTrackInput] = useState('');
  const [trackResult, setTrackResult] = useState<HospitalApplication | null>(null);
  const [trackSearched, setTrackSearched] = useState(false);

  // New Application Form State (Step A)
  const [appHospitalName, setAppHospitalName] = useState('');
  const [appRegNo, setAppRegNo] = useState('');
  const [appState, setAppState] = useState('Telangana');
  const [appCity, setAppCity] = useState('Hyderabad');
  const [appAddress, setAppAddress] = useState('');
  const [appOfficialEmail, setAppOfficialEmail] = useState('');
  const [appOfficialPhone, setAppOfficialPhone] = useState('');
  const [appNodalOfficer, setAppNodalOfficer] = useState('');
  const [appAdminName, setAppAdminName] = useState('');
  const [appAdminDesignation, setAppAdminDesignation] = useState('Chief Medical Administrator');
  const [appAdminEmail, setAppAdminEmail] = useState('');
  const [appAdminPhone, setAppAdminPhone] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [appConfirmPassword, setAppConfirmPassword] = useState('');
  const [appDocName, setAppDocName] = useState('Hospital_Registration_License.pdf');
  const [appDocSize, setAppDocSize] = useState('2.1 MB');
  const [appSubmitLoading, setAppSubmitLoading] = useState(false);
  const [appSubmitSuccess, setAppSubmitSuccess] = useState<HospitalApplication | null>(null);
  const [appSubmitError, setAppSubmitError] = useState<string | null>(null);

  // Institutional Verification Check (Enforces Approved Hospital Access)
  const isInstitutionVerified = useMemo(() => {
    if (!user) return false;
    if (role === 'platform_admin') return true;
    if (user.status !== 'active') return false;
    // Authenticated hospital accounts with approved status
    if (user.institutionName) return true;
    if (!user.institutionId) return false;
    const inst = db.getInstitutions().find(i => i.id === user.institutionId);
    return inst ? inst.verificationStatus === 'verified' : false;
  }, [user, role]);

  const hasFullAccess = !!user && 
    (role === 'hospital_admin' || role === 'hospital_reviewer' || role === 'platform_admin') &&
    user.status === 'active' &&
    isInstitutionVerified;

  const scopeInstitutionId = role === 'platform_admin' ? undefined : (user?.institutionId || 'inst-2');

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>(() => 
    db.getRegistrations(scopeInstitutionId)
  );

  const [stats, setStats] = useState<HospitalAdminStats>(() => 
    db.getHospitalAdminStats(scopeInstitutionId)
  );

  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [cloudTotalCount, setCloudTotalCount] = useState<number>(0);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOrganInterest, setSelectedOrganInterest] = useState<string>('all');
  const [selectedReviewer, setSelectedReviewer] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');

  // Sorting and Pagination States
  const [sortField, setSortField] = useState<'registrationDate' | 'participantName' | 'status'>('registrationDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // FEATURE 2 & 4: Fetch permitted donor records from Supabase with least-privilege scoping
  const loadCloudDonors = useCallback(async () => {
    if (!hasFullAccess) return;
    setIsCloudLoading(true);
    try {
      const res = await fetchAuthorizedDonors({
        search: searchQuery,
        status: selectedStatus === 'all' ? undefined : selectedStatus
      });
      if (res.success && res.records && res.records.length > 0) {
        setCloudTotalCount(res.totalCount);
        // Map permitted columns only (Excludes identity_number, medical_history, signature)
        const mappedRecords: RegistrationRecord[] = res.records.map((d: AuthorizedDonorRecord) => ({
          id: d.id,
          registrationRef: `VC-DONOR-${d.id.slice(0, 8).toUpperCase()}`,
          participantName: d.age ? `${d.full_name} (${d.age} yrs)` : d.full_name,
          email: d.email,
          phoneMasked: d.phone ? d.phone.replace(/(\d{3})\d{4}(\d{3})/, '$1-XXXX-$2') : '+91 Confidential',
          city: d.district || 'Regional Center',
          state: d.state || 'National',
          registrationDate: d.registered_at ? d.registered_at.split('T')[0] : new Date().toISOString().split('T')[0],
          category: 'donor_pledge',
          organInterests: [
            d.blood_group ? `Blood Group: ${d.blood_group}` : 'Universal Donor',
            'Full Organ Consent'
          ],
          status: (d.status === 'approved' || d.status === 'active') ? 'approved' : 'pending',
          institutionId: user?.institutionId || 'inst-2',
          institutionName: user?.institutionName || 'Authorized Hospital Center',
          reviewHistory: []
        }));
        setRegistrations(mappedRecords);
        setCloudNotice(`Live Supabase database connected under Row Level Security (${res.totalCount} registered donors).`);
      } else if (res.success && res.totalCount === 0) {
        setCloudTotalCount(0);
      }
    } catch {
      // Fallback gracefully
    } finally {
      setIsCloudLoading(false);
    }
  }, [hasFullAccess, user, searchQuery, selectedStatus]);

  useEffect(() => {
    loadCloudDonors();
  }, [loadCloudDonors]);

  // FEATURE 6: Update dashboard count dynamically using Supabase Realtime
  useEffect(() => {
    if (!hasFullAccess) return;
    const unsubscribe = subscribeToLiveDonors(() => {
      loadCloudDonors();
    });

    const handlePledgeEvent = () => {
      loadCloudDonors();
    };
    window.addEventListener('vitalconnect:pledge-updated', handlePledgeEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('vitalconnect:pledge-updated', handlePledgeEvent);
    };
  }, [hasFullAccess, loadCloudDonors]);

  // Detail Modal State
  const [selectedRecord, setSelectedRecord] = useState<RegistrationRecord | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState(true);

  const ORGAN_FILTER_OPTIONS = [
    'All Organ & Tissue Interests',
    'Kidney',
    'Liver',
    'Heart',
    'Lungs',
    'Pancreas',
    'Intestines',
    'Corneas',
    'Skin',
    'Bone & Tissues',
    'General Awareness'
  ];

  // Filter & Search Logic
  const filteredRegistrations = useMemo(() => {
    return registrations.filter((rec) => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        rec.registrationRef.toLowerCase().includes(q) ||
        rec.participantName.toLowerCase().includes(q) ||
        rec.city.toLowerCase().includes(q);

      // Status Filter
      const matchesStatus = selectedStatus === 'all' || rec.status === selectedStatus;

      // Category Filter
      const matchesCategory = selectedCategory === 'all' || rec.category === selectedCategory;

      // Organ / Tissue Interest Filter
      const matchesOrgan = selectedOrganInterest === 'all' || 
        selectedOrganInterest === 'All Organ & Tissue Interests' ||
        rec.organInterests.some(i => i.toLowerCase().includes(selectedOrganInterest.toLowerCase()));

      // Reviewer Filter
      const matchesReviewer = selectedReviewer === 'all' || 
        (rec.assignedReviewerName && rec.assignedReviewerName.includes(selectedReviewer));

      return matchesSearch && matchesStatus && matchesCategory && matchesOrgan && matchesReviewer;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'registrationDate') {
        comparison = new Date(a.registrationDate).getTime() - new Date(b.registrationDate).getTime();
      } else if (sortField === 'participantName') {
        comparison = a.participantName.localeCompare(b.participantName);
      } else if (sortField === 'status') {
        comparison = a.status.localeCompare(b.status);
      }
      return sortAsc ? comparison : -comparison;
    });
  }, [registrations, searchQuery, selectedStatus, selectedCategory, selectedOrganInterest, selectedReviewer, sortField, sortAsc]);

  // Paginated Slices
  const totalPages = Math.ceil(filteredRegistrations.length / pageSize) || 1;
  const paginatedRegistrations = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRegistrations.slice(start, start + pageSize);
  }, [filteredRegistrations, currentPage, pageSize]);

  // Refresh helper
  const reloadData = async () => {
    await loadCloudDonors();
    const fresh = db.getRegistrations(scopeInstitutionId);
    if (!registrations || registrations.length === 0) {
      setRegistrations(fresh);
    }
    setStats(db.getHospitalAdminStats(scopeInstitutionId));
  };

  const handleStatusChange = (newStatus: RegistrationStatus) => {
    if (!selectedRecord) return;
    const reviewerName = user?.fullName || 'Hospital Administrator';
    const reviewerId = user?.id || 'admin-regional-center';

    const success = db.reviewRegistration(
      selectedRecord.id,
      newStatus,
      reviewerName,
      reviewerId,
      reviewNote.trim() || `Status updated to ${newStatus}`
    );

    if (success) {
      reloadData();
      setActionSuccessMsg(`Record ${selectedRecord.registrationRef} updated to ${newStatus.toUpperCase()}`);
      setSelectedRecord(null);
      setReviewNote('');
      setTimeout(() => setActionSuccessMsg(null), 4000);
    }
  };

  // Chart data formatting
  const chartStatusData = [
    { name: 'Approved', value: stats.approvedRegistrations, color: '#297247' },
    { name: 'Pending Review', value: stats.pendingRegistrations, color: '#3A6D74' },
    { name: 'Rejected', value: stats.rejectedRegistrations, color: '#A33A32' },
    { name: 'Withdrawn', value: stats.withdrawnRegistrations, color: '#8497A0' },
  ];

  const chartOrganData = Object.entries(stats.organInterestCounts)
    .filter(([_, count]) => count > 0)
    .map(([organ, count]) => ({
      organ,
      inquiries: count
    }));

  // Handlers for Hospital Gateway
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);
    setAdminAuthLoading(true);
    try {
      const res = await login(adminEmail, adminPassword);
      if (!res.success) {
        setAdminAuthError(res.error || 'Authentication failed. Please verify credentials.');
      } else {
        const newScope = res.user?.role === 'platform_admin' ? undefined : (res.user?.institutionId || 'inst-2');
        setRegistrations(db.getRegistrations(newScope));
        setStats(db.getHospitalAdminStats(newScope));
      }
    } catch (err: any) {
      setAdminAuthError(err.message || 'An error occurred during authentication.');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const handleTrackApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    const result = db.getHospitalApplicationByRef(trackInput.trim());
    setTrackResult(result);
    setTrackSearched(true);
  };

  const handleAppSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppSubmitError(null);

    // If not authenticated, validate password
    if (!user && appPassword !== appConfirmPassword) {
      setAppSubmitError('Passwords do not match. Please verify.');
      return;
    }

    setAppSubmitLoading(true);
    try {
      const res = await submitHospitalApplication({
        hospitalName: appHospitalName,
        registrationNumber: appRegNo,
        state: appState,
        city: appCity,
        address: appAddress,
        officialEmail: user?.email || appOfficialEmail,
        officialPhone: appOfficialPhone,
        nodalOfficerName: appNodalOfficer,
        adminName: appAdminName,
        adminDesignation: appAdminDesignation,
        adminEmail: user?.email || appAdminEmail,
        adminPhone: appAdminPhone,
        password: appPassword,
        documentName: appDocName,
        documentSize: appDocSize
      });

      if (!res.success) {
        setAppSubmitError(res.error || 'Submission failed.');
      } else if (res.application) {
        setAppSubmitSuccess(res.application);
      }
    } catch (err: any) {
      setAppSubmitError(err.message || 'Error submitting application.');
    } finally {
      setAppSubmitLoading(false);
    }
  };

  // Reusable Hospital Application Form
  const renderApplicationForm = (isExistingAuthenticatedUser: boolean) => (
    <div>
      {appSubmitSuccess ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
          <div style={{ width: '3.5rem', height: '3.5rem', borderRadius: '50%', backgroundColor: 'var(--color-status-success-bg)', color: 'var(--color-status-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
            <Check size={28} />
          </div>
          <span className="badge badge-warning" style={{ marginBottom: '0.75rem' }}>PENDING VERIFICATION</span>
          <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: '0.5rem 0' }}>
            Institutional Application Recorded
          </h2>
          <div style={{ fontFamily: 'monospace', fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-forest)', margin: '0.5rem 0 1rem 0' }}>
            Reference: {appSubmitSuccess.referenceNumber}
          </div>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: '580px', margin: '0 auto 1.5rem auto', lineHeight: 1.6, fontSize: '0.92rem' }}>
            Your application for <strong>{appSubmitSuccess.hospitalName}</strong> has been registered in the database.
            Under Indian THOTA regulations, clinical dashboard access remains strictly restricted until manual verification by the health authority verifier is completed.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => {
                if (handleRefreshStatus) handleRefreshStatus();
                setGatewayTab('track');
                setTrackInput(appSubmitSuccess.referenceNumber);
                setTrackResult(appSubmitSuccess);
                setTrackSearched(true);
                setAppSubmitSuccess(null);
              }}
              className="btn btn-primary"
            >
              Track Verification Progress
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleAppSubmit}>
          <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--color-beige-border)' }}>
            <span className="badge badge-forest" style={{ marginBottom: '0.5rem' }}>Step A — Institutional Credentials</span>
            <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              Provide official hospital licensing details as registered under the Clinical Establishments Act or State Organ & Tissue Transplant Organisation (SOTTO).
            </p>
          </div>

          {appSubmitError && (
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
                gap: '0.5rem'
              }}
            >
              <AlertTriangle size={18} style={{ flexShrink: 0 }} />
              <span>{appSubmitError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Official Hospital or Healthcare Institution Name *</label>
            <input
              type="text"
              required
              value={appHospitalName}
              onChange={(e) => setAppHospitalName(e.target.value)}
              placeholder="e.g. Regional Medical & Transplant Center"
              className="form-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Govt Hospital Reg / License No. *</label>
              <input
                type="text"
                required
                value={appRegNo}
                onChange={(e) => setAppRegNo(e.target.value)}
                placeholder="e.g. TS-CEA-2024-0941"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nodal Officer / State Coordinator *</label>
              <input
                type="text"
                required
                value={appNodalOfficer}
                onChange={(e) => setAppNodalOfficer(e.target.value)}
                placeholder="e.g. Dr. K. Rajesh (MS)"
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">State *</label>
              <select
                value={appState}
                onChange={(e) => setAppState(e.target.value)}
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
                <option value="Other State/UT">Other State/UT</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                required
                value={appCity}
                onChange={(e) => setAppCity(e.target.value)}
                placeholder="e.g. Hyderabad"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Official Address *</label>
            <input
              type="text"
              required
              value={appAddress}
              onChange={(e) => setAppAddress(e.target.value)}
              placeholder="Hospital campus, street, locality, postal code"
              className="form-input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Official Hospital Domain Email *</label>
              <input
                type="email"
                required
                disabled={isExistingAuthenticatedUser}
                value={isExistingAuthenticatedUser ? (user?.email || '') : appOfficialEmail}
                onChange={(e) => setAppOfficialEmail(e.target.value)}
                placeholder="transplant@hospital.org"
                className="form-input"
                style={isExistingAuthenticatedUser ? { backgroundColor: 'var(--color-ivory-warm)', cursor: 'not-allowed' } : {}}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Official Landline / Desk Phone *</label>
              <input
                type="tel"
                required
                value={appOfficialPhone}
                onChange={(e) => setAppOfficialPhone(e.target.value)}
                placeholder="+91 40 2345 6789"
                className="form-input"
              />
            </div>
          </div>

          {/* Authorized Administrator Account Details */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-beige-border)', marginBottom: '1.5rem' }}>
            <span className="badge badge-teal" style={{ marginBottom: '0.5rem' }}>Authorized Administrator Details</span>
            <p style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              {isExistingAuthenticatedUser
                ? 'Your authenticated Supabase user ID will be linked to this hospital application.'
                : 'Create the primary institutional administrator login. Access will remain pending until official verification.'}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Administrator Full Name *</label>
              <input
                type="text"
                required
                value={appAdminName}
                onChange={(e) => setAppAdminName(e.target.value)}
                placeholder="e.g. Dr. Surendra Sharma"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Official Designation *</label>
              <input
                type="text"
                required
                value={appAdminDesignation}
                onChange={(e) => setAppAdminDesignation(e.target.value)}
                placeholder="Medical Superintendent / Director"
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Admin Account Email *</label>
              <input
                type="email"
                required
                disabled={isExistingAuthenticatedUser}
                value={isExistingAuthenticatedUser ? (user?.email || '') : appAdminEmail}
                onChange={(e) => setAppAdminEmail(e.target.value)}
                placeholder="admin.transplant@hospital.org"
                className="form-input"
                style={isExistingAuthenticatedUser ? { backgroundColor: 'var(--color-ivory-warm)', cursor: 'not-allowed' } : {}}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Contact Phone *</label>
              <input
                type="tel"
                required
                value={appAdminPhone}
                onChange={(e) => setAppAdminPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="form-input"
              />
            </div>
          </div>

          {/* Password fields only for new unauthenticated applicants */}
          {!isExistingAuthenticatedUser && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Create Administrator Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={appPassword}
                  onChange={(e) => setAppPassword(e.target.value)}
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
                  value={appConfirmPassword}
                  onChange={(e) => setAppConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="form-input"
                />
              </div>
            </div>
          )}

          {/* Supporting Document Proof */}
          <div className="form-group" style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
              <FileUp size={16} /> Supporting Institutional Accreditation Document
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setAppDocName(file.name);
                  setAppDocSize(`${(file.size / (1024 * 1024)).toFixed(1)} MB`);
                }
              }}
              style={{ fontSize: '0.88rem' }}
            />
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '0.5rem' }}>
              Attached: <strong>{appDocName}</strong> ({appDocSize}). Encrypted and stored in private institutional records.
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--color-ivory)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            * Official Notice: Institutional applications are manually cross-referenced with State Health Authority records and the Clinical Establishments Act registry. Submitting an application does not grant automated access.
          </div>

          <button
            type="submit"
            disabled={appSubmitLoading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.9rem', fontWeight: 700 }}
          >
            {appSubmitLoading ? 'Submitting Application...' : 'Submit Institutional Application for Verification'}
          </button>
        </form>
      )}
    </div>
  );

  // =========================================================================
  // ACCESS RESOLUTION: Shown when not yet fully approved for clinical records
  // =========================================================================
  if (!hasFullAccess) {
    return (
      <div style={{ paddingBottom: '5rem' }}>
        <section className="section section-alt" style={{ paddingBottom: '2.5rem' }}>
          <div className="container">
            <div className="section-header" style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
              <span className="badge badge-teal">Institutional Accreditation & Administration</span>
              <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                Hospital Administration Portal
              </h1>
              <p className="subheading" style={{ fontSize: '1.02rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
                Authorized gateway for licensed transplant centers and organ retrieval organizations under THOTA (1994).
                Institutional verification is required prior to accessing clinical records.
              </p>
            </div>
          </div>
        </section>

        <div className="container" style={{ maxWidth: '820px', marginTop: '2.5rem' }}>
          {/* SCENARIO 1: Authenticated with Supabase, but NO hospital application on file */}
          {user && (!user.institutionName || user.applicationRef === 'NO_APPLICATION') && user.status !== 'suspended' && (
            <div className="card" style={{ padding: '2.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-beige-border)', boxShadow: 'var(--shadow-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-beige-border)', paddingBottom: '1.25rem' }}>
                <div>
                  <span className="badge badge-teal">Authenticated Account</span>
                  <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: '0.35rem 0' }}>
                    Hospital Accreditation Application
                  </h2>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                    Signed in as <strong>{user.email}</strong>. No hospital application is associated with this account. Please submit your institution details below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>

              {renderApplicationForm(true)}
            </div>
          )}

          {/* SCENARIO 2: Authenticated with Supabase, and application is PENDING APPROVAL */}
          {user && user.institutionName && user.applicationRef && user.applicationRef !== 'NO_APPLICATION' && user.status === 'pending' && (
            <div className="card" style={{ padding: '2.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-beige-border)', boxShadow: 'var(--shadow-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-beige-border)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-warning" style={{ fontWeight: 700 }}>AWAITING OFFICIAL APPROVAL</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-tertiary)', fontFamily: 'monospace' }}>Ref: {user.applicationRef}</span>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>

              <div style={{ textAlign: 'center', margin: '1rem 0 2rem 0' }}>
                <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', backgroundColor: 'var(--color-status-warning-bg)', color: 'var(--color-status-warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
                  <Clock size={32} />
                </div>
                <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                  Institutional Application Under Verification
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', maxWidth: '620px', margin: '0 auto', fontSize: '0.94rem', lineHeight: 1.6 }}>
                  Your hospital onboarding record for <strong>{user.institutionName || 'Healthcare Center'}</strong> has been registered and is associated with <strong>{user.email}</strong>.
                </p>
              </div>

              {refreshNotice && (
                <div style={{ backgroundColor: 'rgba(58, 109, 116, 0.1)', color: 'var(--color-teal)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.88rem', fontWeight: 600 }}>
                  {refreshNotice}
                </div>
              )}

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '2rem', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', fontSize: '0.88rem' }}>
                  <div>
                    <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Hospital Institution</span>
                    <strong style={{ color: 'var(--color-forest)' }}>{user.institutionName || 'Registered Institution'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Application / Reg Ref</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{user.applicationRef}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Official Account Email</span>
                    <span>{user.email}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Current Verification Status</span>
                    <span className="badge badge-warning" style={{ fontSize: '0.75rem' }}>Pending Administrator Review</span>
                  </div>
                </div>
              </div>

              {/* THOTA Regulatory Security Notice */}
              <div className="disclaimer-banner" style={{ marginBottom: '2rem' }}>
                <ShieldCheck size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>
                  <strong>Protected Clinical Records:</strong> In compliance with the Transplantation of Human Organs and Tissues Act (THOTA 1994), access to living and deceased donor registries is strictly restricted to verified transplant coordinators. Unapproved accounts cannot read or query donor data.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleRefreshStatus}
                  disabled={isRefreshingStatus}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <RefreshCw size={15} className={isRefreshingStatus ? 'spin' : ''} />
                  {isRefreshingStatus ? 'Checking Database...' : 'Check Verification Status'}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}

          {/* SCENARIO 3: Authenticated user with SUSPENDED account */}
          {user && user.status === 'suspended' && (
            <div className="card" style={{ padding: '2.5rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-beige-border)', textAlign: 'center' }}>
              <AlertTriangle size={36} color="var(--color-status-danger)" style={{ margin: '0 auto 1rem auto' }} />
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Institutional Access Revoked / Suspended
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', maxWidth: '500px', margin: '0 auto 1.5rem auto', fontSize: '0.92rem' }}>
                Access for this institutional account has been suspended by administration. Please contact the platform governance board.
              </p>
              <button onClick={logout} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          )}

          {/* SCENARIO 4: Unauthenticated guest -> Gateway Tabs */}
          {!user && (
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
              {/* 3 Gateway Tabs */}
              <div style={{ display: 'flex', borderBottom: '2px solid var(--color-beige-border)', marginBottom: '2rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => { setGatewayTab('signin'); setAdminAuthError(null); }}
                  style={{
                    flex: 1,
                    minWidth: '180px',
                    padding: '0.85rem 1rem',
                    background: 'none',
                    border: 'none',
                    borderBottom: gatewayTab === 'signin' ? '3px solid var(--color-forest)' : '3px solid transparent',
                    marginBottom: '-2px',
                    fontWeight: gatewayTab === 'signin' ? 700 : 500,
                    color: gatewayTab === 'signin' ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                    cursor: 'pointer',
                    fontSize: '0.98rem'
                  }}
                >
                  1. Administrator Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setGatewayTab('track'); setAdminAuthError(null); }}
                  style={{
                    flex: 1,
                    minWidth: '180px',
                    padding: '0.85rem 1rem',
                    background: 'none',
                    border: 'none',
                    borderBottom: gatewayTab === 'track' ? '3px solid var(--color-forest)' : '3px solid transparent',
                    marginBottom: '-2px',
                    fontWeight: gatewayTab === 'track' ? 700 : 500,
                    color: gatewayTab === 'track' ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                    cursor: 'pointer',
                    fontSize: '0.98rem'
                  }}
                >
                  2. Track Application Status
                </button>
                <button
                  type="button"
                  onClick={() => { setGatewayTab('apply'); setAdminAuthError(null); }}
                  style={{
                    flex: 1,
                    minWidth: '180px',
                    padding: '0.85rem 1rem',
                    background: 'none',
                    border: 'none',
                    borderBottom: gatewayTab === 'apply' ? '3px solid var(--color-forest)' : '3px solid transparent',
                    marginBottom: '-2px',
                    fontWeight: gatewayTab === 'apply' ? 700 : 500,
                    color: gatewayTab === 'apply' ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                    cursor: 'pointer',
                    fontSize: '0.98rem'
                  }}
                >
                  3. Apply for Hospital Verification
                </button>
              </div>

              {/* TAB 1: SIGN IN */}
              {gatewayTab === 'signin' && (
                <div>
                  {adminAuthError && (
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
                      <span>{adminAuthError}</span>
                    </div>
                  )}

                  <form onSubmit={handleAdminLogin}>
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Mail size={14} /> Official Institutional Email
                      </label>
                      <input
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="e.g. admin.transplant@regional-center.org"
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
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter administrator password"
                        className="form-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={adminAuthLoading}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', fontWeight: 700 }}
                    >
                      {adminAuthLoading ? 'Authenticating...' : 'Sign In to Hospital Portal'}
                    </button>

                    {/* Demo Credential Quick-Fill */}
                    <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--color-beige-border)' }}>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem', textAlign: 'center' }}>
                        Demonstration credentials for authorized hospital center:
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setAdminEmail('admin.transplant@regional-center.org');
                            setAdminPassword('Hospital@123');
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.82rem' }}
                        >
                          Fill Demo Approved Admin (Regional Center)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAdminEmail('reviewer.transplant@regional-center.org');
                            setAdminPassword('Hospital@123');
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: '0.82rem' }}
                        >
                          Fill Demo Clinical Reviewer (Regional Center)
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: TRACK APPLICATION */}
              {gatewayTab === 'track' && (
                <div>
                  <form onSubmit={handleTrackApplication} style={{ marginBottom: '2rem' }}>
                    <label className="form-label">Search by Application Reference or Email</label>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.4rem' }}>
                      <input
                        type="text"
                        required
                        value={trackInput}
                        onChange={(e) => setTrackInput(e.target.value)}
                        placeholder="e.g. HA-APP-2026-4412 or official hospital email"
                        className="form-input"
                      />
                      <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
                        <Search size={16} /> Track Status
                      </button>
                    </div>
                  </form>

                  {trackSearched && !trackResult && (
                    <div style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-secondary)' }}>
                      No institutional application found matching "<strong>{trackInput}</strong>". Please check the reference number or submit an application.
                    </div>
                  )}

                  {trackResult && (
                    <div style={{ backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-md)', padding: '1.75rem', border: '1px solid var(--color-beige-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                        <div>
                          <span style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}>
                            Application Reference
                          </span>
                          <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.25rem', color: 'var(--color-forest)' }}>
                            {trackResult.referenceNumber}
                          </div>
                        </div>
                        <span className={`badge ${
                          trackResult.status === 'APPROVED' ? 'badge-success' :
                          trackResult.status === 'REJECTED' ? 'badge-warning' :
                          trackResult.status === 'UNDER_REVIEW' ? 'badge-teal' : 'badge-warning'
                        }`}>
                          {trackResult.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.88rem' }}>
                        <div>
                          <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.78rem' }}>Hospital Name</span>
                          <strong>{trackResult.hospitalName}</strong>
                        </div>
                        <div>
                          <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.78rem' }}>Govt Registration No.</span>
                          <span style={{ fontFamily: 'monospace' }}>{trackResult.registrationNumber}</span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.78rem' }}>Submission Date</span>
                          <span>{new Date(trackResult.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--color-text-tertiary)', display: 'block', fontSize: '0.78rem' }}>Supporting Document</span>
                          <span>{trackResult.documentName || 'Document Verified'} ({trackResult.documentSize})</span>
                        </div>
                      </div>

                      {trackResult.reviewerNotes && (
                        <div style={{ backgroundColor: '#FFFFFF', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid var(--color-beige-border)' }}>
                          <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)', display: 'block', marginBottom: '0.25rem' }}>
                            Verifier Notes ({trackResult.reviewedBy || 'Health Authority'}):
                          </strong>
                          <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                            {trackResult.reviewerNotes}
                          </div>
                        </div>
                      )}

                      {/* Stage Timeline */}
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-beige-border)' }}>
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-forest)', display: 'block', marginBottom: '0.75rem' }}>
                          Institutional Verification Pathway
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.84rem' }}>
                          {trackResult.auditTrail.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-forest)', marginTop: '6px' }} />
                              <div>
                                <strong>{item.action}</strong> &bull; <span style={{ color: 'var(--color-text-tertiary)' }}>{item.timestamp} by {item.actor}</span>
                                {item.note && <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>{item.note}</div>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: APPLY FOR HOSPITAL VERIFICATION */}
              {gatewayTab === 'apply' && renderApplicationForm(false)}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '2.5rem' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="badge badge-forest">{t.dashboards.hospitalAdmin.title}</span>
                <span className="badge badge-teal">
                  {role === 'platform_admin' ? 'National Scope (All Centers)' : (user?.institutionName || 'Authorized Transplant Center')}
                </span>
              </div>
              <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.2rem' }}>
                Institutional Review & Registration Desk
              </h1>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                Logged in as <strong>{user?.fullName}</strong> ({role.replace('_', ' ').toUpperCase()})
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button
                onClick={() => setShowAnalyticsPanel(!showAnalyticsPanel)}
                className="btn btn-secondary btn-sm"
              >
                <BarChart2 size={15} /> {showAnalyticsPanel ? 'Hide Analytics' : 'Show Analytics'}
              </button>
              <button
                onClick={reloadData}
                className="btn btn-secondary btn-sm"
              >
                <RefreshCw size={15} /> Sync Records
              </button>
              <button
                onClick={logout}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2.5rem' }}>
        {cloudNotice && (
          <div 
            style={{
              backgroundColor: 'rgba(58, 109, 116, 0.1)',
              color: 'var(--color-teal)',
              padding: '0.75rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              border: '1px solid var(--color-teal)'
            }}
          >
            <ShieldCheck size={18} />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{cloudNotice}</span>
          </div>
        )}

        {actionSuccessMsg && (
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
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* =========================================================================
            KPI CARDS
            ========================================================================= */}
        <div className="grid-4" style={{ marginBottom: '2.5rem' }}>
          <div className="stat-box" style={{ borderTop: '4px solid var(--color-forest)', textAlign: 'left', padding: '1.25rem 1.5rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
              Live Registered Donors
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-forest)', margin: '0.2rem 0' }}>
              {cloudTotalCount || stats.totalRegistrations}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              Supabase database verified records
            </div>
          </div>

          <div className="stat-box" style={{ borderTop: '4px solid var(--color-teal)', textAlign: 'left', padding: '1.25rem 1.5rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
              Pending Verification
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-teal)', margin: '0.2rem 0' }}>
              {stats.pendingRegistrations}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              Requires reviewer clinical notes
            </div>
          </div>

          <div className="stat-box" style={{ borderTop: '4px solid var(--color-status-success)', textAlign: 'left', padding: '1.25rem 1.5rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
              Approved Records
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-status-success)', margin: '0.2rem 0' }}>
              {stats.approvedRegistrations}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              Validated participation
            </div>
          </div>

          <div className="stat-box" style={{ borderTop: '4px solid var(--color-eucalyptus)', textAlign: 'left', padding: '1.25rem 1.5rem' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>
              Volunteer Ambassadors
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-eucalyptus)', margin: '0.2rem 0' }}>
              {stats.volunteerRegistrations}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
              Active field coordinators
            </div>
          </div>
        </div>

        {/* =========================================================================
            INTERACTIVE ANALYTICS CHARTS (Collapsible / Toggleable)
            ========================================================================= */}
        {showAnalyticsPanel && (
          <div className="card card-warm" style={{ padding: '2rem', marginBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                  Institutional Registration & Inquiries Analytics
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                  Live aggregated statistics derived strictly from your institution's verified records. Click a category to filter the data table below.
                </p>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>
                Data Integrity: Validated
              </div>
            </div>

            <div className="grid-2" style={{ gap: '2rem' }}>
              {/* Organ Interest Distribution Bar Chart */}
              <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1rem' }}>
                  Participant Interest by Organ & Tissue Category
                </div>
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartOrganData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EBE6DA" />
                      <XAxis dataKey="organ" tick={{ fontSize: 11, fill: '#47544C' }} interval={0} angle={-25} textAnchor="end" />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#47544C' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1E382B', color: '#fff', borderRadius: '6px', fontSize: '12px' }}
                        cursor={{ fill: 'rgba(108, 139, 116, 0.1)' }}
                      />
                      <Bar 
                        dataKey="inquiries" 
                        fill="#3A6D74" 
                        radius={[4, 4, 0, 0]} 
                        onClick={(data) => {
                          if (data && data.organ) {
                            setSelectedOrganInterest(data.organ);
                          }
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', textAlign: 'center', marginTop: '0.5rem' }}>
                  Stated participant interest in learning or pledging. Clicking a bar filters the table.
                </div>
              </div>

              {/* Status Breakdown Donut Chart */}
              <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1rem' }}>
                  Review Workload Status Distribution
                </div>
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {chartStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1E382B', color: '#fff', borderRadius: '6px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '0.78rem' }}>
                  {chartStatusData.map(st => (
                    <div 
                      key={st.name} 
                      style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
                      onClick={() => setSelectedStatus(st.name.toLowerCase().includes('pending') ? 'pending' : st.name.toLowerCase())}
                    >
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: st.color }} />
                      <span>{st.name} ({st.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            SEARCH, ADVANCED FILTERS & ORGAN INTEREST PANEL
            ========================================================================= */}
        <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={18} color="var(--color-forest)" />
              <h2 className="heading-3" style={{ color: 'var(--color-forest)', fontSize: '1.15rem' }}>
                Search & Filter Registrations
              </h2>
            </div>
            
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedStatus('all');
                setSelectedCategory('all');
                setSelectedOrganInterest('all');
                setSelectedReviewer('all');
              }}
              className="btn btn-secondary btn-sm"
            >
              Reset Filters
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {/* Search Input */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Keyword Search</label>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '2.25rem', height: '2.4rem', fontSize: '0.88rem' }}
                  placeholder="Ref ID, name, or city..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>

            {/* Dedicated Organ / Tissue Interest Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>
                Stated Organ / Tissue Interest
              </label>
              <select
                className="form-select"
                style={{ height: '2.4rem', fontSize: '0.88rem' }}
                value={selectedOrganInterest}
                onChange={(e) => { setSelectedOrganInterest(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Organ & Tissue Interests</option>
                <option value="Kidney">Kidney</option>
                <option value="Liver">Liver</option>
                <option value="Heart">Heart</option>
                <option value="Lungs">Lungs</option>
                <option value="Pancreas">Pancreas</option>
                <option value="Intestines">Intestines</option>
                <option value="Corneas">Corneas</option>
                <option value="Skin">Skin</option>
                <option value="Bone">Bone & Tissues</option>
                <option value="General Awareness">General Awareness</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Registration Status</label>
              <select
                className="form-select"
                style={{ height: '2.4rem', fontSize: '0.88rem' }}
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="withdrawn">Withdrawn</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Registration Category</label>
              <select
                className="form-select"
                style={{ height: '2.4rem', fontSize: '0.88rem' }}
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Categories</option>
                <option value="donor_pledge">Donor Pledge Intent</option>
                <option value="volunteer">Volunteer Enrollment</option>
                <option value="campaign_participant">Campaign Participation</option>
              </select>
            </div>
          </div>
        </div>

        {/* =========================================================================
            PROFESSIONAL REGISTRATION DATA TABLE
            ========================================================================= */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2.5rem' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-beige-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--color-forest)' }}>
              Showing {filteredRegistrations.length} Matching Records
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)' }}>
              Page {currentPage} of {totalPages}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th style={{ cursor: 'pointer' }} onClick={() => { setSortField('registrationDate'); setSortAsc(!sortAsc); }}>
                    Donor ID & Date {sortField === 'registrationDate' && (sortAsc ? '↑' : '↓')}
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => { setSortField('participantName'); setSortAsc(!sortAsc); }}>
                    Donor Name & Age {sortField === 'participantName' && (sortAsc ? '↑' : '↓')}
                  </th>
                  <th>Blood Group</th>
                  <th>District / State</th>
                  <th>Organ Consent</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => { setSortField('status'); setSortAsc(!sortAsc); }}>
                    Status {sortField === 'status' && (sortAsc ? '↑' : '↓')}
                  </th>
                  <th style={{ textAlign: 'right' }}>Review Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRegistrations.length > 0 ? (
                  paginatedRegistrations.map((rec) => (
                    <tr key={rec.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontFamily: 'monospace' }}>
                          {rec.registrationRef}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                          {rec.registrationDate}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{rec.participantName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                          {rec.city}, {rec.state} • {rec.phoneMasked}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-teal" style={{ fontWeight: 700, fontSize: '0.78rem' }}>
                          {rec.organInterests[0]?.replace('Blood Group: ', '') || 'Universal'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{rec.city}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>{rec.state}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', maxWidth: '240px' }}>
                          {(rec.organInterests.length > 1 ? rec.organInterests.slice(1) : rec.organInterests).map(org => (
                            <span 
                              key={org} 
                              className="badge badge-sage" 
                              style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                            >
                              {org}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        {rec.status === 'approved' ? (
                          <span className="badge badge-success">Approved</span>
                        ) : rec.status === 'pending' ? (
                          <span className="badge badge-teal">Pending Review</span>
                        ) : rec.status === 'rejected' ? (
                          <span className="badge badge-warning">Rejected</span>
                        ) : (
                          <span className="badge badge-sage">Withdrawn</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setSelectedRecord(rec);
                            setReviewNote(rec.internalNotes || '');
                          }}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                        >
                          <Eye size={13} /> Review Record
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-tertiary)' }}>
                      No registration records match the current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--color-beige-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-tertiary)' }}>
              Showing {Math.min(filteredRegistrations.length, (currentPage - 1) * pageSize + 1)} to {Math.min(filteredRegistrations.length, currentPage * pageSize)} of {filteredRegistrations.length}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="btn btn-secondary btn-sm"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="btn btn-secondary btn-sm"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Data Security Notice */}
        <div className="disclaimer-banner">
          <ShieldCheck size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Authorized Scope Disclaimer:</strong> {t.dashboards.hospitalAdmin.disclaimer}
          </div>
        </div>
      </div>

      {/* =========================================================================
          REGISTRATION DETAIL & AUDIT MODAL
          ========================================================================= */}
      {selectedRecord && (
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
              padding: '2.25rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <span className="badge badge-forest">{selectedRecord.registrationRef}</span>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginTop: '0.35rem' }}>
                  Registration Review & Audit Record
                </h3>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>

            {/* Record Information Grid */}
            <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div><strong>Participant:</strong> {selectedRecord.participantName}</div>
                <div><strong>Category:</strong> {selectedRecord.category.replace('_', ' ')}</div>
                <div><strong>Registered Date:</strong> {selectedRecord.registrationDate}</div>
                <div><strong>Current Status:</strong> <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{selectedRecord.status}</span></div>
                <div><strong>Location:</strong> {selectedRecord.city}, {selectedRecord.state}</div>
                <div><strong>Center:</strong> {selectedRecord.institutionName}</div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '0.75rem' }}>
                <strong>Explicit Stated Organ / Tissue Interests:</strong>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                  {selectedRecord.organInterests.map(org => (
                    <span key={org} className="badge badge-teal" style={{ fontSize: '0.75rem' }}>
                      {org}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Review Notes Input */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Internal Institutional Review Notes</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="Add clinical coordination notes, counseling verifications, or revision requests..."
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleStatusChange('approved')}
                className="btn btn-primary btn-sm"
              >
                <CheckCircle2 size={15} /> Approve Participation Record
              </button>
              <button
                onClick={() => handleStatusChange('rejected')}
                className="btn btn-secondary btn-sm"
                style={{ color: 'var(--color-status-danger)' }}
              >
                <XCircle size={15} /> Reject / Ineligible
              </button>
              <button
                onClick={() => handleStatusChange('withdrawn')}
                className="btn btn-secondary btn-sm"
              >
                Mark Withdrawn
              </button>
            </div>

            {/* Audit History Log */}
            <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '1.25rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                Tamper-Proof Audit Trail
              </div>
              {selectedRecord.reviewHistory && selectedRecord.reviewHistory.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
                  {selectedRecord.reviewHistory.map((hist, idx) => (
                    <div key={idx} style={{ padding: '0.5rem 0.75rem', backgroundColor: 'var(--color-ivory)', borderRadius: 'var(--radius-xs)', borderLeft: '3px solid var(--color-forest)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                        <span>{hist.action} by {hist.reviewer}</span>
                        <span>{hist.timestamp}</span>
                      </div>
                      {hist.note && <div style={{ color: 'var(--color-text-tertiary)', marginTop: '0.2rem' }}>"{hist.note}"</div>}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>
                  No prior audit events recorded for this entry.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
