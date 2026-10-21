// ==============================================================================
// VitalConnect Database & Storage Service (Updated with Hospital Administration)
// Features: Client-side transactional persistence, RBAC roles,
// Scoped institutional data isolation, organ/tissue interest filtering,
// registration review workflow, and audit logging.
// ==============================================================================

export type UserRole = 'volunteer' | 'hospital_reviewer' | 'hospital_admin' | 'platform_admin';
export type AccountStatus = 'pending' | 'active' | 'suspended';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type HospitalVerificationStatus = 'PENDING_VERIFICATION' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type CertificateCategory = 'awareness_completion' | 'volunteer_participation' | 'outstanding_contribution';
export type CertificateTier = 'bronze' | 'silver' | 'gold';
export type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';
export type RegistrationCategory = 'donor_pledge' | 'volunteer' | 'campaign_participant';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: AccountStatus;
  phone?: string;
  state: string;
  city: string;
  institutionId?: string;
  institutionName?: string;
  applicationRef?: string;
  passwordHash?: string;
  salt?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface HospitalApplication {
  id: string;
  referenceNumber: string;
  hospitalName: string;
  registrationNumber: string;
  state: string;
  city: string;
  address: string;
  officialEmail: string;
  officialPhone: string;
  nodalOfficerName: string;
  adminName: string;
  adminDesignation: string;
  adminEmail: string;
  adminPhone: string;
  adminPasswordHash: string;
  adminSalt: string;
  documentName?: string;
  documentSize?: string;
  documentUploadedAt?: string;
  status: HospitalVerificationStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewerNotes?: string;
  auditTrail: Array<{ action: string; actor: string; timestamp: string; note?: string }>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
}

// Cryptographic Password Hashing (SHA-256 with Salt via Web Crypto API)
export async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(`${password}:${salt}:vc_secure_salt_pepper`);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function generateSalt(length = 16): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const randomValues = new Uint8Array(length);
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
      result += chars[randomValues[i] % chars.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }
  return result;
}

export interface DonorPledge {
  id: string;
  pledgeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  age: number;
  state: string;
  city: string;
  pledgedOrgans: string[];
  familyInformed: boolean;
  acknowledgedLegalTerms: boolean;
  createdAt: string;
}

export interface RegistrationRecord {
  id: string;
  registrationRef: string;
  participantName: string;
  email: string;
  phoneMasked: string;
  city: string;
  state: string;
  registrationDate: string;
  category: RegistrationCategory;
  organInterests: string[];
  status: RegistrationStatus;
  institutionId: string;
  institutionName: string;
  assignedReviewerId?: string;
  assignedReviewerName?: string;
  internalNotes?: string;
  reviewHistory: Array<{
    reviewer: string;
    timestamp: string;
    action: string;
    note?: string;
  }>;
  lastUpdated: string;
}

export interface Institution {
  id: string;
  name: string;
  officialRegistrationNo: string;
  state: string;
  city: string;
  contactEmail: string;
  nodalOfficerName: string;
  verificationStatus: VerificationStatus;
  supportingDocUrl?: string;
  rejectionReason?: string;
  verifiedAt?: string;
  createdAt: string;
}

export interface Mission {
  id: string;
  title: string;
  titleTe?: string;
  category: string;
  targetAudience: string;
  description: string;
  descriptionTe?: string;
  requiredEvidence: string;
  pointsCredit: number;
  minPledgesRequired: number;
  image: string;
}

export interface MissionSubmission {
  id: string;
  volunteerId: string;
  volunteerName: string;
  missionId: string;
  missionTitle: string;
  location: string;
  conductedDate: string;
  attendeeCount: number;
  pledgesCollected: number;
  notes: string;
  evidenceUrls: string[];
  status: SubmissionStatus;
  reviewerId?: string;
  reviewerName?: string;
  reviewerFeedback?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateId: string;
  volunteerId: string;
  recipientName: string;
  category: CertificateCategory;
  title: string;
  achievementDescription: string;
  tier?: CertificateTier;
  issueDate: string;
  qrVerificationHash: string;
  isRevoked: boolean;
  revocationReason?: string;
  revokedAt?: string;
  revokedBy?: string;
  issuedBy: string;
}

export interface CommunityImpactMetrics {
  totalPledges: number;
  totalVolunteers: number;
  totalApprovedActivities: number;
  totalCompletedCampaigns: number;
  totalVerifiedInstitutions: number;
}

export interface HospitalAdminStats {
  totalRegistrations: number;
  pendingRegistrations: number;
  approvedRegistrations: number;
  rejectedRegistrations: number;
  withdrawnRegistrations: number;
  volunteerRegistrations: number;
  campaignParticipation: number;
  organInterestCounts: Record<string, number>;
  trendData: Array<{ month: string; registrations: number; approved: number }>;
}

// Initial Seed Data
const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-1',
    name: 'Nizam\'s Institute of Medical Sciences (NIMS), Hyderabad',
    officialRegistrationNo: 'TS-NIMS-TRANS-2018-091',
    state: 'Telangana',
    city: 'Hyderabad',
    contactEmail: 'transplant.coord@nims.edu.in',
    nodalOfficerName: 'Dr. V. Rajashekar (State Transplant Coordinator)',
    verificationStatus: 'verified',
    verifiedAt: '2025-01-15T10:00:00Z',
    createdAt: '2025-01-10T08:30:00Z'
  },
  {
    id: 'inst-2',
    name: 'Apollo Health City, Jubilee Hills',
    officialRegistrationNo: 'TS-APOLLO-THOTA-1044',
    state: 'Telangana',
    city: 'Hyderabad',
    contactEmail: 'organ_donation@apollohyd.com',
    nodalOfficerName: 'Dr. Ananya Sharma (Clinical Reviewer & Admin)',
    verificationStatus: 'verified',
    verifiedAt: '2025-02-01T14:20:00Z',
    createdAt: '2025-01-20T11:15:00Z'
  },
  {
    id: 'inst-3',
    name: 'All India Institute of Medical Sciences (AIIMS), New Delhi',
    officialRegistrationNo: 'DL-AIIMS-NOTTO-001',
    state: 'Delhi',
    city: 'New Delhi',
    contactEmail: 'orbo@aiims.edu',
    nodalOfficerName: 'Organ Retrieval Banking Organisation (ORBO)',
    verificationStatus: 'verified',
    verifiedAt: '2025-02-10T09:00:00Z',
    createdAt: '2025-02-01T10:00:00Z'
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'vol-demo-1',
    email: 'rohit.murthy@vitalconnect.org',
    fullName: 'Rohit K. Murthy',
    role: 'volunteer',
    status: 'active',
    phone: '9848012345',
    state: 'Telangana',
    city: 'Hyderabad',
    salt: 'vol_salt_7701',
    passwordHash: '8b78d23453716d9a04a601e3b6e828ecf777e48b898be9ec894ceaa9069695d7',
    createdAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'reviewer-apollo',
    email: 'ananya.reviewer@apollohealth.com',
    fullName: 'Dr. Ananya Sharma',
    role: 'hospital_reviewer',
    status: 'active',
    phone: '9849054321',
    state: 'Telangana',
    city: 'Hyderabad',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    salt: 'rev_salt_2204',
    passwordHash: '3b092283cb0eb8092787e95f68b35697d0fa0402ca00171e549110757d549a37',
    createdAt: '2025-02-01T14:20:00Z'
  },
  {
    id: 'admin-apollo',
    email: 'admin.transplant@apollohealth.com',
    fullName: 'Dr. Ramesh Chander (Chief Medical Administrator)',
    role: 'hospital_admin',
    status: 'active',
    phone: '9849011223',
    state: 'Telangana',
    city: 'Hyderabad',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    salt: 'adm_salt_5519',
    passwordHash: '5e0d49f1db7df17c64d85e783ae415442df1c4d44558e8eefd20d4f3b6105f93',
    createdAt: '2025-01-15T09:00:00Z'
  },
  {
    id: 'admin-founder',
    email: 'national.director@vitalconnect.org',
    fullName: 'Dr. K. S. Ramanathan (National Trustee & Founder)',
    role: 'platform_admin',
    status: 'active',
    phone: '9811099887',
    state: 'Delhi',
    city: 'New Delhi',
    salt: 'plat_salt_9901',
    passwordHash: 'c7c2b512c1b48b7be465dc4dbbc7754b2fcff829b3a32338ff91cfab9d5e3f16',
    createdAt: '2025-01-01T00:00:00Z'
  }
];

