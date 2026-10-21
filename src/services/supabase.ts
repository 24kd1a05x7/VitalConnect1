import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Environment variable retrieval with URL sanitization (strips accidental /rest/v1 or trailing slashes)
const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseUrl = rawUrl 
  ? rawUrl.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '') 
  : '';

const supabasePublishableKey = 
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl && 
    supabaseUrl.trim() !== '' && 
    supabasePublishableKey && 
    supabasePublishableKey.trim() !== ''
  );
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabasePublishableKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

/**
 * Authorized Donor Record (Least-Privilege Interface)
 * Strictly excludes sensitive fields: identity_number, medical_history, signature
 */
export interface AuthorizedDonorRecord {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  age: number;
  gender?: string;
  blood_group?: string;
  state?: string;
  district?: string;
  status: string;
  registered_at?: string;
}

export interface HospitalProfile {
  id: string;
  hospital_name: string;
  registration_number: string;
  state: string;
  city: string;
  official_email: string;
  official_phone?: string;
  nodal_officer?: string;
  admin_name?: string;
  admin_designation?: string;
  is_approved: boolean;
  approved_at?: string;
  created_at: string;
}

export interface SupabaseConnectionTestResult {
  connected: boolean;
  message: string;
  url?: string;
  authOperational?: boolean;
  tableCheck?: {
    checked: boolean;
    accessible: boolean;
    error?: string;
  };
  error?: string;
}

/**
 * Safely tests connection to the configured Supabase project
 */
export async function testSupabaseConnection(): Promise<SupabaseConnectionTestResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      connected: false,
      message: 'Supabase is not configured. Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY.',
    };
  }

  try {
    // 1. Verify Auth endpoint reachable
    const { error: authError } = await supabase.auth.getSession();
    if (authError) {
      return {
        connected: false,
        url: supabaseUrl,
        authOperational: false,
        message: `Connected to endpoint, but authentication service returned an error: ${authError.message}`,
        error: authError.message,
      };
    }

    // 2. Perform a safe head check on donors table
    const { error: tableError } = await supabase
      .from('donors')
      .select('id', { count: 'exact', head: true });

    return {
      connected: true,
      url: supabaseUrl,
      authOperational: true,
      tableCheck: {
        checked: true,
        accessible: !tableError,
        error: tableError?.message,
      },
      message: 'Supabase connection established successfully and verified safe.',
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return {
      connected: false,
      url: supabaseUrl,
      message: `Failed to connect to Supabase: ${errorMsg}`,
      error: errorMsg,
    };
  }
}

export interface HospitalApprovalStatus {
  hasApplication: boolean;
  approved: boolean;
  hospital?: HospitalProfile;
  error?: string;
}

/**
 * FEATURE 1: Check if an authenticated user belongs to an approved hospital.
 * Distinguishes between:
 * 1. Approved hospital (hasApplication = true, approved = true)
 * 2. Pending hospital application (hasApplication = true, approved = false)
 * 3. No application submitted yet (hasApplication = false, approved = false)
 */
