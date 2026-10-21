import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, DonorPledge } from '../services/db';
import { QuizService, QuizAttemptResult } from '../services/quizService';
import { 
  User, 
  HeartHandshake, 
  HelpCircle, 
  Award, 
  CheckCircle2, 
  Download, 
  Calendar, 
  Star, 
  ShieldCheck, 
  ArrowRight,
  RefreshCw,
  Clock,
  Sparkles
} from 'lucide-react';

interface AccountPageProps {
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({ setActiveTab, openPledgeModal }) => {
  const { user, role, loginAs, logout } = useAuth();

  // Find user's pledge
  const pledges = db.getPledges();
  const userPledge = user?.email 
    ? pledges.find(p => p.email.toLowerCase() === user.email.toLowerCase())
    : null;

  // Find user's quiz attempts
  const quizAttempts = user?.email 
    ? QuizService.getAttemptsByUser(user.email) 
    : [];

  // Submissions
  const submissions = db.getSubmissions().filter(s => s.volunteerId === (user?.id || 'vol-demo-1'));
  const approvedCount = submissions.filter(s => s.status === 'approved').length;

  // Calculate totals
  const totalQuizCredits = quizAttempts.reduce((acc, a) => acc + (a.creditsEarned || 0), 0);
  const totalMissionCredits = approvedCount * 20;
  const totalCredits = totalQuizCredits + totalMissionCredits;

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Personal Account</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
              My VitalConnect Account
            </h1>
            <p className="subheading" style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
              Manage your awareness pledge status, review your quiz history, view earned badges, and track your volunteer contributions.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          {/* User Profile Card */}
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <div 
                style={{
                  width: '3.75rem',
                  height: '3.75rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-sage-soft)',
                  color: 'var(--color-forest)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  fontWeight: 800
                }}
              >
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div>
                <h2 className="heading-2" style={{ color: 'var(--color-forest)', margin: 0, fontSize: '1.4rem' }}>
                  {user?.fullName || 'Guest Participant'}
                </h2>
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                  {user?.email || 'guest@vitalconnect.org'} • <span style={{ textTransform: 'capitalize' }}>{role?.replace('_', ' ')}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => loginAs('volunteer')}
                className={`btn btn-sm ${role === 'volunteer' ? 'btn-primary' : 'btn-secondary'}`}
              >
                Volunteer
              </button>
              <button
                type="button"
                onClick={() => loginAs('hospital_admin')}
                className={`btn btn-sm ${role === 'hospital_admin' ? 'btn-primary' : 'btn-secondary'}`}
              >
                Hospital Admin
              </button>
            </div>
          </div>

          {/* SECTION 1: PLEDGE STATUS */}
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <HeartHandshake size={22} color="var(--color-forest)" />
              <h3 className="heading-3" style={{ color: 'var(--color-forest)', margin: 0 }}>
                Donation Awareness Pledge Status
              </h3>
            </div>

