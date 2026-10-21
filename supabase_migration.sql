-- ==============================================================================
-- VITALCONNECT PRODUCTION SUPABASE MIGRATION (AUDITED & HARDENED REVISION)
-- ==============================================================================
-- Security & Integrity Audits Enforced:
-- 1. Drops ALL existing policies on public.donors and public.hospitals to prevent
--    permissive bypasses (in PostgreSQL, permissive policies evaluate with OR).
-- 2. Enforces Column-Level Security (CLS) on public.donors so identity_number,
--    medical_history, and signature cannot be queried even via raw API calls.
-- 3. Restricts SECURITY DEFINER function with safe search_path = public, pg_temp
--    and explicit execution grants.
-- 4. Strictly prevents hospital self-approval or impersonation by revoking UPDATE
--    and enforcing cryptographic JWT matching and false approval state on INSERT.
-- 5. Does NOT add a hard unique constraint on donors.email (deduplication handled
--    safely via distinct query aggregation to prevent migration failures).
-- 6. Public registrations can pure-INSERT with status 'pending' without needing
--    or obtaining any SELECT privileges on private donor records.
-- 7. Live impact count strictly includes genuinely verified/approved records only.
-- 8. Includes a clearly labelled, synthetic test-only workflow (no real hospitals).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CREATE HOSPITALS REGISTRY TABLE (NON-DESTRUCTIVE IF EXISTS)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.hospitals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  hospital_name TEXT NOT NULL,
  registration_number TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  official_email TEXT NOT NULL UNIQUE,
  official_phone TEXT,
  nodal_officer TEXT,
  admin_name TEXT,
  admin_designation TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_at TIMESTAMPTZ,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. DROP ALL EXISTING POLICIES ON DONORS & HOSPITALS TO REMOVE PERMISSIVE BYPASSES
-- ------------------------------------------------------------------------------
DO $$
DECLARE
    pol RECORD;
BEGIN
    -- Drop existing policies on donors
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'donors'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.donors', pol.policyname);
    END LOOP;

    -- Drop existing policies on hospitals
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'hospitals'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.hospitals', pol.policyname);
    END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 3. HARDEN SCHEMAS & FORCE ROW LEVEL SECURITY (NON-DESTRUCTIVE)
-- ------------------------------------------------------------------------------
-- Ensure donors table defaults new registrations strictly to 'pending'
ALTER TABLE IF EXISTS public.donors ALTER COLUMN status SET DEFAULT 'pending';
ALTER TABLE IF EXISTS public.donors ALTER COLUMN registered_at SET DEFAULT NOW();

-- Enable and FORCE Row Level Security on both tables (prevents table owner bypass)
ALTER TABLE IF EXISTS public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.donors FORCE ROW LEVEL SECURITY;

ALTER TABLE IF EXISTS public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.hospitals FORCE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 4. STRICT PRIVILEGE BOUNDARIES (REVOKE & COLUMN-LEVEL GRANTS)
-- ------------------------------------------------------------------------------
-- Revoke all default table-wide privileges from anon, authenticated, and public
REVOKE ALL ON public.donors FROM anon, authenticated, public;
REVOKE ALL ON public.hospitals FROM anon, authenticated, public;

-- Grant INSERT on non-sensitive registration fields only to anon and authenticated.
-- CRITICAL: identity_number, medical_history, signature, and home address are NOT granted!
GRANT INSERT (
  full_name,
  email,
  phone,
  age,
  gender,
  blood_group,
  state,
  district,
  status,
  registered_at,
  date_of_birth
) ON public.donors TO anon, authenticated;

-- Grant SELECT only on explicitly permitted non-sensitive fields to authenticated users.
-- CRITICAL: identity_number, medical_history, and signature CANNOT be selected!
GRANT SELECT (
  id,
  full_name,
  email,
  phone,
  age,
  gender,
  blood_group,
  state,
  district,
  status,
  registered_at,
  date_of_birth
) ON public.donors TO authenticated;

-- Strict immutability: Revoke UPDATE and DELETE on donors from public roles
REVOKE UPDATE, DELETE ON public.donors FROM anon, authenticated;

-- Hospitals: Authenticated users can insert their own application and view their own profile.
-- UPDATE and DELETE on hospitals are revoked to prevent self-approval or privilege escalation.
GRANT SELECT, INSERT ON public.hospitals TO authenticated;
REVOKE UPDATE, DELETE ON public.hospitals FROM anon, authenticated;

-- Service role retains full administrative capabilities for backend maintenance
GRANT ALL ON public.donors TO service_role;
GRANT ALL ON public.hospitals TO service_role;