export const INITIAL_APPLICATIONS: HospitalApplication[] = [
  {
    id: 'app-apollo',
    referenceNumber: 'HA-APP-2025-0104',
    hospitalName: 'Apollo Health City, Jubilee Hills',
    registrationNumber: 'TS-APOLLO-THOTA-1044',
    state: 'Telangana',
    city: 'Hyderabad',
    address: 'Road No. 72, Opposite Bharatiya Vidya Bhavan, Film Nagar, Jubilee Hills',
    officialEmail: 'organ_donation@apollohyd.com',
    officialPhone: '+91 40 2360 7777',
    nodalOfficerName: 'Dr. Ananya Sharma (Clinical Reviewer & Admin)',
    adminName: 'Dr. Ramesh Chander',
    adminDesignation: 'Chief Medical Administrator & Transplant Directorate Head',
    adminEmail: 'admin.transplant@apollohealth.com',
    adminPhone: '+91 98490 11223',
    adminPasswordHash: '5e0d49f1db7df17c64d85e783ae415442df1c4d44558e8eefd20d4f3b6105f93',
    adminSalt: 'adm_salt_5519',
    documentName: 'Apollo_THOTA_License_2025_2028.pdf',
    documentSize: '2.4 MB',
    documentUploadedAt: '2025-01-15T09:00:00Z',
    status: 'APPROVED',
    submittedAt: '2025-01-15T09:00:00Z',
    reviewedAt: '2025-02-01T14:20:00Z',
    reviewedBy: 'Dr. K. S. Ramanathan (Platform Governance Board)',
    reviewerNotes: 'Verified against Telangana State Health Authority gazette. Valid THOTA retrieval and transplant license.',
    auditTrail: [
      { action: 'Application Submitted', actor: 'Dr. Ramesh Chander', timestamp: '2025-01-15 09:00' },
      { action: 'Verification Under Review', actor: 'National Governance Desk', timestamp: '2025-01-20 11:30' },
      { action: 'Verification Approved & Institution Verified', actor: 'Dr. K. S. Ramanathan', timestamp: '2025-02-01 14:20', note: 'All legal and NABH criteria satisfied.' }
    ]
  },
  {
    id: 'app-nims',
    referenceNumber: 'HA-APP-2025-0091',
    hospitalName: 'Nizam\'s Institute of Medical Sciences (NIMS), Hyderabad',
    registrationNumber: 'TS-NIMS-TRANS-2018-091',
    state: 'Telangana',
    city: 'Hyderabad',
    address: 'Punjagutta, Hyderabad, Telangana 500082',
    officialEmail: 'transplant.coord@nims.edu.in',
    officialPhone: '+91 40 2348 9000',
    nodalOfficerName: 'Dr. V. Rajashekar (State Transplant Coordinator)',
    adminName: 'Dr. V. Rajashekar',
    adminDesignation: 'State Transplant Coordinator & Professor of Urology',
    adminEmail: 'rajashekar.v@nims.edu.in',
    adminPhone: '+91 94401 23456',
    adminPasswordHash: '5e0d49f1db7df17c64d85e783ae415442df1c4d44558e8eefd20d4f3b6105f93',
    adminSalt: 'adm_salt_5519',
    documentName: 'NIMS_Govt_Apex_Center_Declaration.pdf',
    documentSize: '3.1 MB',
    documentUploadedAt: '2025-01-10T08:30:00Z',
    status: 'APPROVED',
    submittedAt: '2025-01-10T08:30:00Z',
    reviewedAt: '2025-01-15T10:00:00Z',
    reviewedBy: 'Dr. K. S. Ramanathan',
    reviewerNotes: 'State Autonomous Institute. Verified with Jeevandan state transplant nodal office.',
    auditTrail: [
      { action: 'Application Submitted', actor: 'Dr. V. Rajashekar', timestamp: '2025-01-10 08:30' },
      { action: 'Verification Approved', actor: 'Dr. K. S. Ramanathan', timestamp: '2025-01-15 10:00' }
    ]
  },
  {
    id: 'app-fortis',
    referenceNumber: 'HA-APP-2026-4412',
    hospitalName: 'Fortis Escorts Heart Institute, Okhla',
    registrationNumber: 'DL-FORTIS-CEA-2019-0418',
    state: 'Delhi',
    city: 'New Delhi',
    address: 'Okhla Road, Sukhdev Vihar Metro Station, New Delhi, Delhi 110025',
    officialEmail: 'admin.transplant@fortishealthcare.com',
    officialPhone: '+91 11 4713 5000',
    nodalOfficerName: 'Dr. Surendra Kashyap (Medical Superintendent)',
    adminName: 'Dr. Surendra Kashyap',
    adminDesignation: 'Medical Superintendent & Institutional Reviewer',
    adminEmail: 'surendra.kashyap@fortishealthcare.com',
    adminPhone: '+91 98102 33445',
    adminPasswordHash: '5e0d49f1db7df17c64d85e783ae415442df1c4d44558e8eefd20d4f3b6105f93',
    adminSalt: 'adm_salt_5519',
    documentName: 'Fortis_CEA_License_Renewal_2026.pdf',
    documentSize: '1.8 MB',
    documentUploadedAt: '2026-03-01T10:15:00Z',
    status: 'PENDING_VERIFICATION',
    submittedAt: '2026-03-01T10:15:00Z',
    auditTrail: [
      { action: 'Application Received & Awaiting Verification', actor: 'Dr. Surendra Kashyap', timestamp: '2026-03-01 10:15' }
    ]
  }
];