export async function checkHospitalApproval(
  userId: string,
  userEmail?: string
): Promise<HospitalApprovalStatus> {
  if (!supabase) return { hasApplication: false, approved: false, error: 'Supabase client not initialized' };

  try {
    // 1. Query public.hospitals by primary ID or user_id
    const { data: byIdData, error: byIdError } = await supabase
      .from('hospitals')
      .select('*')
      .or(`id.eq.${userId},user_id.eq.${userId}`)
      .maybeSingle();

    if (!byIdError && byIdData) {
      const isApproved = Boolean(
        byIdData.is_approved === true || 
        byIdData.status === 'approved' || 
        byIdData.status === 'verified'
      );
      return {
        hasApplication: true,
        approved: isApproved,
        hospital: byIdData as HospitalProfile,
        error: isApproved 
          ? undefined 
          : 'Your institutional application has been recorded and is currently pending official verification by the State Organ Transplant Authority.'
      };
    }

    // 2. Query public.hospitals by official email if provided
    if (userEmail) {
      const { data: byEmailData, error: byEmailErr } = await supabase
        .from('hospitals')
        .select('*')
        .or(`official_email.eq.${userEmail},contact_email.eq.${userEmail}`)
        .maybeSingle();

      if (!byEmailErr && byEmailData) {
        const isApproved = Boolean(
          byEmailData.is_approved === true || 
          byEmailData.status === 'approved' || 
          byEmailData.status === 'verified'
        );
        return {
          hasApplication: true,
          approved: isApproved,
          hospital: byEmailData as HospitalProfile,
          error: isApproved 
            ? undefined 
            : 'Your institutional application has been recorded and is currently pending official verification by the State Organ Transplant Authority.'
        };
      }
    }

    return {
      hasApplication: false,
      approved: false,
      error: 'No institutional application found for this account. Please submit an application.'
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { hasApplication: false, approved: false, error: msg };
  }
}

/**
 * Submit a new hospital application for an already authenticated user.
 * Strictly binds user_id and id to auth.uid() with is_approved = false.
 */
export async function submitAuthenticatedHospitalApplication(data: {
  hospitalName: string;
  registrationNumber: string;
  state: string;
  city: string;
  officialPhone?: string;
  nodalOfficerName?: string;
  adminName?: string;
  adminDesignation?: string;
}): Promise<{ success: boolean; hospital?: HospitalProfile; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase client not initialized' };

  try {
    const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
    if (sessionErr || !sessionData?.session?.user) {
      return { success: false, error: 'User is not currently authenticated with Supabase.' };
    }

    const sessionUser = sessionData.session.user;

    const { data: newHospital, error: insertError } = await supabase
      .from('hospitals')
      .insert([
        {
          id: sessionUser.id,
          user_id: sessionUser.id,
          hospital_name: data.hospitalName.trim(),
          registration_number: data.registrationNumber.trim(),
          state: data.state.trim(),
          city: data.city.trim(),
          official_email: sessionUser.email,
          official_phone: data.officialPhone?.trim() || null,
          nodal_officer: data.nodalOfficerName?.trim() || null,
          admin_name: data.adminName?.trim() || null,
          admin_designation: data.adminDesignation?.trim() || null,
          is_approved: false
        }
      ])
      .select('*')
      .single();

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    return { success: true, hospital: newHospital as HospitalProfile };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, error: msg };
  }
}

/**
 * FEATURE 2: Fetch authorized donor records with least-privilege scoping.
 * Explicitly excludes identity_number, medical_history, and signature!
 * Never display home addresses, identity numbers, signatures, or full medical history.
 */
