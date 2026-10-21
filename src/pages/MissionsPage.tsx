import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { db, Mission } from '../services/db';
import { 
  Users, 
  Target, 
  FileCheck, 
  Award, 
  ArrowRight, 
  CheckCircle2, 
  ShieldAlert,
  Camera
} from 'lucide-react';

interface MissionsPageProps {
  setActiveTab: (tab: string) => void;
}

export const MissionsPage: React.FC<MissionsPageProps> = ({ setActiveTab }) => {
  const { lang, t } = useLanguage();
  const [missions] = useState<Mission[]>(() => db.getMissions());
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="section-header">
            <span className="badge badge-forest">{t.missions.badge}</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)' }}>
              {t.missions.title}
            </h1>
            <p className="subheading">
              {t.missions.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Campaign Grid */}
      <div className="container" style={{ marginTop: '3.5rem' }}>
        <div className="grid-2" style={{ gap: '2.5rem', marginBottom: '4rem' }}>
          {missions.map((mission) => (
            <div 
              key={mission.id} 
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: 0,
                overflow: 'hidden'
              }}
            >
              {/* Image Header */}
              <div style={{ height: '220px', position: 'relative' }}>
                <img
                  src={mission.image}
                  alt={mission.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div 
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '1rem',
                    backgroundColor: 'rgba(30, 56, 43, 0.85)',
                    backdropFilter: 'blur(4px)',
                    color: '#fff',
                    padding: '0.3rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}
                >
                  {mission.category}
                </div>
              </div>

              {/* Content Body */}
              <div style={{ padding: '1.75rem', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h2 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                    {mission.title}
                  </h2>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                    {mission.description}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', marginBottom: '1.5rem', backgroundColor: 'var(--color-ivory-warm)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <strong style={{ color: 'var(--color-forest)' }}>Target Group:</strong> {mission.targetAudience}
                    </div>
                    <div>
                      <strong style={{ color: 'var(--color-forest)' }}>Required Proof:</strong> {mission.requiredEvidence}
                    </div>
                    <div>
                      <strong style={{ color: 'var(--color-forest)' }}>Activity Credit:</strong> {mission.pointsCredit} Credits • Min {mission.minPledgesRequired} Pledges
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => setActiveTab('volunteer-dashboard')}
                    className="btn btn-primary"
                    style={{ flexGrow: 1 }}
                  >
                    <span>Submit Completed Mission</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Verification and Submission Rules */}
        <div className="card card-warm" style={{ padding: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <FileCheck size={28} color="var(--color-forest)" />
            <h2 className="heading-2" style={{ color: 'var(--color-forest)' }}>
              How Volunteer Submissions Are Reviewed
            </h2>
          </div>

          <div className="grid-3" style={{ gap: '1.5rem', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                1. Conduct Your Mission
              </div>
              <p>
                Follow our downloadable toolkits, presentation slides, and regional language pamphlets. Always obtain permission from the host institution.
              </p>
            </div>

            <div>
              <div style={{ fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                2. Private Evidence Upload
              </div>
              <p>
                Upload attendance sign-in sheets, geo-tagged photographs, or event links into your secure Volunteer Dashboard. Proof is kept strictly private.
              </p>
            </div>

            <div>
              <div style={{ fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                3. Partner Hospital Review
              </div>
              <p>
                Certified transplant coordinators from partner institutions review and verify your evidence, crediting your certificate milestones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