const INITIAL_REGISTRATIONS: RegistrationRecord[] = [
  {
    id: 'reg-01',
    registrationRef: 'VC-REG-2026-0814',
    participantName: 'Arjun N. Varma',
    email: 'arjun.varma@example.com',
    phoneMasked: '+91 98765-XXXXX',
    city: 'Hyderabad',
    state: 'Telangana',
    registrationDate: '2026-02-12',
    category: 'donor_pledge',
    organInterests: ['Kidney', 'Liver', 'Heart', 'Corneas'],
    status: 'approved',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    assignedReviewerId: 'reviewer-apollo',
    assignedReviewerName: 'Dr. Ananya Sharma',
    internalNotes: 'Family informed verification confirmed during university awareness week.',
    reviewHistory: [
      { reviewer: 'Dr. Ananya Sharma', timestamp: '2026-02-14 11:30', action: 'Approved', note: 'Documentation verified.' }
    ],
    lastUpdated: '2026-02-14'
  },
  {
    id: 'reg-02',
    registrationRef: 'VC-REG-2026-0815',
    participantName: 'Pooja Venkatesh',
    email: 'pooja.v@example.com',
    phoneMasked: '+91 94412-XXXXX',
    city: 'Hyderabad',
    state: 'Telangana',
    registrationDate: '2026-02-18',
    category: 'donor_pledge',
    organInterests: ['Kidney', 'Liver', 'Lungs', 'Pancreas'],
    status: 'approved',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    assignedReviewerId: 'reviewer-apollo',
    assignedReviewerName: 'Dr. Ananya Sharma',
    internalNotes: 'Participant completed educational counseling on brain-stem death.',
    reviewHistory: [
      { reviewer: 'Dr. Ananya Sharma', timestamp: '2026-02-19 14:15', action: 'Approved' }
    ],
    lastUpdated: '2026-02-19'
  },
  {
    id: 'reg-03',
    registrationRef: 'VC-REG-2026-0816',
    participantName: 'Rohit K. Murthy',
    email: 'rohit.murthy@vitalconnect.org',
    phoneMasked: '+91 98480-XXXXX',
    city: 'Hyderabad',
    state: 'Telangana',
    registrationDate: '2026-02-25',
    category: 'volunteer',
    organInterests: ['General Awareness', 'Bone & Tissues'],
    status: 'approved',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    assignedReviewerId: 'reviewer-apollo',
    assignedReviewerName: 'Dr. Ananya Sharma',
    internalNotes: 'Youth campus coordinator for Osmania University chapter.',
    reviewHistory: [
      { reviewer: 'Dr. Ananya Sharma', timestamp: '2026-02-26 10:00', action: 'Approved as Ambassador' }
    ],
    lastUpdated: '2026-02-26'
  },
  {
    id: 'reg-04',
    registrationRef: 'VC-REG-2026-0817',
    participantName: 'Sunita Reddy',
    email: 'sunita.reddy@example.com',
    phoneMasked: '+91 99890-XXXXX',
    city: 'Hyderabad',
    state: 'Telangana',
    registrationDate: '2026-03-02',
    category: 'donor_pledge',
    organInterests: ['Corneas', 'Skin'],
    status: 'pending',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    assignedReviewerId: 'reviewer-apollo',
    assignedReviewerName: 'Dr. Ananya Sharma',
    internalNotes: 'Pending follow-up on family discussion consent form.',
    reviewHistory: [],
    lastUpdated: '2026-03-02'
  },
  {
    id: 'reg-05',
    registrationRef: 'VC-REG-2026-0818',
    participantName: 'K. Vikram Rao',
    email: 'vikram.rao@example.com',
    phoneMasked: '+91 98661-XXXXX',
    city: 'Secunderabad',
    state: 'Telangana',
    registrationDate: '2026-03-06',
    category: 'campaign_participant',
    organInterests: ['Heart', 'Lungs'],
    status: 'pending',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    reviewHistory: [],
    lastUpdated: '2026-03-06'
  },
  {
    id: 'reg-06',
    registrationRef: 'VC-REG-2026-0819',
    participantName: 'Meenakshi Iyer',
    email: 'meenakshi@example.com',
    phoneMasked: '+91 97000-XXXXX',
    city: 'Hyderabad',
    state: 'Telangana',
    registrationDate: '2026-03-08',
    category: 'donor_pledge',
    organInterests: ['Kidney', 'Liver', 'Heart', 'Corneas', 'Skin'],
    status: 'rejected',
    institutionId: 'inst-2',
    institutionName: 'Apollo Health City, Jubilee Hills',
    assignedReviewerId: 'reviewer-apollo',
    assignedReviewerName: 'Dr. Ananya Sharma',
    internalNotes: 'Participant entered underage birth year (16 yrs). Ineligible under THOTA Act.',
    reviewHistory: [
      { reviewer: 'Dr. Ananya Sharma', timestamp: '2026-03-09 16:30', action: 'Rejected', note: 'Underage participant. Re-registration open upon reaching 18 years.' }
    ],
    lastUpdated: '2026-03-09'
  },
  {
    id: 'reg-07',
    registrationRef: 'VC-REG-2026-0820',
    participantName: 'Deepak Chawla',
    email: 'deepak.chawla@example.com',
    phoneMasked: '+91 98110-XXXXX',
    city: 'New Delhi',
    state: 'Delhi',
    registrationDate: '2026-03-10',
    category: 'donor_pledge',
    organInterests: ['Intestines', 'Pancreas'],
    status: 'approved',
    institutionId: 'inst-3',
    institutionName: 'All India Institute of Medical Sciences (AIIMS), New Delhi',
    reviewHistory: [],
    lastUpdated: '2026-03-10'
  }
];

const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'mission-college',
    title: 'University & College Awareness Drive',
    category: 'Educational Outreach',
    targetAudience: 'Students aged 18-24 & faculty',
    description: 'Host an interactive 45-minute seminar educating young adults on brain death vs cardiac death, addressing religious misconceptions and encouraging informed family conversations.',
    requiredEvidence: 'Geo-tagged event photos, attendance sign-in sheet, and permission letter from college authority.',
    pointsCredit: 25,
    minPledgesRequired: 15,
    image: '/assets/frame-campaign.jpg'
  },
  {
    id: 'mission-community',
    title: 'Gated Community & Resident Awareness Booth',
    category: 'Grassroots Engagement',
    targetAudience: 'Families, resident welfare associations',
    description: 'Set up an approved VitalConnect information desk in apartment complexes or community halls during weekend gatherings to distribute educational brochures and answer FAQs.',
    requiredEvidence: 'Desk setup photos, signed feedback forms, and summary report.',
    pointsCredit: 20,
    minPledgesRequired: 10,
    image: '/assets/frame-community.jpg'
  },
  {
    id: 'mission-nukkad',
    title: 'Street Theatre (Nukkad Natak) Awareness Campaign',
    category: 'Cultural Advocacy',
    targetAudience: 'General public in high-footfall areas',
    description: 'Perform a compassionate 10-minute street play illustrating how a deceased donor\'s family found solace by giving sight and life to six fellow citizens.',
    requiredEvidence: 'Performance video clip (under 2 minutes) or 3 photos with crowd view.',
    pointsCredit: 30,
    minPledgesRequired: 20,
    image: '/assets/frame-hero.jpg'
  },
  {
    id: 'mission-corporate',
    title: 'Workplace Wellness & Stem Cell Awareness Session',
    category: 'Workplace Education',
    targetAudience: 'Corporate professionals & tech parks',
    description: 'Conduct a lunch-and-learn session explaining bone marrow and peripheral blood stem cell donation for blood cancer patients, busting common fear of surgery.',
    requiredEvidence: 'Meeting invitation/poster, photo of presentation screen and audience, attendance list.',
    pointsCredit: 25,
    minPledgesRequired: 15,
    image: '/assets/frame-marrow.jpg'
  }
];

