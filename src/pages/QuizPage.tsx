import React, { useState, useEffect } from 'react';
import { QuizService, ShuffledQuizQuestion, QuizAttemptResult } from '../services/quizService';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/db';
import { exportCertificatePDF } from '../services/certificatePdf';
import confetti from 'canvas-confetti';
import { 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Award, 
  Star, 
  ArrowRight, 
  RefreshCw, 
  BookOpen, 
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  Download
} from 'lucide-react';

interface QuizPageProps {
  setActiveTab: (tab: string) => void;
  openPledgeModal: () => void;
}

export const QuizPage: React.FC<QuizPageProps> = ({ setActiveTab, openPledgeModal }) => {
  const { user } = useAuth();

  // State
  const [currentQuestions, setCurrentQuestions] = useState<Array<{
    id: string;
    category: string;
    question: string;
    options: string[];
  }>>([]);
  const [attemptId, setAttemptId] = useState<string>('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const [isStarted, setIsStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);

  // Initialize a new randomized attempt
  const startNewQuiz = () => {
    const { attemptId: newId, questions } = QuizService.generateAttemptQuestions();
    setAttemptId(newId);
    setCurrentQuestions(questions);
    setCurrentIndex(0);
    setAnswers({});
    setSelectedOption(null);
    setResult(null);
    setIsStarted(true);
  };

  const handleSelectOption = (option: string) => {
    setSelectedOption(option);
  };

  const handleNextQuestion = () => {
    if (!selectedOption) return;

    const currentQ = currentQuestions[currentIndex];
    const updatedAnswers = {
      ...answers,
      [currentQ.id]: selectedOption
    };
    setAnswers(updatedAnswers);
    setSelectedOption(null);

    if (currentIndex + 1 < currentQuestions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Completed all 10 questions - submit attempt for evaluation
      finishQuiz(updatedAnswers);
    }
  };

  const finishQuiz = (finalAnswers: Record<string, string>) => {
    setIsSubmitting(true);
    setTimeout(() => {
      const evaluation = QuizService.evaluateAttempt(
        attemptId,
        finalAnswers,
        user?.email,
        user?.fullName
      );
      setResult(evaluation);
      setIsSubmitting(false);

      if (evaluation.isPassed || evaluation.score >= 6) {
        db.issueCertificate(
          user?.id || 'vol-demo-1',
          user?.fullName || 'Rohit K. Murthy',
          'awareness_completion'
        );
      }

      if (evaluation.isHighScore || evaluation.isPassed) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#1E382B', '#3A6D74', '#8FA89B', '#D4AF37']
          });
        } catch {
          // Graceful fallback
        }
      }
    }, 400);
  };

  const currentQ = currentQuestions[currentIndex];

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Interactive Education</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
              Organ Donation Awareness Quiz
            </h1>
            <p className="subheading" style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--color-text-secondary)' }}>
              Test your knowledge with 10 randomized awareness questions drawn from medical and legal facts in India. Learn the facts, challenge common myths, and earn volunteer credits.
            </p>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container" style={{ maxWidth: '780px' }}>
          {!isStarted && !result ? (
            /* Intro / Launch Card */
            <div 
              className="card" 
              style={{ 
                padding: '3rem 2.5rem', 
                textAlign: 'center', 
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              <div 
                style={{
                  width: '4rem',
                  height: '4rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-sage-soft)',
                  color: 'var(--color-forest)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem auto'
                }}
              >
                <HelpCircle size={32} />
              </div>

              <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                How the Quiz Works
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.98rem', lineHeight: 1.6, maxWidth: '580px', margin: '0 auto 2rem auto' }}>
                Each attempt presents 10 randomized questions on Indian donation laws (THOA 1994), brain-stem death criteria, myths vs. facts, and family discussions.
              </p>

              {/* Reward Highlights */}
              <div 
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginBottom: '2.5rem',
                  textAlign: 'left'
                }}
              >
                <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-forest)', fontWeight: 700, marginBottom: '0.25rem' }}>
                    <Award size={18} />
                    <span>10 Credits</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                    Earned once per day upon completing all 10 questions.
                  </p>
                </div>

                <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-forest)', fontWeight: 700, marginBottom: '0.25rem' }}>
                    <Sparkles size={18} color="var(--color-teal)" />
                    <span>Awareness Learner</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                    Badge awarded automatically to celebrate your commitment.
                  </p>
                </div>

                <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#B8860B', fontWeight: 700, marginBottom: '0.25rem' }}>
                    <Star size={18} />
                    <span>Knowledge Star</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: 0 }}>
                    Special honor badge for achieving a score of 8/10 or higher.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={startNewQuiz}
                className="btn btn-primary"
                style={{
                  padding: '0.85rem 2.25rem',
                  fontSize: '1.05rem',
                  fontWeight: 700
                }}
              >
                Start Awareness Quiz (10 Questions)
              </button>
            </div>
          ) : isStarted && !result ? (
            /* Active Question Card */
            <div 
              className="card" 
              style={{ 
                padding: '2.5rem', 
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              {/* Progress Indicator */}
              <div style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-forest)' }}>
                  <span>Question {currentIndex + 1} of {currentQuestions.length}</span>
                  <span style={{ color: 'var(--color-text-tertiary)' }}>{Math.round(((currentIndex) / currentQuestions.length) * 100)}% complete</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--color-beige-border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      width: `${((currentIndex + 1) / currentQuestions.length) * 100}%`, 
                      height: '100%', 
                      backgroundColor: 'var(--color-forest)',
                      transition: 'width 0.3s ease'
                    }} 
                  />
                </div>
              </div>

              {/* Question Text */}
              <h2 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.75rem', lineHeight: 1.5 }}>
                {currentQ.question}
              </h2>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2rem' }}>
                {currentQ.options.map((option, idx) => {
                  const isSelected = selectedOption === option;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(option)}
                      style={{
                        padding: '1rem 1.25rem',
                        borderRadius: 'var(--radius-md)',
                        border: `2px solid ${isSelected ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                        backgroundColor: isSelected ? 'var(--color-sage-soft)' : '#FFFFFF',
                        color: isSelected ? 'var(--color-forest)' : 'var(--color-text-primary)',
                        textAlign: 'left',
                        fontSize: '0.95rem',
                        lineHeight: 1.5,
                        cursor: 'pointer',
                        fontWeight: isSelected ? 600 : 400,
                        transition: 'all 0.15s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{option}</span>
                      <div 
                        style={{
                          width: '1.25rem',
                          height: '1.25rem',
                          borderRadius: '50%',
                          border: `2px solid ${isSelected ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                          backgroundColor: isSelected ? 'var(--color-forest)' : '#FFFFFF',
                          flexShrink: 0,
                          marginLeft: '1rem'
                        }} 
                      />
                    </button>
                  );
                })}
              </div>

              {/* Action Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  disabled={!selectedOption || isSubmitting}
                  onClick={handleNextQuestion}
                  className="btn btn-primary"
                  style={{
                    padding: '0.75rem 1.75rem',
                    fontWeight: 700,
                    opacity: selectedOption ? 1 : 0.5,
                    cursor: selectedOption ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <span>{currentIndex + 1 < currentQuestions.length ? 'Next Question' : 'Submit Answers'}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : result ? (
            /* Results View */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Thank You & Score Banner */}
              <div 
                className="card"
                style={{
                  padding: '2.5rem',
                  textAlign: 'center',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-beige-border)'
                }}
              >
                <div 
                  style={{
                    width: '4rem',
                    height: '4rem',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-status-success-bg)',
                    color: 'var(--color-status-success)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.25rem auto'
                  }}
                >
                  <CheckCircle2 size={36} />
                </div>

                <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                  Congratulations! You completed the VitalConnect Awareness Quiz.
                </h2>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '1rem', lineHeight: 1.6, maxWidth: '600px', margin: '0 auto 1.75rem auto' }}>
                  Thank you for taking time to learn, challenge myths, and support informed organ donation awareness.
                </p>

                {/* Score & Rewards Cards */}
                <div 
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '1rem',
                    marginBottom: '2rem'
                  }}
                >
                  <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Your Score</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-forest)' }}>
                      {result.score} / {result.totalQuestions}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                      {result.percentage}% accuracy
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Credits Earned</div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-teal)' }}>
                      +{result.creditsEarned}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>
                      {result.creditsEarned > 0 ? 'Added to your account' : 'Daily limit reached'}
                    </div>
                  </div>

                  <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', textTransform: 'uppercase', fontWeight: 600 }}>Badges Unlocked</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                      {result.badgesAwarded.map(badge => (
                        <span 
                          key={badge}
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.5rem',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: badge.includes('Star') ? '#FFF4D6' : 'var(--color-sage-soft)',
                            color: badge.includes('Star') ? '#B8860B' : 'var(--color-forest)',
                            display: 'inline-block'
                          }}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Awareness Completion Certificate Unlocked Banner */}
                {(result.isPassed || result.score >= 6) && (
                  <div 
                    style={{
                      backgroundColor: '#FCFBF7',
                      border: '1.5px solid var(--color-forest)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1.25rem 1.5rem',
                      marginBottom: '1.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'var(--color-sage-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-forest)', flexShrink: 0 }}>
                        <Award size={22} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '1rem' }}>
                          Awareness Completion Certificate Unlocked!
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                          Recognizing your verified knowledge of Indian organ and stem cell donation facts.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const cert = db.issueCertificate(user?.id || 'vol-demo-1', user?.fullName || 'Rohit K. Murthy', 'awareness_completion');
                          exportCertificatePDF(cert);
                        }}
                        className="btn btn-primary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        <Download size={14} /> Download Certificate (PDF)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('certificates')}
                        className="btn btn-secondary btn-sm"
                      >
                        View in Registry
                      </button>
                    </div>
                  </div>
                )}

                {/* Retake & Action Buttons */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={startNewQuiz}
                    className="btn btn-secondary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <RefreshCw size={16} /> Retake Quiz (New Questions)
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('organs')}
                    className="btn btn-primary"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <BookOpen size={16} /> Explore Organs We Can Donate
                  </button>
                  <button
                    type="button"
                    onClick={openPledgeModal}
                    className="btn"
                    style={{
                      backgroundColor: 'var(--color-forest)',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      padding: '0.65rem 1.25rem',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    Take the Pledge
                  </button>
                </div>
              </div>

              {/* Detailed Question Review with Explanations */}
              <div className="card" style={{ padding: '2rem', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)' }}>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
                  Review Your Answers & Clinical Explanations
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {result.detailedReview.map((item, idx) => (
                    <div 
                      key={item.questionId}
                      style={{
                        padding: '1.25rem',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: item.isCorrect ? 'var(--color-status-success-bg)' : 'var(--color-ivory-warm)',
                        border: `1px solid ${item.isCorrect ? 'rgba(74, 107, 91, 0.2)' : 'var(--color-beige-border)'}`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', marginBottom: '0.5rem' }}>
                        {item.isCorrect ? (
                          <CheckCircle2 size={18} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                        ) : (
                          <XCircle size={18} color="var(--color-status-danger)" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                        )}
                        <div style={{ fontWeight: 700, color: 'var(--color-forest)', fontSize: '0.95rem' }}>
                          Q{idx + 1}. {item.question}
                        </div>
                      </div>

                      <div style={{ paddingLeft: '1.75rem', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <div>
                          <strong>Your answer: </strong>
                          <span style={{ color: item.isCorrect ? 'var(--color-forest)' : 'var(--color-status-danger)', fontWeight: 600 }}>
                            {item.userSelectedAnswer}
                          </span>
                        </div>

                        {!item.isCorrect && (
                          <div>
                            <strong>Correct answer: </strong>
                            <span style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
                              {item.correctAnswer}
                            </span>
                          </div>
                        )}

                        <div style={{ marginTop: '0.4rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, fontSize: '0.86rem' }}>
                          <strong>Explanation: </strong>{item.explanation}
                        </div>

                        <div style={{ marginTop: '0.25rem', fontSize: '0.78rem', color: 'var(--color-teal)', fontWeight: 600 }}>
                          Source: {item.source}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
};
