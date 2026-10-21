import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, UserProfile, HospitalApplication, db, INITIAL_USERS } from '../services/db';
import { supabase, checkHospitalApproval } from '../services/supabase';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  registerVolunteer: (data: {
    fullName: string;
    email: string;
    phone?: string;
    city: string;
    state: string;
    password: string;
  }) => Promise<{ success: boolean; user?: UserProfile; error?: string }>;
  submitHospitalApplication: (data: {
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
  }) => Promise<{ success: boolean; referenceNumber?: string; application?: HospitalApplication; error?: string }>;
  loginAs: (role: UserRole) => void;
  loginWithEmail: (email: string, role: UserRole, name: string) => void;
  logout: () => Promise<void>;
  refreshHospitalStatus?: () => Promise<void>;
  isAuthenticated: boolean;
}

const defaultAuthContext: AuthContextType = {
  user: null,
  role: null,
  login: async () => ({ success: false, error: 'Authentication not ready' }),
  registerVolunteer: async () => ({ success: false, error: 'Authentication not ready' }),
  submitHospitalApplication: async () => ({ success: false, error: 'Authentication not ready' }),
  loginAs: () => {},
  loginWithEmail: () => {},
  logout: async () => {},
  refreshHospitalStatus: async () => {},
  isAuthenticated: false
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

// 24 Hour session timeout
const SESSION_EXPIRATION_MS = 24 * 60 * 60 * 1000;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const savedSession = localStorage.getItem('vitalconnect_auth_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed.timestamp && Date.now() - parsed.timestamp < SESSION_EXPIRATION_MS) {
          return parsed.user;
        } else {
          localStorage.removeItem('vitalconnect_auth_session');
          localStorage.removeItem('vitalconnect_auth_user');
          return null;
        }
      }
      const legacySaved = localStorage.getItem('vitalconnect_auth_user');
      return legacySaved ? JSON.parse(legacySaved) : INITIAL_USERS[0];
    } catch {
      return INITIAL_USERS[0];
    }
  });

  const saveUserSession = (newUser: UserProfile | null) => {
    setUser(newUser);
    if (newUser) {
      const sessionData = {
        user: newUser,
        timestamp: Date.now()
      };
      localStorage.setItem('vitalconnect_auth_session', JSON.stringify(sessionData));
      localStorage.setItem('vitalconnect_auth_user', JSON.stringify(newUser));
    } else {
      localStorage.removeItem('vitalconnect_auth_session');
      localStorage.removeItem('vitalconnect_auth_user');
    }
  };

  // Sync with Supabase Auth state and fetch hospital application for authenticated user
  const syncSupabaseUser = async (sessionUser: { id: string; email?: string }) => {
    try {
      const status = await checkHospitalApproval(
        sessionUser.id,
        sessionUser.email
      );

      if (status.approved && status.hospital) {
        // State 1: Approved Hospital -> Full access to dashboard
        const approvedUser: UserProfile = {
          id: sessionUser.id,
          email: sessionUser.email || '',
          fullName: status.hospital.admin_name || status.hospital.hospital_name || 'Hospital Officer',
          role: 'hospital_admin',
          status: 'active',
          state: status.hospital.state || 'National',
          city: status.hospital.city || 'Regional Center',
          institutionId: status.hospital.id,
          institutionName: status.hospital.hospital_name,
          applicationRef: status.hospital.registration_number,
          createdAt: status.hospital.created_at || new Date().toISOString()
        };
        saveUserSession(approvedUser);
      } else if (status.hasApplication && status.hospital) {
        // State 2: Application submitted but awaiting approval -> Pending notice
        const pendingUser: UserProfile = {
          id: sessionUser.id,
          email: sessionUser.email || '',
          fullName: status.hospital.admin_name || status.hospital.hospital_name || 'Hospital Applicant',
          role: 'hospital_admin',
          status: 'pending',
          state: status.hospital.state || 'National',
          city: status.hospital.city || 'Regional Center',
          institutionId: status.hospital.id,
          institutionName: status.hospital.hospital_name,
          applicationRef: status.hospital.registration_number || 'Under Review',
          createdAt: status.hospital.created_at || new Date().toISOString()
        };
        saveUserSession(pendingUser);
      } else {
        // State 3: Authenticated with Supabase Auth, but NO hospital application submitted yet
        const unappliedUser: UserProfile = {
          id: sessionUser.id,
          email: sessionUser.email || '',
          fullName: sessionUser.email?.split('@')[0] || 'Hospital Applicant',
          role: 'hospital_admin',
          status: 'pending',
          state: 'National',
          city: 'Regional Center',
          applicationRef: 'NO_APPLICATION',
          createdAt: new Date().toISOString()
        };
        saveUserSession(unappliedUser);
      }
    } catch (err) {
      console.warn('Error syncing Supabase user profile:', err);
    }
  };

  useEffect(() => {
    if (!supabase) return;

    // Check active session on initial load
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        syncSupabaseUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        saveUserSession(null);
      } else if (event === 'SIGNED_IN' && session?.user) {
        syncSupabaseUser(session.user);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  /**
   * Refresh the hospital approval status for the current session user
   */
  const refreshHospitalStatus = async () => {
    if (!supabase) return;
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      await syncSupabaseUser(session.user);
    }
  };

  /**
   * FEATURE 1: Secure Login using Supabase Auth with Hospital State Resolution
   */
  const login = async (email: string, password: string): Promise<{ success: boolean; user?: UserProfile; error?: string }> => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    // 1. Try Supabase Auth first
    if (supabase) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword
        });

        if (authErr) {
          console.warn('Supabase auth notice:', authErr.message);
        } else if (authData.user) {
          // Fetch the hospital application associated with the authenticated user's ID
          const status = await checkHospitalApproval(
            authData.user.id,
            authData.user.email
          );

          if (status.approved && status.hospital) {
            // Approved hospital -> full dashboard
            const approvedHospitalUser: UserProfile = {
              id: authData.user.id,
              email: authData.user.email || cleanEmail,
              fullName: status.hospital.admin_name || status.hospital.hospital_name || 'Hospital Officer',
              role: 'hospital_admin',
              status: 'active',
              state: status.hospital.state || 'National',
              city: status.hospital.city || 'Regional Center',
              institutionId: status.hospital.id,
              institutionName: status.hospital.hospital_name,
              applicationRef: status.hospital.registration_number,
              createdAt: status.hospital.created_at || new Date().toISOString()
            };

            saveUserSession(approvedHospitalUser);
            return { success: true, user: approvedHospitalUser };
          } else if (status.hasApplication && status.hospital) {
            // Application exists but is pending approval
            const pendingHospitalUser: UserProfile = {
              id: authData.user.id,
              email: authData.user.email || cleanEmail,
              fullName: status.hospital.admin_name || status.hospital.hospital_name || 'Hospital Applicant',
              role: 'hospital_admin',
              status: 'pending',
              state: status.hospital.state || 'National',
              city: status.hospital.city || 'Regional Center',
              institutionId: status.hospital.id,
              institutionName: status.hospital.hospital_name,
              applicationRef: status.hospital.registration_number || 'Under Review',
              createdAt: status.hospital.created_at || new Date().toISOString()
            };

            saveUserSession(pendingHospitalUser);
            return { success: true, user: pendingHospitalUser };
          } else {
            // Authenticated, but no hospital application exists yet
            const unappliedUser: UserProfile = {
              id: authData.user.id,
              email: authData.user.email || cleanEmail,
              fullName: authData.user.email?.split('@')[0] || 'Hospital Applicant',
              role: 'hospital_admin',
              status: 'pending',
              state: 'National',
              city: 'Regional Center',
              applicationRef: 'NO_APPLICATION',
              createdAt: new Date().toISOString()
            };

            saveUserSession(unappliedUser);
            return { success: true, user: unappliedUser };
          }
        }
      } catch (err) {
        console.warn('Supabase auth attempt error:', err);
      }
    }

    // 2. Fallback to local authentication for predefined demo accounts
    const result = await db.authenticateUser(cleanEmail, cleanPassword);
    if (result.success && result.user) {
      if (result.user.role === 'hospital_admin' || result.user.role === 'hospital_reviewer') {
        if (result.user.status !== 'active') {
          return {
            success: false,
            error: 'Access Denied: This hospital account is pending official authorization.'
          };
        }
      }
      saveUserSession(result.user);
    }
    return result;
  };

  const registerVolunteer = async (data: {
    fullName: string;
    email: string;
    phone?: string;
    city: string;
    state: string;
    password: string;
  }): Promise<{ success: boolean; user?: UserProfile; error?: string }> => {
    const result = await db.registerVolunteer(data);
    if (result.success && result.user) {
      saveUserSession(result.user);
    }
    return result;
  };

  /**
   * FEATURE 1: Submit Hospital Application
   * Note: Public hospital registration NEVER grants automatic approval.
   * is_approved is strictly set to FALSE per RLS policy.
   */
  const submitHospitalApplication = async (data: {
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
  }): Promise<{ success: boolean; referenceNumber?: string; application?: HospitalApplication; error?: string }> => {
    // 1. Transactional local persistence
    const result = await db.submitHospitalApplication(data);

    // 2. Synchronize to Supabase Auth & public.hospitals (with is_approved = false)
    if (supabase && result.success) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        let targetUserId = sessionData.session?.user.id;
        let targetUserEmail = sessionData.session?.user.email;

        // If not already authenticated, create Supabase Auth user
        if (!targetUserId) {
          const { data: authData, error: authErr } = await supabase.auth.signUp({
            email: data.officialEmail.trim(),
            password: data.password.trim(),
            options: {
              data: {
                hospital_name: data.hospitalName,
                registration_number: data.registrationNumber
              }
            }
          });

          if (authErr) {
            console.warn('Supabase signUp error during hospital application:', authErr.message);
          } else if (authData.user) {
            targetUserId = authData.user.id;
            targetUserEmail = authData.user.email || data.officialEmail.trim();
          }
        }

        // Insert hospital application bound to targetUserId
        if (targetUserId) {
          const { error: insertErr } = await supabase.from('hospitals').insert([
            {
              id: targetUserId,
              user_id: targetUserId,
              hospital_name: data.hospitalName.trim(),
              registration_number: data.registrationNumber.trim(),
              state: data.state,
              city: data.city,
              official_email: targetUserEmail || data.officialEmail.trim(),
              official_phone: data.officialPhone.trim(),
              nodal_officer: data.nodalOfficerName.trim(),
              admin_name: data.adminName.trim(),
              admin_designation: data.adminDesignation.trim(),
              is_approved: false // Enforces unapproved status upon registration
            }
          ]);

          if (insertErr) {
            console.warn('Supabase hospitals insert error:', insertErr.message);
          } else {
            // Update current user session to pending hospital application
            const pendingProfile: UserProfile = {
              id: targetUserId,
              email: targetUserEmail || data.officialEmail.trim(),
              fullName: data.adminName.trim() || data.hospitalName.trim(),
              role: 'hospital_admin',
              status: 'pending',
              state: data.state,
              city: data.city,
              institutionId: targetUserId,
              institutionName: data.hospitalName.trim(),
              applicationRef: data.registrationNumber.trim(),
              createdAt: new Date().toISOString()
            };
            saveUserSession(pendingProfile);
          }
        }
      } catch (err) {
        console.warn('Supabase hospital registration sync error:', err);
      }
    }

    return result;
  };

  const loginAs = (role: UserRole) => {
    const users = db.getUsers();
    const account = users.find(u => u.role === role) || INITIAL_USERS.find(u => u.role === role) || INITIAL_USERS[0];
    saveUserSession(account);
  };

  const loginWithEmail = (email: string, role: UserRole, name: string) => {
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      email,
      fullName: name,
      role,
      status: 'active',
      state: 'Telangana',
      city: 'Hyderabad',
      createdAt: new Date().toISOString()
    };
    saveUserSession(newUser);
  };

  /**
   * FEATURE 1: Secure Logout with Supabase Session Termination
   */
  const logout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Supabase logout error:', err);
      }
    }
    saveUserSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        login,
        registerVolunteer,
        submitHospitalApplication,
        loginAs,
        loginWithEmail,
        logout,
        refreshHospitalStatus,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  return context || defaultAuthContext;
};