const INITIAL_PLEDGES: DonorPledge[] = [
  {
    id: 'pledge-01',
    pledgeCode: 'VC-PLG-7701',
    fullName: 'Arjun N. Varma',
    email: 'arjun.varma@example.com',
    age: 26,
    state: 'Telangana',
    city: 'Hyderabad',
    pledgedOrgans: ['Kidneys', 'Liver', 'Heart', 'Lungs', 'Corneas', 'Skin'],
    familyInformed: true,
    acknowledgedLegalTerms: true,
    createdAt: '2026-02-12T11:20:00Z'
  },
  {
    id: 'pledge-02',
    pledgeCode: 'VC-PLG-7702',
    fullName: 'Pooja Venkatesh',
    email: 'pooja.v@example.com',
    age: 31,
    state: 'Andhra Pradesh',
    city: 'Vijayawada',
    pledgedOrgans: ['All eligible organs & tissues'],
    familyInformed: true,
    acknowledgedLegalTerms: true,
    createdAt: '2026-02-18T14:45:00Z'
  },
  {
    id: 'pledge-03',
    pledgeCode: 'VC-PLG-7703',
    fullName: 'Kavitha Ramachandran',
    email: 'kavitha.ram@example.com',
    age: 42,
    state: 'Tamil Nadu',
    city: 'Chennai',
    pledgedOrgans: ['Corneas', 'Heart Valves', 'Skin'],
    familyInformed: true,
    acknowledgedLegalTerms: true,
    createdAt: '2026-03-01T09:10:00Z'
  }
];

const INITIAL_SUBMISSIONS: MissionSubmission[] = [
  {
    id: 'sub-1',
    volunteerId: 'vol-demo-1',
    volunteerName: 'Rohit K. Murthy',
    missionId: 'mission-college',
    missionTitle: 'University & College Awareness Drive',
    location: 'Osmania University College of Engineering, Hyderabad',
    conductedDate: '2026-03-05',
    attendeeCount: 140,
    pledgesCollected: 24,
    notes: 'Conducted a 50-minute auditorium presentation with 140 undergraduate engineering students. Addressed common questions about cornea retrieval and the brain-death verification protocol under THOTA.',
    evidenceUrls: ['/assets/frame-campaign.jpg'],
    status: 'approved',
    reviewerId: 'reviewer-apollo',
    reviewerName: 'Dr. Ananya Sharma (Apollo Health City)',
    reviewerFeedback: 'Verified with departmental permission stamp. Excellent participation and verified discussion.',
    reviewedAt: '2026-03-07T11:30:00Z',
    createdAt: '2026-03-05T17:00:00Z'
  },
  {
    id: 'sub-2',
    volunteerId: 'vol-demo-1',
    volunteerName: 'Rohit K. Murthy',
    missionId: 'mission-community',
    missionTitle: 'Gated Community & Resident Awareness Booth',
    location: 'My Home Bhooja, HITEC City, Hyderabad',
    conductedDate: '2026-03-12',
    attendeeCount: 65,
    pledgesCollected: 18,
    notes: 'Engaged with 25+ resident families. Emphasized the vital necessity of informing next-of-kin about donor intent.',
    evidenceUrls: ['/assets/frame-community.jpg'],
    status: 'approved',
    reviewerId: 'reviewer-nims',
    reviewerName: 'Dr. V. Rajashekar (NIMS Hyderabad)',
    reviewerFeedback: 'Accurate educational materials shared. Approved for Bronze milestone.',
    reviewedAt: '2026-03-14T10:15:00Z',
    createdAt: '2026-03-12T19:00:00Z'
  }
];

const INITIAL_CERTIFICATES: Certificate[] = [
  {
    id: 'cert-1',
    certificateId: 'VC-2026-AWR-8849',
    volunteerId: 'vol-demo-1',
    recipientName: 'Rohit K. Murthy',
    category: 'awareness_completion',
    title: 'Awareness Completion Certificate',
    achievementDescription: 'For successfully demonstrating foundational knowledge of Indian organ and tissue donation regulations (THOA 1994), brain-stem death protocols, and family awareness principles.',
    issueDate: '2026-03-15',
    qrVerificationHash: '8849-AWR-IND-VC-VERIFIED',
    isRevoked: false,
    issuedBy: 'VitalConnect Awareness Governance Board'
  },
  {
    id: 'cert-2',
    certificateId: 'VC-2026-VOL-5214',
    volunteerId: 'vol-demo-1',
    recipientName: 'Rohit K. Murthy',
    category: 'volunteer_participation',
    title: 'Volunteer Participation Certificate',
    achievementDescription: 'In recognition of verified active community participation, conducting grassroots awareness drives, and educating citizens on organ and stem cell donation.',
    issueDate: '2026-03-20',
    qrVerificationHash: '5214-VOL-IND-VC-VERIFIED',
    isRevoked: false,
    issuedBy: 'VitalConnect Community Awareness Initiative'
  }
];

