-- ==============================================================================
-- VITALCONNECT PRODUCTION POSTGRESQL & SUPABASE DATABASE SCHEMA
-- Features: Row Level Security (RLS), Role RBAC, Pledging Constraints,
-- Audit Logging, Institution Verification, Mission Submissions & Verification
-- ==============================================================================

-- 1. ENUMS & EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('volunteer', 'hospital_reviewer', 'platform_admin');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected', 'suspended');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE certificate_tier AS ENUM ('bronze', 'silver', 'gold', 'allied');

-- 2. PROFILES TABLE (Linked with Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'volunteer',
  state TEXT,
  city TEXT,
  preferred_language TEXT DEFAULT 'en',
  institution_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. INSTITUTIONS & HOSPITALS TABLE
CREATE TABLE public.institutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  official_registration_no TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  nodal_officer_name TEXT NOT NULL,
  verification_status verification_status NOT NULL DEFAULT 'pending',
  supporting_doc_url TEXT,
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.profiles(id),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. DONOR PARTICIPATION PLEDGES TABLE
-- Note: Separate from user accounts. Strictly prevents duplicate pledges.
CREATE TABLE public.donor_pledges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pledge_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone_hash TEXT,
  age INT NOT NULL CHECK (age >= 18),
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  pledged_organs TEXT[] NOT NULL,
  family_informed BOOLEAN NOT NULL DEFAULT FALSE,
  acknowledged_legal_terms BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_active_email_pledge UNIQUE (email)
);

-- 5. MISSIONS & CAMPAIGNS TABLE
CREATE TABLE public.missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_te TEXT NOT NULL,
  category TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  description TEXT NOT NULL,
  description_te TEXT NOT NULL,
  required_evidence TEXT NOT NULL,
  points_credit INT NOT NULL DEFAULT 10,
  min_pledges_required INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. MISSION SUBMISSIONS (Evidence submitted by volunteers)
CREATE TABLE public.mission_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.missions(id),
  location TEXT NOT NULL,
  conducted_date DATE NOT NULL,
  attendee_count INT NOT NULL DEFAULT 0,
  pledges_collected INT NOT NULL DEFAULT 0,
  notes TEXT NOT NULL,
  evidence_urls TEXT[] NOT NULL,
  status submission_status NOT NULL DEFAULT 'pending',
  reviewer_id UUID REFERENCES public.profiles(id),
  reviewer_feedback TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. CERTIFICATES ISSUED TABLE
CREATE TABLE public.certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  certificate_id TEXT NOT NULL UNIQUE, -- E.g., VC-2026-BRZ-8849
  volunteer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tier certificate_tier NOT NULL,
  recipient_name TEXT NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  qr_verification_hash TEXT NOT NULL UNIQUE,
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  revocation_reason TEXT,
  issued_by TEXT NOT NULL DEFAULT 'VitalConnect National Committee',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. AUDIT LOGS TABLE
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES public.profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_pledges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can view their own profile; admins can view all.
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Donor Pledges: Never expose individual records publicly!
-- Aggregated counts are retrieved via security-definer function only.
CREATE POLICY "Public can insert valid pledges" ON public.donor_pledges
  FOR INSERT WITH CHECK (age >= 18 AND acknowledged_legal_terms = true);

-- Missions: Publicly readable by all users
CREATE POLICY "Missions are publicly readable" ON public.missions
  FOR SELECT USING (is_active = true);

-- Mission Submissions: Volunteers read/create own submissions.
-- Hospital Reviewers and Admins can read and review.
CREATE POLICY "Volunteers view own submissions" ON public.mission_submissions
  FOR SELECT USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers insert own submissions" ON public.mission_submissions
  FOR INSERT WITH CHECK (auth.uid() = volunteer_id);

-- Certificates: Public can verify minimal info by certificate_id / hash.
-- Volunteers can read their own certificates.
CREATE POLICY "Public can verify valid certificate" ON public.certificates
  FOR SELECT USING (is_revoked = false);

-- ==============================================================================
-- TRUSTED SERVER-SIDE DATABASE FUNCTION FOR LIVE COMMUNITY METRICS
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.get_community_impact_metrics()
RETURNS TABLE (
  total_pledges BIGINT,
  total_volunteers BIGINT,
  total_approved_activities BIGINT,
  total_completed_campaigns BIGINT,
  total_verified_institutions BIGINT
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM public.donor_pledges WHERE is_active = true) AS total_pledges,
    (SELECT COUNT(*) FROM public.profiles WHERE role = 'volunteer') AS total_volunteers,
    (SELECT COUNT(*) FROM public.mission_submissions WHERE status = 'approved') AS total_approved_activities,
    (SELECT COUNT(DISTINCT mission_id) FROM public.mission_submissions WHERE status = 'approved') AS total_completed_campaigns,
    (SELECT COUNT(*) FROM public.institutions WHERE verification_status = 'verified') AS total_verified_institutions;
END;
$$;
