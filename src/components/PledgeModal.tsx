import React, { useState } from 'react';
import { db, DonorPledge } from '../services/db';
import { registerDonorInSupabase } from '../services/supabase';
import confetti from 'canvas-confetti';
import { 
  X, 
  HeartHandshake, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Download, 
  Info,
  Loader2
} from 'lucide-react';

interface PledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPledgeRecorded?: () => void;
}

const SIX_MAIN_ORGANS = [
  'Kidneys',
  'Liver',
  'Heart',
  'Lungs',
  'Pancreas',
  'Intestines'
];

export const PledgeModal: React.FC<PledgeModalProps> = ({ isOpen, onClose, onPledgeRecorded }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [pledgeAll, setPledgeAll] = useState(true);
  const [selectedOrgans, setSelectedOrgans] = useState<string[]>(SIX_MAIN_ORGANS);
  const [acknowledgedConsent, setAcknowledgedConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedPledge, setCompletedPledge] = useState<DonorPledge | null>(null);

  if (!isOpen) return null;

  const toggleOrgan = (organ: string) => {
    if (selectedOrgans.includes(organ)) {
      setSelectedOrgans(selectedOrgans.filter(o => o !== organ));
    } else {
      setSelectedOrgans([...selectedOrgans, organ]);
    }
  };

  const handleAllToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPledgeAll(e.target.checked);
    if (e.target.checked) {
      setSelectedOrgans(SIX_MAIN_ORGANS);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (!acknowledgedConsent) {
      setErrorMessage('Please confirm that you understand this awareness pledge declaration.');
      return;
    }

    setIsSubmitting(true);

    // Simulate database write with latency and reliable validation
    try {
      await new Promise(resolve => setTimeout(resolve, 400));

      // 1. Synchronize to Supabase donors table with email uniqueness protection
      const supaRes = await registerDonorInSupabase({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        age: 25,
        state: 'National / Online',
        district: 'India'
      });

      // Strict failure check: Never show false success if database write fails
      if (!supaRes.success) {
        setIsSubmitting(false);
        setErrorMessage(supaRes.error || 'Unable to record pledge in the database. Please try again.');
        return;
      }

      // 2. Transactional local persistence & pledge card generation
      const organsChosen = pledgeAll 
        ? ['All eligible organs & tissues'] 
        : selectedOrgans.length > 0 
        ? selectedOrgans 
        : ['General Awareness'];

      const res = db.recordPledge({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        age: 25, // default valid age
        state: 'National / Online',
        city: 'India',
        pledgedOrgans: organsChosen,
        familyInformed: true,
        acknowledgedLegalTerms: true
      });

      setIsSubmitting(false);

      if (!res.success) {
        setErrorMessage(res.error || 'Unable to record pledge. Please try again.');
        return;
      }

      if (res.pledge) {
        setCompletedPledge(res.pledge);
        if (onPledgeRecorded) onPledgeRecorded();
        window.dispatchEvent(new CustomEvent('vitalconnect:pledge-updated'));

        try {
          confetti({
            particleCount: 65,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#1E382B', '#3A6D74', '#8FA89B', '#D4AF37']
          });
        } catch {
          // Graceful fallback
        }
      }
    } catch {
      setIsSubmitting(false);
      setErrorMessage('An unexpected error occurred while communicating with the database. Please try again.');
    }
  };

  const handleResetAndClose = () => {
    setCompletedPledge(null);
    setFullName('');
    setEmail('');
    setAcknowledgedConsent(false);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(19, 36, 28, 0.72)',
        backdropFilter: 'blur(5px)',
        zIndex: 1100,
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
          maxWidth: '620px',
          maxHeight: '92vh',
          overflowY: 'auto',
          position: 'relative',
          padding: '2.25rem',
          backgroundColor: '#FFFDF9',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--color-beige-border)'
        }}
      >
        {/* Close Button */}
        <button
          onClick={handleResetAndClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-tertiary)',
            padding: '0.4rem',
            borderRadius: '50%'
          }}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {!completedPledge ? (
          <div>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div 
                style={{
                  width: '3.25rem',
                  height: '3.25rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-sage-soft)',
                  color: 'var(--color-forest)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem auto'
                }}
              >
                <HeartHandshake size={28} />
              </div>
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Take the Donation Awareness Pledge
              </h2>
              <div 
                style={{
                  backgroundColor: 'var(--color-ivory-warm)',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.88rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  textAlign: 'left',
                  borderLeft: '3px solid var(--color-forest)'
                }}
              >
                <strong>What your pledge means:</strong><br />
                A pledge is your expression of support for organ donation awareness. It records your intention to learn, discuss donation with your family, and encourage informed decisions. This website pledge is not official donor registration, legal consent, or a guarantee that donation will take place.
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  backgroundColor: 'var(--color-status-danger-bg)',
                  color: 'var(--color-status-danger)',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '1.25rem',
                  fontSize: '0.88rem'
                }}
              >
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label" htmlFor="pledge-name" style={{ fontWeight: 600 }}>
                  Full Name *
                </label>
                <input
                  id="pledge-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ananya Rao"
                  className="form-input"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="pledge-email" style={{ fontWeight: 600 }}>
                  Email Address *
                </label>
                <input
                  id="pledge-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ananya.rao@example.com"
                  className="form-input"
                  disabled={isSubmitting}
                />
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '0.25rem', display: 'block' }}>
                  Used to verify single pledge submissions and allow you to view your status under My Account.
                </span>
              </div>

              {/* Optional Organ Interests */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ fontWeight: 600, marginBottom: 0 }}>
                    Organs of Educational Interest <span style={{ fontWeight: 400, color: 'var(--color-text-tertiary)' }}>(Optional)</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', cursor: 'pointer', color: 'var(--color-forest)' }}>
                    <input
                      type="checkbox"
                      checked={pledgeAll}
                      onChange={handleAllToggle}
                    />
                    <span>All 6 Organs</span>
                  </label>
                </div>

                {!pledgeAll && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {SIX_MAIN_ORGANS.map(organ => (
                      <button
                        key={organ}
                        type="button"
                        onClick={() => toggleOrgan(organ)}
                        style={{
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          border: `1px solid ${selectedOrgans.includes(organ) ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                          backgroundColor: selectedOrgans.includes(organ) ? 'var(--color-sage-soft)' : '#FFFFFF',
                          color: selectedOrgans.includes(organ) ? 'var(--color-forest)' : 'var(--color-text-secondary)',
                          fontSize: '0.85rem',
                          fontWeight: selectedOrgans.includes(organ) ? 600 : 400,
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {organ}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Acknowledgement Checkbox */}
              <div 
                style={{
                  backgroundColor: 'var(--color-ivory-warm)',
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-beige-border)'
                }}
              >
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', cursor: 'pointer', fontSize: '0.86rem', color: 'var(--color-text-primary)' }}>
                  <input
                    type="checkbox"
                    required
                    checked={acknowledgedConsent}
                    onChange={(e) => setAcknowledgedConsent(e.target.checked)}
                    style={{ marginTop: '0.2rem', accentColor: 'var(--color-forest)' }}
                  />
                  <span>
                    I confirm that I understand this pledge is an expression of awareness support and family discussion intent, not an official donor registry or legal medical consent.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '0.85rem',
                  fontSize: '1rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Recording Pledge in Database...
                  </>
                ) : (
                  'Submit Pledge'
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Success Screen */
          <div style={{ textAlign: 'center' }}>
            <div 
              style={{
                width: '3.5rem',
                height: '3.5rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-status-success-bg)',
                color: 'var(--color-status-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto'
              }}
            >
              <CheckCircle2 size={32} />
            </div>

            <span className="badge badge-teal" style={{ marginBottom: '0.75rem', fontWeight: 700 }}>
              PLEDGE RECORDED IN REGISTRY
            </span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
              Your awareness declaration has been saved.
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Thank you for declaring your intent! In compliance with THOTA protocols, public registrations are recorded with <strong>Pending Verification</strong> status and are verified before inclusion in accredited clinical impact counts.
            </p>

            {/* Pledge Card */}
            <div 
              style={{
                border: '2px solid var(--color-forest)',
                borderRadius: 'var(--radius-md)',
                padding: '1.5rem',
                backgroundColor: '#FFFFFF',
                boxShadow: 'var(--shadow-sm)',
                textAlign: 'left',
                marginBottom: '1.5rem',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-beige-border)', paddingBottom: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-teal)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    VitalConnect Awareness Platform
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                    Donation Awareness Pledge Card
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>Reference Code</div>
                  <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-forest)' }}>
                    {completedPledge.pledgeCode}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem', fontSize: '0.88rem' }}>
                <div>
                  <div style={{ color: 'var(--color-text-tertiary)', fontSize: '0.75rem' }}>PLEDGED BY</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text-primary)' }}>
                    {completedPledge.fullName}
                  </div>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                    {completedPledge.email}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--color-text-tertiary)', fontSize: '0.75rem' }}>REGISTRATION STATUS</div>
                  <div style={{ fontWeight: 600 }}>
                    {new Date(completedPledge.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  <div style={{ color: 'var(--color-teal)', fontSize: '0.78rem', fontWeight: 700, marginTop: '0.2rem' }}>
                    Pending Verification
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '0.85rem', paddingTop: '0.65rem', borderTop: '1px dashed var(--color-beige-border)', fontSize: '0.78rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ShieldCheck size={16} color="var(--color-forest)" style={{ flexShrink: 0 }} />
                <span>Under Indian law (THOA 1994), family consent is legally required. Share your intent with loved ones.</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <Download size={15} /> Print / Save
              </button>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="btn btn-primary"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
