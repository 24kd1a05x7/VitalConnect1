import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Scale, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  Building2, 
  Heart,
  Users
} from 'lucide-react';

export const LegalPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <span className="badge badge-forest">{t.legal.badge}</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)' }}>
              {t.legal.title}
            </h1>
            <p className="subheading">
              {t.legal.subtitle}
            </p>
          </div>

          {/* Legal Disclaimer Box */}
          <div className="container-narrow">
            <div className="disclaimer-banner">
              <Scale size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Statutory Notice:</strong> {t.legal.disclaimer}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Legal Content */}
      <div className="container" style={{ marginTop: '3.5rem' }}>
        <div className="grid-2" style={{ gap: '2.5rem', marginBottom: '3.5rem' }}>
          {/* Act Overview */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <FileText size={24} color="var(--color-forest)" />
              <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                {t.legal.actTitle}
              </h2>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1rem' }}>
              {t.legal.actDesc}
            </p>
            <div style={{ backgroundColor: 'var(--color-ivory)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)', fontSize: '0.88rem' }}>
              <strong>Key Objectives of the Act:</strong>
              <ul style={{ paddingLeft: '1.25rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--color-text-secondary)' }}>
                <li>Legally establish Brain-Stem Death (BSD) as clinical death.</li>
                <li>Regulate removal, storage, and transplantation of human organs for therapeutic purposes only.</li>
                <li>Strictly eradicate organ commerce, middlemen, and illegal trafficking.</li>
              </ul>
            </div>
          </div>

          {/* National Governance Hierarchy */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Building2 size={24} color="var(--color-forest)" />
              <h2 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                {t.legal.hierarchyTitle}
              </h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
              <div style={{ borderLeft: '3px solid var(--color-forest)', paddingLeft: '0.75rem' }}>
                <strong style={{ color: 'var(--color-forest)' }}>NOTTO (Apex National Level):</strong>
                <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                  Based at Safdarjung Hospital, New Delhi. Formulates national allocation policies, operates the national computerized waitlist, and coordinates interstate green corridors.
                </p>
              </div>
              <div style={{ borderLeft: '3px solid var(--color-eucalyptus)', paddingLeft: '0.75rem' }}>
                <strong style={{ color: 'var(--color-eucalyptus)' }}>ROTTO (Regional Hubs):</strong>
                <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                  Coordinates multi-state clusters (North, South, East, West, North-East) for regional organ sharing when organs cannot be matched locally.
                </p>
              </div>
              <div style={{ borderLeft: '3px solid var(--color-teal)', paddingLeft: '0.75rem' }}>
                <strong style={{ color: 'var(--color-teal)' }}>SOTTO (State-Level Organizations):</strong>
                <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                  E.g., Jeevandan in Telangana & Andhra Pradesh, Transtan in Tamil Nadu. Manages state hospital registrations and allocates organs to state waiting lists.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Brain Death Protocol Deep Dive */}
        <div className="card card-warm" style={{ padding: '2.5rem', marginBottom: '3.5rem' }}>
          <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '1rem' }}>
            {t.legal.deathTypesTitle}
          </h2>
          <div className="grid-2" style={{ gap: '2rem' }}>
            <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
              <span className="badge badge-forest" style={{ marginBottom: '0.75rem' }}>Brain-Stem Death (BSD)</span>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1rem' }}>
                {t.legal.brainDeath}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.75rem', borderRadius: 'var(--radius-xs)' }}>
                <strong>Mandatory Statutory Panel (Form 10):</strong>
                <div>1. Registered Medical Practitioner in charge of hospital</div>
                <div>2. Independent doctor nominated from state panel</div>
                <div>3. Neurologist / Neurosurgeon</div>
                <div>4. Treating physician</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
              <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Circulatory Death</span>
              <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1rem' }}>
                {t.legal.cardiacDeath}
              </p>
              <div style={{ fontSize: '0.82rem', color: 'var(--color-teal)', backgroundColor: 'var(--color-teal-soft)', padding: '0.75rem', borderRadius: 'var(--radius-xs)' }}>
                <strong>Post-Mortem Retrieval Windows:</strong>
                <div>• Corneas: Best within 6 hours of death</div>
                <div>• Skin: Within 6 hours</div>
                <div>• Heart Valves & Bone: Within 12 to 24 hours under refrigeration</div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 9: Next of Kin Consent Requirement */}
        <div className="grid-2" style={{ gap: '2.5rem', marginBottom: '3.5rem' }}>
          <div className="card" style={{ borderLeft: '5px solid var(--color-forest)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Users size={24} color="var(--color-forest)" />
              <h3 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                {t.legal.consentTitle}
              </h3>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1rem' }}>
              {t.legal.consentDesc}
            </p>
            <div style={{ backgroundColor: 'var(--color-ivory)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem' }}>
              <strong>Priority Order of Legal Next-of-Kin:</strong>
              <div style={{ color: 'var(--color-text-secondary)', marginTop: '0.4rem' }}>
                1. Spouse &gt; 2. Adult Son/Daughter &gt; 3. Parents &gt; 4. Adult Brother/Sister
              </div>
            </div>
          </div>

          <div className="card" style={{ borderLeft: '5px solid var(--color-status-danger)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <AlertTriangle size={24} color="var(--color-status-danger)" />
              <h3 className="heading-3" style={{ color: 'var(--color-status-danger)' }}>
                {t.legal.penaltiesTitle}
              </h3>
            </div>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              {t.legal.penaltiesDesc}
            </p>
            <div style={{ backgroundColor: 'var(--color-status-danger-bg)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--color-status-danger)' }}>
              <strong>Criminal Provisions (Section 19):</strong> All financial inducements, brokers, and unauthorized clinics face mandatory criminal prosecution and license revocation.
            </div>
          </div>
        </div>

        {/* Official Resources & Links */}
        <div className="card" style={{ padding: '2rem' }}>
          <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1rem' }}>
            Official Government Legislation & Forms
          </h3>
          <div className="grid-3" style={{ gap: '1rem' }}>
            <a 
              href="https://notto.mohfw.gov.in/WriteReadData/Portal/News/THOTA-Act-1994.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'space-between' }}
            >
              <span>THOTA Act 1994 (PDF)</span>
              <ExternalLink size={14} />
            </a>
            <a 
              href="https://notto.mohfw.gov.in/WriteReadData/Portal/News/THOTA-Rules-2014.pdf" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'space-between' }}
            >
              <span>THOTA Rules 2014 & Forms</span>
              <ExternalLink size={14} />
            </a>
            <a 
              href="https://notto.mohfw.gov.in/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'space-between' }}
            >
              <span>NOTTO National Portal</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
