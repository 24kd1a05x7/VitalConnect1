import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  HeartHandshake, 
  Menu, 
  X, 
  ShieldCheck, 
  Building2, 
  User, 
  ChevronDown,
  BookOpen,
  HelpCircle,
  Award
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, openPledgeModal }) => {
  const { user, role, loginAs, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalDropdownOpen, setPortalDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'organs', label: 'Organ Donation' },
    { id: 'bone-marrow', label: 'Bone Marrow Awareness' },
    { id: 'quiz', label: 'Quiz' },
    { id: 'volunteer', label: 'Volunteer' },
    { id: 'certificates', label: 'Certificates' }
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="site-header">
      <div className="container header-inner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1.25rem' }}>
        {/* Brand Logo */}
        <button 
          type="button"
          onClick={() => handleNavClick('home')}
          className="logo-brand"
          style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.65rem' }}
        >
          <div className="logo-mark" style={{ width: '2.4rem', height: '2.4rem', borderRadius: '50%', backgroundColor: 'var(--color-forest)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HeartHandshake size={20} />
          </div>
          <span style={{ fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em', color: 'var(--color-forest)' }}>
            VitalConnect
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.92rem',
                fontWeight: activeTab === item.id ? 700 : 500,
                color: activeTab === item.id ? 'var(--color-forest)' : 'var(--color-text-secondary)',
                backgroundColor: activeTab === item.id ? 'var(--color-sage-soft)' : 'transparent',
                transition: 'all 0.15s ease'
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Action Controls & Portals */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Hospital Portal Link */}
          <button
            type="button"
            onClick={() => handleNavClick('hospital-admin')}
            className={`btn btn-sm ${activeTab === 'hospital-admin' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            title="Hospital Administration & Donor Review Portal"
          >
            <Building2 size={14} />
            <span style={{ fontSize: '0.82rem' }}>
              {role === 'hospital_admin' ? 'Hospital Dashboard' : 'Hospital Portal'}
            </span>
          </button>

          {/* Account Profile Access */}
          <button
            type="button"
            onClick={() => handleNavClick('account')}
            className={`btn btn-sm ${activeTab === 'account' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
            title="My Account Profile"
          >
            <User size={14} />
            <span style={{ fontSize: '0.82rem' }}>Account</span>
          </button>

          {/* Primary Call to Action */}
          <button
            type="button"
            onClick={openPledgeModal}
            className="btn btn-primary btn-sm"
            style={{ fontWeight: 700 }}
          >
            Take the Pledge
          </button>

          {/* Mobile Menu Hamburger Toggle */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
            style={{
              background: 'none',
              border: '1px solid var(--color-beige-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.45rem',
              cursor: 'pointer',
              color: 'var(--color-forest)'
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div 
          className="mobile-nav-drawer"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: '#FFFFFF',
            borderBottom: '2px solid var(--color-beige-border)',
            boxShadow: 'var(--shadow-md)',
            padding: '1.25rem',
            zIndex: 1050,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}
        >
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                background: activeTab === item.id ? 'var(--color-sage-soft)' : 'none',
                border: 'none',
                color: activeTab === item.id ? 'var(--color-forest)' : 'var(--color-text-primary)',
                fontWeight: activeTab === item.id ? 700 : 500,
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              {item.label}
            </button>
          ))}

          <div style={{ height: '1px', backgroundColor: 'var(--color-beige-border)', margin: '0.5rem 0' }} />

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openPledgeModal();
            }}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            Take the Donation Awareness Pledge
          </button>

          {(role === 'hospital_admin' || role === 'platform_admin') && (
            <button
              type="button"
              onClick={() => handleNavClick('hospital-admin')}
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }}
            >
              <Building2 size={16} /> Hospital Administration Dashboard
            </button>
          )}
        </div>
      )}
    </header>
  );
};