            {userPledge ? (
              <div 
                style={{
                  border: '2px solid var(--color-forest)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                  backgroundColor: '#FFFDF9'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-beige-border)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase' }}>
                      Active Awareness Pledge
                    </span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                      {userPledge.fullName}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>Reference Code</span>
                    <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-forest)' }}>
                      {userPledge.pledgeCode}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', fontSize: '0.88rem' }}>
                  <div>
                    <strong style={{ color: 'var(--color-forest)' }}>Date Recorded: </strong>
                    <div>{new Date(userPledge.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--color-forest)' }}>Organs of Interest: </strong>
                    <div>{userPledge.pledgedOrgans.join(', ')}</div>
                  </div>
                  <div>
                    <strong style={{ color: 'var(--color-forest)' }}>Family Informed: </strong>
                    <div style={{ color: 'var(--color-status-success)', fontWeight: 600 }}>✓ Confirmed</div>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--color-beige-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <ShieldCheck size={16} color="var(--color-forest)" />
                    <span>Database verified record. Share this reference code with your family.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                  >
                    <Download size={14} /> Print Card
                  </button>
                </div>
              </div>
            ) : (
              <div 
                style={{
                  textAlign: 'center',
                  padding: '2rem',
                  backgroundColor: 'var(--color-ivory-warm)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-beige-border)'
                }}
              >
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                  No awareness pledge recorded for <strong>{user?.email || 'this account'}</strong> yet. Record your support for organ donation awareness and family discussion.
                </p>
                <button
                  type="button"
                  onClick={openPledgeModal}
                  className="btn btn-primary"
                >
                  Take the Donation Awareness Pledge
                </button>
              </div>
            )}
          </div>

          {/* SECTION 2: QUIZ HISTORY */}
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <HelpCircle size={22} color="var(--color-forest)" />
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', margin: 0 }}>
                  Quiz History & Scores
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <RefreshCw size={14} /> Take Quiz
              </button>
            </div>

            {quizAttempts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-tertiary)', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)' }}>
                No completed quiz attempts recorded yet. Take our 10-question awareness quiz to test your knowledge and earn credits!
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-beige-border)', color: 'var(--color-forest)' }}>
                      <th style={{ padding: '0.65rem' }}>Date</th>
                      <th style={{ padding: '0.65rem' }}>Score</th>
                      <th style={{ padding: '0.65rem' }}>Accuracy</th>
                      <th style={{ padding: '0.65rem' }}>Credits</th>
                      <th style={{ padding: '0.65rem' }}>Badges Earned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quizAttempts.map((att, idx) => (
                      <tr key={att.attemptId || idx} style={{ borderBottom: '1px solid var(--color-ivory-warm)' }}>
                        <td style={{ padding: '0.65rem', color: 'var(--color-text-secondary)' }}>
                          {new Date(att.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td style={{ padding: '0.65rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                          {att.score} / {att.totalQuestions}
                        </td>
                        <td style={{ padding: '0.65rem' }}>
                          <span style={{ color: att.percentage >= 80 ? 'var(--color-status-success)' : 'var(--color-forest)', fontWeight: 600 }}>
                            {att.percentage}%
                          </span>
                        </td>
                        <td style={{ padding: '0.65rem', color: 'var(--color-teal)', fontWeight: 700 }}>
                          +{att.creditsEarned}
                        </td>
                        <td style={{ padding: '0.65rem' }}>
                          <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                            {att.badgesAwarded?.map(b => (
                              <span 
                                key={b}
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '0.15rem 0.4rem',
                                  borderRadius: 'var(--radius-full)',
                                  backgroundColor: b.includes('Star') ? '#FFF4D6' : 'var(--color-sage-soft)',
                                  color: b.includes('Star') ? '#B8860B' : 'var(--color-forest)',
                                  fontWeight: 600
                                }}
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* SECTION 3: CREDITS & ACHIEVEMENTS */}
          <div 
            className="card"
            style={{
              padding: '2rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Award size={22} color="var(--color-forest)" />
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', margin: 0 }}>
                  Volunteer Credit Milestones & Certificates
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('volunteer')}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                Volunteer Portal <ArrowRight size={14} />
              </button>
            </div>

            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>Total Verified Credits</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--color-forest)', margin: '0.25rem 0' }}>
                  {totalCredits}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                  Quiz + approved community drives
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.15rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>Highest Tier Reached</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: totalCredits >= 250 ? '#B8860B' : totalCredits >= 100 ? '#718096' : totalCredits >= 10 ? '#A05A2C' : 'var(--color-text-tertiary)', margin: '0.4rem 0' }}>
                  {totalCredits >= 250 ? 'Gold' : totalCredits >= 100 ? 'Silver' : totalCredits >= 10 ? 'Bronze' : 'Participant'}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                  {totalCredits >= 10 ? 'Certificate eligible' : 'Complete quiz to earn Bronze'}
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', lineHeight: 1.5, margin: 0 }}>
              * VitalConnect credits reflect non-remunerated voluntary community service hours and educational contributions. They do not have cash value and do not confer any medical or official donor qualification.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
