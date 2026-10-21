import React from 'react';
import { HeartHandshake, PhoneCall, ExternalLink, ShieldCheck, FileText, ArrowRight } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab, openPledgeModal }) => {
  const handleNav = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer" style={{ backgroundColor: 'var(--color-forest)', color: '#FFFFFF', paddingTop: '3.5rem', paddingBottom: '2.5rem' }}>
      <div className="container">
        {/* National Helpline Callout Banner */}
        <div 
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem 1.75rem',
            marginBottom: '3rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div 
              style={{
                width: '2.75rem',
                height: '2.75rem',
                borderRadius: '50%',
                backgroundColor: 'var(--color-teal)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                flexShrink: 0
              }}
            >
              <PhoneCall size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.75)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                Official National Toll-Free Support (NOTTO / MoHFW)
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', letterSpacing: '0.02em' }}>
                1800-11-4770 (24x7 National Organ & Tissue Helpline)
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={openPledgeModal}
            className="btn btn-outline-white btn-sm"
            style={{ fontWeight: 600 }}
          >
            <HeartHandshake size={15} /> Take the Pledge
          </button>
        </div>

        {/* Footer Links Grid */}
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem'
          }}
        >
          {/* Brand Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
              <div 
                style={{
                  width: '2.25rem',
                  height: '2.25rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-teal)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff'
                }}
              >
                <HeartHandshake size={18} />
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
                VitalConnect
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.78)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Promoting organ donation awareness, voluntary pledges, and healthcare community service under the Transplantation of Human Organs and Tissues Act (THOA 1994).
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.35rem 0.75rem', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-full)', fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.85)' }}>
              <ShieldCheck size={14} color="var(--color-sage-light)" /> 100% English Only Platform
            </div>
          </div>

          {/* Quick Pages */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '1rem' }}>
              Public Pages
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('home')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Home
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('organs')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Organs We Can Donate (6 Main Organs)
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('bone-marrow')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Bone Marrow & Stem Cell Awareness
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('quiz')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Awareness Quiz (10 Questions)
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('volunteer')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Volunteer & How Credits Work
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('certificates')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Verified Certificates & Registry
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('account')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  My Account & Pledge Status
                </button>
              </li>
            </ul>
          </div>

          {/* Administration & Portals */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '1rem' }}>
              Administration
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('hospital-admin')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Hospital Administration Dashboard
                </button>
              </li>
              <li>
                <button 
                  type="button"
                  onClick={() => handleNav('volunteer')} 
                  style={{ background: 'none', border: 'none', color: 'rgba(255, 255, 255, 0.8)', cursor: 'pointer', padding: 0 }}
                >
                  Certificate Levels (Bronze, Silver, Gold)
                </button>
              </li>
            </ul>
          </div>

          {/* Official Resources */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '1rem' }}>
              Official Authorities
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <li>
                <a 
                  href="https://notto.mohfw.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <span>NOTTO India</span>
                  <ExternalLink size={13} />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.mohfw.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <span>Ministry of Health & Family Welfare</span>
                  <ExternalLink size={13} />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.nhp.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: 'rgba(255, 255, 255, 0.8)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <span>National Health Portal</span>
                  <ExternalLink size={13} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div 
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            paddingTop: '1.5rem',
            fontSize: '0.8rem',
            color: 'rgba(255, 255, 255, 0.65)',
            lineHeight: 1.6,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}
        >
          <div>
            <strong>Statutory Medical Disclaimer:</strong> VitalConnect is an independent educational and awareness-promotion platform. Pledges taken on this website represent voluntary personal declarations of support for organ donation awareness and family discussion. This website pledge is not an official government donor registration, legal consent, or a guarantee that organ retrieval or transplantation will occur. Organ retrieval in India requires medical certification of brain-stem death and mandatory written consent from legal next-of-kin under the Transplantation of Human Organs and Tissues Act (THOA 1994).
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
            <div>
              © 2026 VitalConnect. All rights reserved. English-only healthcare awareness platform.
            </div>
            <div>
              Designed with minimal, clear, and natural healthcare aesthetics.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