class DatabaseService {
  private get<T>(key: string, defaultVal: T): T {
    try {
      const data = localStorage.getItem(`vitalconnect_${key}`);
      return data ? JSON.parse(data) : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  private set<T>(key: string, val: T): void {
    try {
      localStorage.setItem(`vitalconnect_${key}`, JSON.stringify(val));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  // --- STATS & METRICS ---
  getMetrics(): CommunityImpactMetrics {
    const pledges = this.get<DonorPledge[]>('pledges', INITIAL_PLEDGES);
    const submissions = this.get<MissionSubmission[]>('submissions', INITIAL_SUBMISSIONS);
    const institutions = this.get<Institution[]>('institutions', INITIAL_INSTITUTIONS);
    const users = this.getUsers();
    const volunteers = users.filter(u => u.role === 'volunteer');

    const approvedSubmissions = submissions.filter(s => s.status === 'approved');
    const distinctCompletedCampaignIds = new Set(approvedSubmissions.map(s => s.missionId));
    const verifiedInst = institutions.filter(i => i.verificationStatus === 'verified');

    return {
      totalPledges: pledges.length,
      totalVolunteers: volunteers.length,
      totalApprovedActivities: approvedSubmissions.length,
      totalCompletedCampaigns: distinctCompletedCampaignIds.size,
      totalVerifiedInstitutions: verifiedInst.length
    };
  }

  // --- PLEDGE OPERATIONS ---
  getPledges(): DonorPledge[] {
    return this.get<DonorPledge[]>('pledges', INITIAL_PLEDGES);
  }

  recordPledge(pledgeData: Omit<DonorPledge, 'id' | 'pledgeCode' | 'createdAt'>): { success: boolean; pledge?: DonorPledge; error?: string } {
    const pledges = this.getPledges();
    
    // Strict duplication prevention by email
    const cleanEmail = pledgeData.email.trim().toLowerCase();
    const existing = pledges.find(p => p.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'A pledge is already recorded for this email address. Pledges are counted once.' };
    }

    if (pledgeData.age < 18) {
      return { success: false, error: 'Individuals must be at least 18 years of age to record an organ donation pledge in India.' };
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newPledge: DonorPledge = {
      ...pledgeData,
      email: cleanEmail,
      id: `plg-${Date.now()}`,
      pledgeCode: `VC-PLG-${randomSuffix}`,
      createdAt: new Date().toISOString()
    };

    pledges.push(newPledge);
    this.set('pledges', pledges);

    // Also register an authorized registration record for institutional follow-up
    this.createRegistrationRecord({
      registrationRef: `VC-REG-2026-${randomSuffix}`,
      participantName: pledgeData.fullName,
      email: cleanEmail,
      phoneMasked: pledgeData.phone ? `+91 ${pledgeData.phone.slice(0, 5)}-XXXXX` : '+91 Not provided',
      city: pledgeData.city,
      state: pledgeData.state,
      registrationDate: new Date().toISOString().split('T')[0],
      category: 'donor_pledge',
      organInterests: pledgeData.pledgedOrgans.includes('All eligible organs & tissues') 
        ? ['Kidney', 'Liver', 'Heart', 'Lungs', 'Corneas', 'Skin'] 
        : pledgeData.pledgedOrgans,
      status: 'pending',
      institutionId: 'inst-2', // Routed to regional partner center
      institutionName: 'Apollo Health City, Jubilee Hills',
      reviewHistory: []
    });

    return { success: true, pledge: newPledge };
  }

  // --- REGISTRATION MANAGEMENT (Hospital Admin & Reviewers) ---
  getRegistrations(scopeInstitutionId?: string): RegistrationRecord[] {
    const all = this.get<RegistrationRecord[]>('registrations', INITIAL_REGISTRATIONS);
    if (!scopeInstitutionId) return all;
    return all.filter(r => r.institutionId === scopeInstitutionId);
  }

  createRegistrationRecord(data: Omit<RegistrationRecord, 'id' | 'lastUpdated'>): RegistrationRecord {
    const all = this.get<RegistrationRecord[]>('registrations', INITIAL_REGISTRATIONS);
    const newRecord: RegistrationRecord = {
      ...data,
      id: `reg-${Date.now()}`,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    all.unshift(newRecord);
    this.set('registrations', all);
    return newRecord;
  }

  reviewRegistration(
    registrationId: string, 
    status: RegistrationStatus, 
    reviewerName: string, 
    reviewerId: string, 
    note: string
  ): boolean {
    const all = this.get<RegistrationRecord[]>('registrations', INITIAL_REGISTRATIONS);
    const idx = all.findIndex(r => r.id === registrationId);
    if (idx === -1) return false;

    all[idx].status = status;
    all[idx].assignedReviewerId = reviewerId;
    all[idx].assignedReviewerName = reviewerName;
    all[idx].internalNotes = note;
    all[idx].lastUpdated = new Date().toISOString().split('T')[0];

    const actionText = status === 'approved' ? 'Approved Participation' : status === 'rejected' ? 'Rejected' : 'Withdrawn';
    all[idx].reviewHistory.push({
      reviewer: reviewerName,
      timestamp: new Date().toLocaleString(),
      action: actionText,
      note
    });

    this.set('registrations', all);
    return true;
  }

  assignReviewer(registrationId: string, reviewerId: string, reviewerName: string): boolean {
    const all = this.get<RegistrationRecord[]>('registrations', INITIAL_REGISTRATIONS);
    const idx = all.findIndex(r => r.id === registrationId);
    if (idx === -1) return false;

    all[idx].assignedReviewerId = reviewerId;
    all[idx].assignedReviewerName = reviewerName;
    all[idx].lastUpdated = new Date().toISOString().split('T')[0];
    all[idx].reviewHistory.push({
      reviewer: 'Hospital Administrator',
      timestamp: new Date().toLocaleString(),
      action: `Assigned to ${reviewerName}`
    });

    this.set('registrations', all);
    return true;
  }

  getHospitalAdminStats(scopeInstitutionId?: string): HospitalAdminStats {
    const records = this.getRegistrations(scopeInstitutionId);
    
    const organCounts: Record<string, number> = {
      'Kidney': 0,
      'Liver': 0,
      'Heart': 0,
      'Lungs': 0,
      'Pancreas': 0,
      'Intestines': 0,
      'Corneas': 0,
      'Skin': 0,
      'Bone': 0
    };

    records.forEach(r => {
      r.organInterests.forEach(interest => {
        Object.keys(organCounts).forEach(organ => {
          if (interest.toLowerCase().includes(organ.toLowerCase())) {
            organCounts[organ]++;
          }
        });
      });
    });

    return {
      totalRegistrations: records.length,
      pendingRegistrations: records.filter(r => r.status === 'pending').length,
      approvedRegistrations: records.filter(r => r.status === 'approved').length,
      rejectedRegistrations: records.filter(r => r.status === 'rejected').length,
      withdrawnRegistrations: records.filter(r => r.status === 'withdrawn').length,
      volunteerRegistrations: records.filter(r => r.category === 'volunteer').length,
      campaignParticipation: records.filter(r => r.category === 'campaign_participant').length,
      organInterestCounts: organCounts,
      trendData: [
        { month: 'Jan', registrations: 3, approved: 2 },
        { month: 'Feb', registrations: 4, approved: 3 },
        { month: 'Mar', registrations: records.length, approved: records.filter(r => r.status === 'approved').length }
      ]
    };
  }

  // --- MISSIONS ---
  getMissions(): Mission[] {
    return this.get<Mission[]>('missions', INITIAL_MISSIONS);
  }

  // --- SUBMISSIONS ---
  getSubmissions(): MissionSubmission[] {
    return this.get<MissionSubmission[]>('submissions', INITIAL_SUBMISSIONS);
  }

  createSubmission(data: Omit<MissionSubmission, 'id' | 'status' | 'createdAt'>): MissionSubmission {
    const submissions = this.getSubmissions();
    const newSub: MissionSubmission = {
      ...data,
      id: `sub-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    submissions.unshift(newSub);
    this.set('submissions', submissions);
    return newSub;
  }

  reviewSubmission(submissionId: string, status: SubmissionStatus, reviewerId: string, reviewerName: string, feedback: string): boolean {
    const submissions = this.getSubmissions();
    const index = submissions.findIndex(s => s.id === submissionId);
    if (index === -1) return false;

    submissions[index].status = status;
    submissions[index].reviewerId = reviewerId;
    submissions[index].reviewerName = reviewerName;
    submissions[index].reviewerFeedback = feedback;
    submissions[index].reviewedAt = new Date().toISOString();

    this.set('submissions', submissions);

    if (status === 'approved') {
      this.evaluateCertificateEligibility(submissions[index].volunteerId, submissions[index].volunteerName);
    }

    return true;
  }

  // --- CERTIFICATES ---
  getCertificates(): Certificate[] {
    const raw = this.get<Certificate[]>('certificates', INITIAL_CERTIFICATES);
    // Normalize any legacy format records to ensure robust rendering
    return raw.map(c => {
      if (!c.category) {
        if (c.tier === 'gold') {
          c.category = 'outstanding_contribution';
          c.title = c.title || 'Outstanding Contribution Certificate';
          c.achievementDescription = c.achievementDescription || 'For meeting verified leadership and exceptional advocacy criteria in community organ and stem cell awareness.';
        } else if (c.tier === 'silver') {
          c.category = 'volunteer_participation';
          c.title = c.title || 'Volunteer Participation Certificate';
          c.achievementDescription = c.achievementDescription || 'In recognition of active, verified grassroots awareness activities and community education drives.';
        } else {
          c.category = 'awareness_completion';
          c.title = c.title || 'Awareness Completion Certificate';
          c.achievementDescription = c.achievementDescription || 'For completing the required awareness curriculum and demonstrating verified proficiency in Indian organ and stem cell donation facts.';
        }
      }
      return c;
    });
  }

  getAllCertificates(): Certificate[] {
    return this.getCertificates();
  }

  getCertificatesForVolunteer(volunteerId: string): Certificate[] {
    return this.getCertificates().filter(c => c.volunteerId === volunteerId && !c.isRevoked);
  }

  verifyCertificate(idOrHash: string): Certificate | null {
    const certs = this.getCertificates();
    const clean = idOrHash.trim().toUpperCase();
    return certs.find(c => 
      (c.certificateId.toUpperCase() === clean || c.qrVerificationHash.toUpperCase() === clean)
    ) || null;
  }

  revokeCertificate(certificateId: string, reason: string, adminName: string): boolean {
    const certs = this.getCertificates();
    const index = certs.findIndex(c => c.certificateId.toUpperCase() === certificateId.toUpperCase());
    if (index === -1) return false;
    certs[index].isRevoked = true;
    certs[index].revocationReason = reason || 'Revoked by authorized administrator';
    certs[index].revokedAt = new Date().toISOString();
    certs[index].revokedBy = adminName;
    this.set('certificates', certs);
    return true;
  }

  reinstateCertificate(certificateId: string): boolean {
    const certs = this.getCertificates();
    const index = certs.findIndex(c => c.certificateId.toUpperCase() === certificateId.toUpperCase());
    if (index === -1) return false;
    certs[index].isRevoked = false;
    delete certs[index].revocationReason;
    delete certs[index].revokedAt;
    delete certs[index].revokedBy;
    this.set('certificates', certs);
    return true;
  }

  evaluateCertificateEligibility(volunteerId: string, volunteerName: string): void {
    const submissions = this.getSubmissions().filter(s => s.volunteerId === volunteerId && s.status === 'approved');
    const existingCerts = this.getCertificatesForVolunteer(volunteerId);
    const existingCats = new Set(existingCerts.map(c => c.category));

    const totalApproved = submissions.length;
    const totalPledgesCollected = submissions.reduce((acc, s) => acc + (s.pledgesCollected || 0), 0);
    const totalCredits = submissions.reduce((acc, s) => acc + (s.creditsEarned || 0), 0);

    // Volunteer Participation: 1 approved activity or 50 credits or 10 pledges
    if (!existingCats.has('volunteer_participation') && (totalApproved >= 1 || totalCredits >= 50 || totalPledgesCollected >= 10)) {
      this.issueCertificate(volunteerId, volunteerName, 'volunteer_participation');
    }

    // Outstanding Contribution: 3 approved activities or 200 credits or 50 pledges
    if (!existingCats.has('outstanding_contribution') && (totalApproved >= 3 || totalCredits >= 200 || totalPledgesCollected >= 50)) {
      this.issueCertificate(volunteerId, volunteerName, 'outstanding_contribution');
    }
  }

  issueCertificate(volunteerId: string, recipientName: string, category: CertificateCategory | CertificateTier): Certificate {
    const certs = this.getCertificates();

    // Map legacy tiers to new categories if passed
    const normCategory: CertificateCategory = 
      category === 'gold' ? 'outstanding_contribution' :
      category === 'silver' ? 'volunteer_participation' :
      category === 'bronze' ? 'awareness_completion' :
      category;

    // Check if an unrevoked certificate of this category already exists
    const existing = certs.find(c => c.volunteerId === volunteerId && c.category === normCategory && !c.isRevoked);
    if (existing) return existing;

    const num = Math.floor(1000 + Math.random() * 9000);
    const prefixMap: Record<CertificateCategory, string> = {
      awareness_completion: 'AWR',
      volunteer_participation: 'VOL',
      outstanding_contribution: 'CTR'
    };
    const prefix = prefixMap[normCategory] || 'REC';
    const certId = `VC-${new Date().getFullYear()}-${prefix}-${num}`;
    const qrHash = `${num}-${prefix}-IND-VC-VERIFIED`;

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

    const newCert: Certificate = {
      id: `cert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      certificateId: certId,
      volunteerId,
      recipientName,
      category: normCategory,
      tier: normCategory === 'outstanding_contribution' ? 'gold' : normCategory === 'volunteer_participation' ? 'silver' : 'bronze',
      title: titleMap[normCategory],
      achievementDescription: descMap[normCategory],
      issueDate: new Date().toISOString().split('T')[0],
      qrVerificationHash: qrHash,
      isRevoked: false,
      issuedBy: 'VitalConnect Awareness Governance Board'
    };

    certs.push(newCert);
    this.set('certificates', certs);
    return newCert;
  }

  // --- INSTITUTIONS ---
  getInstitutions(): Institution[] {
    return this.get<Institution[]>('institutions', INITIAL_INSTITUTIONS);
  }

  registerInstitution(data: Omit<Institution, 'id' | 'verificationStatus' | 'createdAt'>): Institution {
    const institutions = this.getInstitutions();
    const newInst: Institution = {
      ...data,
      id: `inst-${Date.now()}`,
      verificationStatus: 'pending',
      createdAt: new Date().toISOString()
    };
    institutions.push(newInst);
    this.set('institutions', institutions);
    return newInst;
  }

  updateInstitutionStatus(id: string, status: VerificationStatus, reason?: string): boolean {
    const institutions = this.getInstitutions();
    const index = institutions.findIndex(i => i.id === id);
    if (index === -1) return false;

    institutions[index].verificationStatus = status;
    if (status === 'verified') {
      institutions[index].verifiedAt = new Date().toISOString();
    } else if (status === 'rejected') {
      institutions[index].rejectionReason = reason;
    }

    this.set('institutions', institutions);
    return true;
  }

  // --- USERS & AUTHENTICATION ---
  getUsers(): UserProfile[] {
    return this.get<UserProfile[]>('users', INITIAL_USERS);
  }

  getUserById(id: string): UserProfile | null {
    const users = this.getUsers();
    return users.find(u => u.id === id) || null;
  }

  getUserByEmail(email: string): UserProfile | null {
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase() === email.trim().toLowerCase()) || null;
  }

  async registerVolunteer(data: {
    fullName: string;
    email: string;
    phone?: string;
    city: string;
    state: string;
    password: string;
  }): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.fullName.trim();

    if (!cleanName || !cleanEmail || !data.city.trim() || !data.state.trim()) {
      return { success: false, error: 'All registration profile fields are required.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (!data.password || data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters in length.' };
    }

    const users = this.getUsers();
    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, error: 'An account is already registered with this email address.' };
    }

    const salt = generateSalt(16);
    const passwordHash = await hashPassword(data.password, salt);

    const newUser: UserProfile = {
      id: `vol-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      email: cleanEmail,
      fullName: cleanName,
      role: 'volunteer',
      status: 'active',
      phone: data.phone?.trim() || '',
      city: data.city.trim(),
      state: data.state.trim(),
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    users.push(newUser);
    this.set('users', users);

    this.recordAuditLog({
      actorId: newUser.id,
      actorName: newUser.fullName,
      actorRole: 'volunteer',
      action: 'VOLUNTEER_REGISTERED',
      entityType: 'USER',
      entityId: newUser.id,
      details: `New volunteer account created for ${cleanEmail}`
    });

    return { success: true, user: newUser };
  }

  async authenticateUser(email: string, password: string): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return { success: false, error: 'Invalid email address or password.' };
    }

    // Verify Password Hash
    let isPasswordValid = false;
    if (user.passwordHash && user.salt) {
      const calculatedHash = await hashPassword(password, user.salt);
      isPasswordValid = (calculatedHash === user.passwordHash);
    }

    // Fallback verification for default seed accounts
    if (!isPasswordValid) {
      const seedDefaults: Record<string, string> = {
        'rohit.murthy@vitalconnect.org': 'Volunteer@123',
        'ananya.reviewer@apollohealth.com': 'Hospital@123',
        'admin.transplant@apollohealth.com': 'Hospital@123',
        'national.director@vitalconnect.org': 'Admin@123'
      };
      if (seedDefaults[cleanEmail] && seedDefaults[cleanEmail] === password) {
        isPasswordValid = true;
      }
    }

    if (!isPasswordValid) {
      return { success: false, error: 'Invalid email address or password.' };
    }

    // Account Status Verification
    if (user.status === 'suspended') {
      return { 
        success: false, 
        error: 'This account has been suspended by platform administration. Access to protected features is revoked.' 
      };
    }

    if (user.status === 'pending') {
      return { 
        success: false, 
        error: `Your account is pending verification (Ref: ${user.applicationRef || 'Under Review'}). Access has not been granted yet.` 
      };
    }

    // Role-specific Institutional Verification Check for Hospital Admins
    if (user.role === 'hospital_admin' || user.role === 'hospital_reviewer') {
      if (user.institutionId) {
        const institutions = this.getInstitutions();
        const inst = institutions.find(i => i.id === user.institutionId);
        if (!inst || inst.verificationStatus !== 'verified') {
          return {
            success: false,
            error: 'Associated hospital institution has not received verified administrative approval. Access denied.'
          };
        }
      }
    }

    // Update lastLoginAt
    user.lastLoginAt = new Date().toISOString();
    this.set('users', users);

    this.recordAuditLog({
      actorId: user.id,
      actorName: user.fullName,
      actorRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'USER',
      entityId: user.id,
      details: `Successful login from ${user.email} (${user.role})`
    });

    return { success: true, user };
  }

  updateUserStatus(userId: string, newStatus: AccountStatus, adminName: string): boolean {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;

    const oldStatus = users[idx].status;
    users[idx].status = newStatus;
    this.set('users', users);

    this.recordAuditLog({
      actorId: 'admin-action',
      actorName: adminName,
      actorRole: 'platform_admin',
      action: 'USER_STATUS_CHANGE',
      entityType: 'USER',
      entityId: userId,
      details: `Changed account status of ${users[idx].email} from ${oldStatus} to ${newStatus}`
    });

    return true;
  }

  // --- HOSPITAL APPLICATIONS & INSTITUTIONAL VERIFICATION ---
  getHospitalApplications(): HospitalApplication[] {
    return this.get<HospitalApplication[]>('hospital_applications', INITIAL_APPLICATIONS);
  }

  getHospitalApplicationByRef(ref: string): HospitalApplication | null {
    const apps = this.getHospitalApplications();
    const cleanRef = ref.trim().toUpperCase();
    return apps.find(a => a.referenceNumber.toUpperCase() === cleanRef || a.adminEmail.toLowerCase() === ref.trim().toLowerCase()) || null;
  }

  async submitHospitalApplication(data: {
    hospitalName: string;
    registrationNumber: string;
    state: string;
    city: string;
    address: string;
    officialEmail: string;
    officialPhone: string;
    nodalOfficerName: string;
    adminName: string;
    adminDesignation: string;
    adminEmail: string;
    adminPhone: string;
    password: string;
    documentName?: string;
    documentSize?: string;
  }): Promise<{ success: boolean; referenceNumber?: string; application?: HospitalApplication; error?: string }> {
    const cleanEmail = data.adminEmail.trim().toLowerCase();
    const cleanOfficialEmail = data.officialEmail.trim().toLowerCase();
    const cleanRegNo = data.registrationNumber.trim().toUpperCase();

    if (!data.hospitalName.trim() || !cleanRegNo || !data.city.trim() || !data.state.trim() || !cleanEmail || !data.adminName.trim()) {
      return { success: false, error: 'Please provide all required hospital and administrator details.' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail) || !emailRegex.test(cleanOfficialEmail)) {
      return { success: false, error: 'Please enter valid official email addresses.' };
    }

    if (!data.password || data.password.length < 6) {
      return { success: false, error: 'Administrator password must be at least 6 characters.' };
    }

    const apps = this.getHospitalApplications();
    const existingApp = apps.find(a => a.registrationNumber.toUpperCase() === cleanRegNo && a.status !== 'REJECTED');
    if (existingApp) {
      return { 
        success: false, 
        error: `An application with registration number ${cleanRegNo} is already in state ${existingApp.status} (Ref: ${existingApp.referenceNumber}).` 
      };
    }

    const users = this.getUsers();
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: `An account with email ${cleanEmail} already exists in the system.` };
    }

    const refNumber = `HA-APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const salt = generateSalt(16);
    const passwordHash = await hashPassword(data.password, salt);

    const newApplication: HospitalApplication = {
      id: `app-${Date.now()}`,
      referenceNumber: refNumber,
      hospitalName: data.hospitalName.trim(),
      registrationNumber: cleanRegNo,
      state: data.state.trim(),
      city: data.city.trim(),
      address: data.address.trim(),
      officialEmail: cleanOfficialEmail,
      officialPhone: data.officialPhone.trim(),
      nodalOfficerName: data.nodalOfficerName.trim() || data.adminName.trim(),
      adminName: data.adminName.trim(),
      adminDesignation: data.adminDesignation.trim(),
      adminEmail: cleanEmail,
      adminPhone: data.adminPhone.trim(),
      adminPasswordHash: passwordHash,
      adminSalt: salt,
      documentName: data.documentName || 'Institutional_Proof.pdf',
      documentSize: data.documentSize || '1.2 MB',
      documentUploadedAt: new Date().toISOString(),
      status: 'PENDING_VERIFICATION',
      submittedAt: new Date().toISOString(),
      auditTrail: [
        {
          action: 'APPLICATION_SUBMITTED',
          actor: data.adminName.trim(),
          timestamp: new Date().toLocaleString(),
          note: `Application registered with Govt License / Reg No: ${cleanRegNo}. Pending institutional verification.`
        }
      ]
    };

    apps.unshift(newApplication);
    this.set('hospital_applications', apps);

    // Create corresponding pending user account - strictly NO dashboard access granted
    const pendingUser: UserProfile = {
      id: `hosp-${Date.now()}`,
      email: cleanEmail,
      fullName: data.adminName.trim(),
      role: 'hospital_admin',
      status: 'pending', // PENDING: protected access disabled
      phone: data.adminPhone.trim(),
      state: data.state.trim(),
      city: data.city.trim(),
      applicationRef: refNumber,
      salt,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(pendingUser);
    this.set('users', users);

    this.recordAuditLog({
      actorId: pendingUser.id,
      actorName: pendingUser.fullName,
      actorRole: 'hospital_admin',
      action: 'HOSPITAL_APPLICATION_SUBMITTED',
      entityType: 'HOSPITAL_APPLICATION',
      entityId: refNumber,
      details: `New institutional application from ${data.hospitalName} (Reg: ${cleanRegNo})`
    });

    return { success: true, referenceNumber: refNumber, application: newApplication };
  }

  reviewHospitalApplication(
    applicationId: string, 
    newStatus: HospitalVerificationStatus, 
    reviewerName: string, 
    reviewerId: string, 
    notes?: string
  ): boolean {
    const apps = this.getHospitalApplications();
    const appIndex = apps.findIndex(a => a.id === applicationId);
    if (appIndex === -1) return false;

    const app = apps[appIndex];
    const oldStatus = app.status;
    app.status = newStatus;
    app.reviewedAt = new Date().toISOString();
    app.reviewedBy = reviewerName;
    app.reviewerNotes = notes || '';
    app.auditTrail.push({
      action: `STATUS_CHANGED_TO_${newStatus}`,
      actor: reviewerName,
      timestamp: new Date().toLocaleString(),
      note: notes || `Verification status updated from ${oldStatus} to ${newStatus}`
    });

    this.set('hospital_applications', apps);

    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === app.adminEmail.toLowerCase());

    if (newStatus === 'APPROVED') {
      // Create or activate verified Institution record
      const institutions = this.getInstitutions();
      let inst = institutions.find(i => i.officialRegistrationNo.toUpperCase() === app.registrationNumber.toUpperCase());
      const instId = inst ? inst.id : `inst-${Date.now()}`;

      if (!inst) {
        inst = {
          id: instId,
          name: app.hospitalName,
          officialRegistrationNo: app.registrationNumber,
          state: app.state,
          city: app.city,
          contactEmail: app.officialEmail,
          nodalOfficerName: app.nodalOfficerName,
          verificationStatus: 'verified',
          verifiedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        institutions.push(inst);
      } else {
        inst.verificationStatus = 'verified';
        inst.verifiedAt = new Date().toISOString();
      }
      this.set('institutions', institutions);

      // Activate administrator account
      if (userIndex !== -1) {
        users[userIndex].status = 'active';
        users[userIndex].institutionId = instId;
        users[userIndex].institutionName = app.hospitalName;
        this.set('users', users);
      }
    } else if (newStatus === 'REJECTED') {
      if (userIndex !== -1) {
        users[userIndex].status = 'suspended';
        this.set('users', users);
      }
    } else if (newStatus === 'SUSPENDED') {
      if (userIndex !== -1) {
        users[userIndex].status = 'suspended';
        this.set('users', users);
      }
      // Also update institution status
      const institutions = this.getInstitutions();
      const inst = institutions.find(i => i.officialRegistrationNo.toUpperCase() === app.registrationNumber.toUpperCase());
      if (inst) {
        inst.verificationStatus = 'suspended';
        this.set('institutions', institutions);
      }
    }

    this.recordAuditLog({
      actorId: reviewerId,
      actorName: reviewerName,
      actorRole: 'platform_admin',
      action: `HOSPITAL_APPLICATION_${newStatus}`,
      entityType: 'HOSPITAL_APPLICATION',
      entityId: app.referenceNumber,
      details: `Application ${app.referenceNumber} for ${app.hospitalName} changed to ${newStatus}. Note: ${notes || 'None'}`
    });

    return true;
  }

  // --- AUDIT LOGGING ---
  getAuditLogs(): AuditLogEntry[] {
    return this.get<AuditLogEntry[]>('audit_logs', [
      {
        id: 'log-seed-1',
        timestamp: '2025-02-01 14:20',
        actorId: 'admin-founder',
        actorName: 'Dr. K. S. Ramanathan',
        actorRole: 'platform_admin',
        action: 'INSTITUTION_VERIFIED',
        entityType: 'INSTITUTION',
        entityId: 'inst-2',
        details: 'Approved Apollo Health City, Jubilee Hills after state gazette license verification.'
      },
      {
        id: 'log-seed-2',
        timestamp: '2026-03-01 10:15',
        actorId: 'hosp-fortis',
        actorName: 'Dr. Surendra Kashyap',
        actorRole: 'hospital_admin',
        action: 'APPLICATION_SUBMITTED',
        entityType: 'HOSPITAL_APPLICATION',
        entityId: 'HA-APP-2026-4412',
        details: 'Submitted Fortis Escorts Heart Institute application. Awaiting institutional review.'
      }
    ]);
  }

  recordAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toLocaleString()
    };
    logs.unshift(newLog);
    if (logs.length > 250) logs.pop();
    this.set('audit_logs', logs);
  }
}

export const db = new DatabaseService();
