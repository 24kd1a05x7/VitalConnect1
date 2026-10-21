import React, { useState, useEffect, useCallback } from 'react';
import { db, CommunityImpactMetrics } from '../services/db';
import { fetchVerifiedImpactCount, subscribeToLiveDonors } from '../services/supabase';
import { 
  HeartHandshake, 
  HelpCircle, 
  UserPlus, 
  ShieldCheck, 
  Building2, 
  Award, 
  CheckCircle2, 
  ArrowRight,
  BookOpen,
  Sparkles,
  ChevronDown,
  Info,
  Clock,
  Users
} from 'lucide-react';

interface HomePageProps {
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

interface CountUpNumberProps {
  value: number;
  trigger: boolean;
  duration?: number;
}

const CountUpNumber: React.FC<CountUpNumberProps> = ({ value, trigger, duration = 1600 }) => {
  const [displayValue, setDisplayValue] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return value;
    }
    return 0;
  });

  React.useEffect(() => {
    if (!trigger) return;

    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      return;
    }

    let startTimestamp: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      
      // Natural cubic ease-out: fast start, soft and graceful finish
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(easeOut * value);

      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [trigger, value, duration]);

  return <>{displayValue.toLocaleString('en-IN')}</>;
};

export const HomePage: React.FC<HomePageProps> = ({ setActiveTab, openPledgeModal }) => {
  const [metrics] = useState<CommunityImpactMetrics>(() => db.getMetrics());
  const [livePledges, setLivePledges] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [statsAnimated, setStatsAnimated] = useState(false);
  const statsRef = React.useRef<HTMLDivElement>(null);

  const [isCountLoading, setIsCountLoading] = useState(true);
  const [countNotice, setCountNotice] = useState<string | null>(null);
  const [isLiveDatabaseSync, setIsLiveDatabaseSync] = useState(false);

  const refreshLiveCount = useCallback(async () => {
    try {
      const result = await fetchVerifiedImpactCount();
      if (result.isLive && result.count !== null) {
        setLivePledges(result.count);
        setIsLiveDatabaseSync(true);
        setCountNotice(null);
      } else {
        setLivePledges(null);
        setIsLiveDatabaseSync(false);
        setCountNotice(result.error || 'Verified count temporarily unavailable');
      }
    } catch {
      setLivePledges(null);
      setIsLiveDatabaseSync(false);
      setCountNotice('Registry connection interrupted');
    } finally {
      setIsCountLoading(false);
    }
  }, []);

  useEffect(() => {
    // 1. Initial count fetch on mount
    refreshLiveCount();

    // 2. Refresh when the page becomes visible again or network reconnects
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshLiveCount();
      }
    };
    const handleOnline = () => {
      refreshLiveCount();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    // 3. Preserve realtime subscription with error boundary protection
    let unsubscribe = () => {};
    try {
      unsubscribe = subscribeToLiveDonors(() => {
        refreshLiveCount();
      });
    } catch (e) {
      console.warn('Realtime subscription unavailable, visibility polling active:', e);
    }

    // 4. Local pledge update event listener
    const handlePledgeEvent = () => {
      refreshLiveCount();
    };
    window.addEventListener('vitalconnect:pledge-updated', handlePledgeEvent);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('vitalconnect:pledge-updated', handlePledgeEvent);
      try {
        unsubscribe();
      } catch {
        // Safe disposal
      }
    };
  }, [refreshLiveCount]);

  React.useEffect(() => {
    const node = statsRef.current;
    if (!node) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry.isIntersecting) {
            setStatsAnimated(true);
            observer.disconnect(); // Animate only once per page visit
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(node);
      return () => observer.disconnect();
    } else {
      setStatsAnimated(true);
    }
  }, []);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const faqs = [
    {
      q: "What does taking a donation awareness pledge mean?",
      a: "A pledge is your personal expression of support for organ donation awareness. It records your intention to learn, discuss donation with your family, and encourage informed decisions. It is not an official donor registration or legal medical consent."
    },
    {
      q: "Why is family discussion essential under Indian law?",
      a: "Under the Transplantation of Human Organs and Tissues Act (THOA 1994), written consent from legal next-of-kin or the person in lawful possession of the body is mandatory before organ retrieval can take place. Discussing your intention with your family ensures they will understand and honor your wish."
    },
    {
      q: "Can anyone become an organ donor regardless of age or medical history?",
      a: "Yes. Age alone is not an automatic barrier. Senior citizens in their 70s and 80s have successfully donated corneas, kidneys, or liver. Dedicated medical teams evaluate individual organ function and health at the time of donation."
    },
    {
      q: "Is there any financial cost to the donor family for organ donation?",
      a: "No. The donor family pays nothing. All costs associated with retrieval surgery, testing, and organ preservation are borne by the transplant program or recipient. Buying or selling human organs is strictly illegal under THOA Section 19."
    }
  ];

  return (
    <div>
      {/* HERO SECTION — Video Background with Fallback Poster */}
      <section className="hero-wrapper">
        <video
          className="hero-video-bg"
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/hero-poster.jpg"
          preload="auto"
          aria-hidden="true"
        >
          <source src="/assets/hero-video.mp4" type="video/mp4" />
          <img src="/assets/hero-poster.jpg" alt="VitalConnect organ donation awareness hero background" />
        </video>

        <div className="hero-overlay" />

        <div className="container hero-content">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.9rem', backgroundColor: 'rgba(255, 255, 255, 0.15)', backdropFilter: 'blur(8px)', borderRadius: 'var(--radius-full)', marginBottom: '1.25rem', border: '1px solid rgba(255, 255, 255, 0.25)' }}>
            <Sparkles size={15} color="#D4AF37" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#FFFFFF' }}>
              National Healthcare Awareness Platform
            </span>
          </div>

          <h1 className="heading-hero" style={{ marginBottom: '1.25rem', color: '#FFFFFF', maxWidth: '780px' }}>
            Transforming Compassion Into Informed Hope
          </h1>

          <p style={{ fontSize: 'clamp(1.05rem, 2vw, 1.25rem)', lineHeight: 1.6, color: 'rgba(255, 255, 255, 0.92)', marginBottom: '2.25rem', maxWidth: '640px' }}>
            Learn verified medical facts about the six transplantable organs, test your knowledge with our awareness quiz, and record your support for donation education.
          </p>

          {/* Primary Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={openPledgeModal}
              className="btn btn-primary btn-lg"
              style={{ backgroundColor: '#2D583F', borderColor: '#2D583F' }}
            >
              <HeartHandshake size={18} />
              <span>Take the Donation Awareness Pledge</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('organs')}
              className="btn btn-outline-white btn-lg"
            >
              <BookOpen size={18} />
              <span>Organs We Can Donate</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className="btn btn-secondary btn-lg"
              style={{ color: 'var(--color-forest)' }}
            >
              <HelpCircle size={18} />
              <span>Take Awareness Quiz</span>
            </button>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.78)', maxWidth: '620px' }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>A pledge expresses awareness support and intention to discuss donation with your family. It is not an official donor registry or legal medical consent.</span>
          </div>
        </div>
      </section>

      {/* KEY IMPACT STATISTICS (Database-Backed) */}
      <section 
        ref={statsRef}
        className="section" 
        style={{ backgroundColor: 'var(--color-ivory)', borderBottom: '1px solid var(--color-beige-border)' }}
      >
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 2.5rem auto' }}>
            <span className="badge badge-sage">Verified Impact</span>
            <h2 className="heading-1" style={{ color: 'var(--color-forest)', margin: '0.5rem 0' }}>
              Community Awareness at Scale
            </h2>
            <p className="subheading">
              Track real, database-backed platform metrics across unique pledges, registered volunteers, and authorized institutions.
            </p>
          </div>

          <div className="grid-4" style={{ marginBottom: '2rem' }}>
            <div className="stat-box">
              <div className="stat-number">
                {isCountLoading ? (
                  <span style={{ fontSize: '1.6rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>Syncing...</span>
                ) : livePledges !== null ? (
                  <CountUpNumber value={livePledges} trigger={statsAnimated} />
                ) : (
                  <span style={{ fontSize: '1.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>—</span>
                )}
              </div>
              <div className="stat-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                <span>Verified Donor Impact Count</span>
                {isLiveDatabaseSync && (
                  <span 
                    title="Live connected to verified donor registry"
                    style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#297247', display: 'inline-block' }}
                  />
                )}
              </div>
              <div className="stat-hint">
                {countNotice ? countNotice : 'Verified declarations (Pending pledges excluded)'}
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-number">
                <CountUpNumber value={metrics.totalVolunteers} trigger={statsAnimated} />
              </div>
              <div className="stat-label">Registered Volunteers</div>
              <div className="stat-hint">Active community advocates</div>
            </div>

            <div className="stat-box">
              <div className="stat-number">
                <CountUpNumber value={metrics.totalApprovedActivities} trigger={statsAnimated} />
              </div>
              <div className="stat-label">Approved Activities</div>
              <div className="stat-hint">Verified by institutional reviewers</div>
            </div>

            <div className="stat-box">
              <div className="stat-number">
                <CountUpNumber value={metrics.totalVerifiedInstitutions} trigger={statsAnimated} />
              </div>
              <div className="stat-label">Partner Institutions</div>
              <div className="stat-hint">Authorized hospital centers</div>
            </div>
          </div>
        </div>
      </section>

      {/* THREE ESSENTIAL ACTION STEPS */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 3rem auto' }}>
            <span className="badge badge-forest">Simple 3-Step Journey</span>
            <h2 className="heading-1" style={{ color: 'var(--color-forest)', margin: '0.5rem 0' }}>
              How You Can Support Organ Donation
            </h2>
            <p className="subheading">
              Every positive conversation helps dispel myths, promote family dialogue, and save lives across India.
            </p>
          </div>

          <div className="grid-3" style={{ gap: '2rem' }}>
            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FFFFFF' }}>
              <div>
                <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: 'var(--color-sage-soft)', color: 'var(--color-forest)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.25rem' }}>
                  1
                </div>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                  Explore Organs We Can Donate
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Learn about the six primary solid organs (kidneys, liver, heart, lungs, pancreas, intestines) and their living vs. deceased donation contexts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('organs')}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <span>Read Organ Guide</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FFFFFF' }}>
              <div>
                <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: 'var(--color-ivory-warm)', color: 'var(--color-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.25rem' }}>
                  2
                </div>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                  Take the Awareness Quiz
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Challenge common misconceptions with 10 randomized awareness questions based on Indian law and clinical practice. Earn volunteer credits.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <span>Start 10-Question Quiz</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FFFFFF' }}>
              <div>
                <div style={{ width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: 'rgba(160, 90, 44, 0.15)', color: '#A05A2C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.2rem', marginBottom: '1.25rem' }}>
                  3
                </div>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                  Take the Pledge & Inform Family
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Record your awareness pledge in our verified database and receive your personal pledge card to discuss your wishes openly with your loved ones.
                </p>
              </div>
              <button
                type="button"
                onClick={openPledgeModal}
                className="btn btn-primary btn-sm"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
              >
                <span>Submit Pledge</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* HUMAN CONNECTION SECTION — Real Photo Frame */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '3.5rem' }}>
            <div>
              <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Ethical Awareness</span>
              <h2 className="heading-1" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
                Why Family Discussion Matters Most
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                In India, the legal framework established by the Transplantation of Human Organs and Tissues Act (THOA 1994) requires written consent from family members at the time of deceased organ donation.
              </p>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '1.75rem' }}>
                When you discuss organ donation with your family in advance, you remove uncertainty and enable your loved ones to honor your humanitarian intent with peace of mind.
              </p>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('volunteer')}
                  className="btn btn-primary"
                >
                  Join Community Volunteers
                </button>
                <button
                  type="button"
                  onClick={openPledgeModal}
                  className="btn btn-secondary"
                >
                  Take the Pledge
                </button>
              </div>
            </div>

            <div style={{ position: 'relative' }}>
              <div 
                style={{
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--color-beige-border)'
                }}
              >
                <img
                  src="/assets/frame-community.jpg"
                  alt="Community awareness desk with family discussing donation"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS ACCORDION */}
      <section className="section section-alt">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge badge-forest">Knowledge Base</span>
            <h2 className="heading-1" style={{ color: 'var(--color-forest)', margin: '0.5rem 0' }}>
              Frequently Asked Questions
            </h2>
            <p className="subheading">
              Clear, medically reviewed answers to common questions about organ donation in India.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;

              return (
                <div 
                  key={idx}
                  className="card"
                  style={{
                    padding: '1.25rem 1.5rem',
                    backgroundColor: '#FFFFFF',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-beige-border)'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      padding: 0
                    }}
                  >
                    <span style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1rem' }}>
                      {faq.q}
                    </span>
                    <ChevronDown 
                      size={18} 
                      color="var(--color-forest)" 
                      style={{ 
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        flexShrink: 0,
                        marginLeft: '1rem'
                      }} 
                    />
                  </button>

                  {isOpen && (
                    <div style={{ marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px dashed var(--color-beige-border)', color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