-- ------------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY POLICIES FOR PUBLIC.DONORS
-- ------------------------------------------------------------------------------
-- A) Public Registration: Enforce valid data and strictly 'pending' status.
-- Prevents public callers from setting status to 'approved' or 'verified'.
CREATE POLICY "donors_public_insert_pending_only"
ON public.donors
FOR INSERT
TO anon, authenticated
WITH CHECK (
  age >= 18 AND
  full_name IS NOT NULL AND
  email IS NOT NULL AND
  (status IS NULL OR status = 'pending')
);

-- B) Hospital Reviewers: Can only SELECT donor records if authenticated AND belongs
-- to an approved hospital record in public.hospitals.
CREATE POLICY "donors_approved_hospitals_select_only"
ON public.donors
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.hospitals
    WHERE (
      public.hospitals.user_id = auth.uid() OR
      public.hospitals.id = auth.uid()
    )
    AND public.hospitals.is_approved = true
  )
);

-- ------------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY POLICIES FOR PUBLIC.HOSPITALS
-- ------------------------------------------------------------------------------
-- A) Read Profile: Hospital users can only read their own linked hospital record.
CREATE POLICY "hospitals_read_own_profile"
ON public.hospitals
FOR SELECT
TO authenticated
USING (
  auth.uid() = id OR
  auth.uid() = user_id
);

-- B) Insert Application: Hospitals can submit an application, but user_id / id must
-- match the caller's JWT, official_email must match JWT email, and is_approved is
-- strictly locked to FALSE (prevents self-approval or impersonation).
CREATE POLICY "hospitals_insert_unapproved_application"
ON public.hospitals
FOR INSERT
TO authenticated
WITH CHECK (
  (user_id = auth.uid() OR id = auth.uid()) AND
  official_email = (auth.jwt() ->> 'email') AND
  is_approved = false AND
  approved_at IS NULL AND
  approved_by IS NULL
);

-- Note: NO UPDATE POLICY exists for public.hospitals.
-- Approvals and revocations can only be performed by a trusted administrator
-- via the Supabase Dashboard Table Editor / SQL Editor using service_role!

-- ------------------------------------------------------------------------------
-- 7. LIVE PUBLIC IMPACT COUNTER (SECURITY DEFINER WITH SAFE SEARCH_PATH)
-- Strictly counts verified or approved registrations. Excludes pending, rejected, or null.
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_live_donor_count()
RETURNS BIGINT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
  SELECT COUNT(DISTINCT lower(email))
  FROM public.donors
  WHERE lower(status) IN ('verified', 'approved');
$$;

-- Revoke default public execution privileges and grant explicitly to public API roles
REVOKE EXECUTE ON FUNCTION public.get_live_donor_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_live_donor_count() TO anon, authenticated;

-- ------------------------------------------------------------------------------
-- 8. REALTIME REPLICATION (NON-DESTRUCTIVE)
-- ------------------------------------------------------------------------------
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.donors;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;

-- ==============================================================================
-- 9. TEST-ONLY ONBOARDING WORKFLOW (DO NOT RUN IN PRODUCTION WITH REAL DATA)
-- This snippet is strictly for QA verification of an approved test hospital account.
-- Replace <REPLACE_WITH_TEST_USER_UUID> and <REPLACE_WITH_TEST_USER_EMAIL> with
-- the actual credentials of a dedicated QA test user created in Supabase Auth.
-- ==============================================================================
/*
-- STEP 1: Verify test user exists in auth.users
-- SELECT id, email FROM auth.users WHERE email = 'qa.hospital.tester@example.com';

-- STEP 2: Insert or link the synthetic approved test hospital
INSERT INTO public.hospitals (
  user_id,
  hospital_name,
  registration_number,
  state,
  city,
  official_email,
  official_phone,
  nodal_officer,
  admin_name,
  admin_designation,
  is_approved,
  approved_at
)
VALUES (
  '<REPLACE_WITH_TEST_USER_UUID>',
  'Synthetic QA Evaluation Hospital (Test Only)',
  'TEST-QA-EVAL-0001',
  'Telangana',
  'Hyderabad',
  '<REPLACE_WITH_TEST_USER_EMAIL>',
  '+91 99999 00000',
  'Dr. QA Coordinator (Test)',
  'QA Medical Administrator (Test)',
  'Chief Medical Officer (Test)',
  true,
  NOW()
)
ON CONFLICT (official_email) DO UPDATE
SET user_id = EXCLUDED.user_id,
    is_approved = true,
    approved_at = NOW();
*/