export async function fetchAuthorizedDonors(options?: {
  search?: string;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{ success: boolean; records: AuthorizedDonorRecord[]; totalCount: number; error?: string }> {
  if (!supabase) return { success: false, records: [], totalCount: 0, error: 'Supabase client not initialized' };

  try {
    let query = supabase
      .from('donors')
      .select('id, full_name, email, phone, age, gender, blood_group, state, district, status, registered_at', { count: 'exact' });

    if (options?.status && options.status !== 'all') {
      query = query.eq('status', options.status);
    }

    if (options?.search && options.search.trim() !== '') {
      const term = options.search.trim();
      query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,district.ilike.%${term}%,blood_group.ilike.%${term}%`);
    }

    query = query.order('registered_at', { ascending: false, nullsFirst: false });

    if (options?.limit) {
      const from = options.offset || 0;
      const to = from + options.limit - 1;
      query = query.range(from, to);
    }

    const { data, count, error } = await query;

    if (error) {
      return { success: false, records: [], totalCount: 0, error: error.message };
    }

    return {
      success: true,
      records: (data || []) as AuthorizedDonorRecord[],
      totalCount: count ?? (data?.length || 0)
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, records: [], totalCount: 0, error: msg };
  }
}

/**
 * FEATURE 3: Register a new valid donor record in Supabase.
 * Pure INSERT without SELECT requirements, ensuring public registration works
 * even when anon has zero SELECT privileges on private donor records.
 */
export async function registerDonorInSupabase(donor: {
  fullName: string;
  email: string;
  phone?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  state?: string;
  district?: string;
}): Promise<{ success: boolean; error?: string }> {
  if (!supabase) {
    return { 
      success: false, 
      error: 'The registration server is currently unreachable. Please verify your connection.' 
    };
  }

  const cleanEmail = donor.email.trim().toLowerCase();

  try {
    // Pure INSERT of permitted non-sensitive fields only
    // Never appends .select() so anonymous visitors can insert without SELECT privileges
    const { error } = await supabase
      .from('donors')
      .insert([
        {
          full_name: donor.fullName.trim(),
          email: cleanEmail,
          phone: donor.phone?.trim() || null,
          age: donor.age || 25,
          gender: donor.gender || 'Not specified',
          blood_group: donor.bloodGroup || 'General',
          state: donor.state || 'National',
          district: donor.district || 'General',
          status: 'pending',
          registered_at: new Date().toISOString()
        }
      ]);

    if (error) {
      // Return clear, useful error message without leaking database internals
      if (error.code === '23505' || error.message?.includes('duplicate key') || error.message?.includes('unique')) {
        return { 
          success: false, 
          error: 'A pledge is already recorded for this email address. Pledges are registered once per participant.' 
        };
      }
      if (error.code === '42501' || error.message?.includes('permission') || error.message?.includes('policy')) {
        return {
          success: false,
          error: 'Pledge could not be accepted by the security policy. Please verify all submitted details.'
        };
      }
      if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
        return {
          success: false,
          error: 'Network error: Unable to reach the registration server. Please check your internet connection.'
        };
      }
      return { 
        success: false, 
        error: 'Unable to save registration at this time. Please try again shortly.' 
      };
    }

    return { success: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Failed to fetch') || msg.includes('Network')) {
      return {
        success: false,
        error: 'Network connection interrupted. Please check your internet connection and try again.'
      };
    }
    return { 
      success: false, 
      error: 'Unable to complete your registration request. Please try again.' 
    };
  }
}

export interface LiveCountResult {
  count: number | null;
  isLive: boolean;
  error?: string;
}

/**
 * FEATURE 3: Fetch the live deduplicated verified donor count.
 * Strictly executes the SECURITY DEFINER RPC get_live_donor_count() function.
 * NEVER counts pending, rejected, or withdrawn registrations!
 */
export async function fetchVerifiedImpactCount(): Promise<LiveCountResult> {
  if (!supabase) {
    return { count: null, isLive: false, error: 'Database client not initialized' };
  }

  try {
    const { data, error } = await supabase.rpc('get_live_donor_count');

    if (error) {
      console.warn('RPC get_live_donor_count notice:', error.message);
      return { 
        count: null, 
        isLive: false, 
        error: error.message.includes('not found') || error.code === '42883'
          ? 'Live counter function is being configured by the administrator.'
          : 'Verified count temporarily unavailable.'
      };
    }

    if (data !== null && data !== undefined) {
      const parsed = typeof data === 'number' ? data : parseInt(String(data), 10);
      if (!isNaN(parsed)) {
        return { count: parsed, isLive: true };
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { count: null, isLive: false, error: msg };
  }

  return { count: null, isLive: false, error: 'Unable to retrieve verified count.' };
}

/**
 * Backward-compatible helper: Returns the verified donor count or 0.
 * Never counts pending or unverified records.
 */
export async function getLiveDonorCount(): Promise<number> {
  const res = await fetchVerifiedImpactCount();
  return res.count ?? 0;
}

/**
 * FEATURE 3: Subscribe to live donor updates in real time with reconnection handling.
 * Refreshes automatically when donor verification status changes (UPDATE/DELETE/INSERT).
 */
export function subscribeToLiveDonors(onUpdate: () => void): () => void {
  if (!supabase) return () => {};

  let debounceTimer: NodeJS.Timeout | null = null;
  const triggerDebounced = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      onUpdate();
    }, 250);
  };

  try {
    // 1. Supabase Realtime channel for table-level change broadcast
    const channel = supabase
      .channel('public:donors:impact_all_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'donors' },
        () => {
          triggerDebounced();
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          triggerDebounced();
        }
      });

    // 2. Window online & visibility listeners for automatic recovery upon reconnect
    const handleOnline = () => triggerDebounced();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerDebounced();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      supabase?.removeChannel(channel);
    };
  } catch (e) {
    console.warn('Realtime subscription not supported:', e);
    return () => {};
  }
}

