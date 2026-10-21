import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  BookOpen, 
  ExternalLink, 
  Award,
  RefreshCw,
  Sparkles
} from 'lucide-react';

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MythsFactsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Interactive Quiz State
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const categories = ['All', 'Medical Ethics', 'Religion & Culture', 'Age & Suitability', 'Legal & Financial'];

  const mythsData = [
    {
      id: 1,
      category: 'Medical Ethics',
      myth: "If doctors know I am an organ donor, they won't try as hard to save my life in the emergency room.",
      mythTe: "నేను అవయవ దాతనని వైద్యులకు తెలిస్తే, అత్యవసర చికిత్సలో నన్ను రక్షించడానికి వారు తగినంత ప్రయత్నం చేయరు.",
      fact: "Completely false. The medical team treating you in an ICU or emergency ward has zero connection to the transplant team. Organ donation is only ever evaluated after all exhaustive, life-saving measures have failed and brain-stem death has been legally certified twice, 6 hours apart, by four independent doctors.",
      factTe: "ఇది పూర్తిగా అబద్ధం. అత్యవసర విభాగంలో మీకు చికిత్స చేసే వైద్యులకు మరియు అవయవ మార్పిడి బృందానికి ఎటువంటి సంబంధం ఉండదు. అన్ని రకాల ప్రాణరక్షణ చికిత్సలు విఫలమైన తర్వాతే అవయవ దానం గురించి చర్చిస్తారు.",
      source: "National Organ & Tissue Transplant Organisation (NOTTO) Guidelines Section 4.2",
      sourceUrl: "https://notto.mohfw.gov.in/",
      reviewedDate: "January 2026"
    },
    {
      id: 2,
      category: 'Religion & Culture',
      myth: "Major religions in India forbid or discourage organ donation.",
      mythTe: "భారతదేశంలోని ప్రధాన మతాలు అవయవ దానాన్ని నిషేధిస్తాయి లేదా నిరుత్సాహపరుస్తాయి.",
      fact: "All major world and Indian faiths—including Hinduism, Islam, Christianity, Sikhism, Jainism, and Buddhism—view organ donation as a profound, selfless act of compassion, charity ('Daan'), and saving human life. Spiritual scholars emphasize that restoring life honors the divine.",
      factTe: "హిందూ, ఇస్లాం, క్రైస్తవ, సిక్కు, జైన మరియు బౌద్ధ మతాలు అన్నీ అవయవ దానాన్ని గొప్ప మానవతావాద దానంగా ('దానం') మరియు అత్యున్నత పుణ్యకార్యంగా పరిగణిస్తాయి.",
      source: "World Health Organization (WHO) & National Bioethics Commission",
      sourceUrl: "https://www.who.int/",
      reviewedDate: "February 2026"
    },
    {
      id: 3,
      category: 'Age & Suitability',
      myth: "I am too old or have medical conditions like diabetes, so my organs cannot be used.",
      mythTe: "నాకు వయస్సు అయిపోయింది లేదా మధుమేహం (షుగర్) ఉంది, కాబట్టి నా అవయవాలు దానానికి పనికిరావు.",
      fact: "There is no strict upper age limit. People in their 70s and 80s have saved lives with liver, kidney, or cornea donations. Even individuals with hypertension, past infections, or diabetes can frequently donate specific organs or tissues. Suitability is evaluated scientifically on a case-by-case basis by transplant physicians at the time of donation.",
      factTe: "అవయవ దానానికి కచ్చితమైన గరిష్ట వయోపరిమితి లేదు. 70 లేదా 80 ఏళ్ల వయస్సు వారు కూడా కార్నియా (కంటి నల్లగుడ్డు), కాలేయం లేదా మూత్రపిండాలను దానం చేయవచ్చు.",
      source: "All India Institute of Medical Sciences (AIIMS) Clinical Retrieval Protocols",
      sourceUrl: "https://www.aiims.edu/",
      reviewedDate: "January 2026"
    },
    {
      id: 4,
      category: 'Legal & Financial',
      myth: "My family will be charged extra hospital fees if I donate organs, or we might receive compensation.",
      mythTe: "అవయవాలు దానం చేస్తే నా కుటుంబం ఆసుపత్రికి అదనపు రుసుము చెల్లించాల్సి ఉంటుంది లేదా మాకు నష్టపరిహారం లభిస్తుంది.",
      fact: "Organ donation is strictly free of charge to the donor family. All costs related to surgical organ retrieval, donor preservation, and transport are legally borne by the transplant center or recipient. Under Section 19 of the THOTA Act, any buying, selling, or financial compensation is a severe criminal offense.",
      factTe: "దాత కుటుంబం నుండి ఎలాంటి అదనపు రుసుము వసూలు చేయబడదు. అవయవాల సేకరణ ఖర్చులన్నీ మార్పిడి కేంద్రమే భరిస్తుంది. అలాగే అవయవాలను విక్రయించడం చట్టరీత్యా తీవ్రమైన నేరం.",
      source: "Transplantation of Human Organs and Tissues Act (THOTA 1994, Sec. 19)",
      sourceUrl: "https://dghs.gov.in/",
      reviewedDate: "March 2026"
    },
    {
      id: 5,
      category: 'Medical Ethics',
      myth: "Organ retrieval disfigures the deceased body, making an open-casket funeral or traditional rites impossible.",
      mythTe: "అవయవాల సేకరణ వలన మృతదేహం రూపురేఖలు మారిపోతాయి, సాంప్రదాయ అంత్యక్రియలు నిర్వహించడం సాధ్యం కాదు.",
      fact: "Organ retrieval is performed with the utmost surgical dignity by board-certified surgeons in sterile operating rooms. Incisions are closed carefully with cosmetic sutures and dressed, exactly like any standard surgery. The donor's body is treated with reverent respect, and families can perform all customary funeral rites without delay.",
      factTe: "అవయవాల సేకరణ అత్యంత గౌరవప్రదంగా సర్జన్లచే ఆపరేషన్ థియేటర్‌లో జరుగుతుంది. కుట్లు సాధారణ శస్త్రచికిత్స లాగానే వేయబడతాయి. అంత్యక్రియలను గౌరవప్రదంగా నిర్వహించుకోవచ్చు.",
      source: "Indian Society of Organ Transplantation (ISOT) Ethical Standards",
      sourceUrl: "https://isot.co.in/",
      reviewedDate: "February 2026"
    },
    {
      id: 6,
      category: 'Age & Suitability',
      myth: "Rich or influential people get priority on the organ waiting list.",
      mythTe: "ధనవంతులు లేదా పలుకుబడి ఉన్నవారికే అవయవాల కేటాయింపులో ప్రాధాన్యత లభిస్తుంది.",
      fact: "Strictly regulated. In India, waiting lists and organ allocation are governed by computerized algorithms operated by NOTTO, ROTTO, and SOTTO. Allocation priority is determined transparently by medical urgency (MELD score for liver, pediatric status, clinical compatibility, blood group, tissue cross-match), and waiting time. Wealth or status plays zero role.",
      factTe: "భారతదేశంలో అవయవ కేటాయింపులు NOTTO మరియు SOTTO ద్వారా కంప్యూటరైజ్డ్ నిబంధనల ప్రకారం జరుగుతాయి. వైద్య అత్యవసర పరిస్థితి మరియు రక్త వర్గం సరిపోలిక ఆధారంగానే నిర్ణయించబడుతుంది.",
      source: "NOTTO National Organ Allocation Policy Guidelines",
      sourceUrl: "https://notto.mohfw.gov.in/",
      reviewedDate: "January 2026"
    }
  ];

  const quizQuestions: QuizQuestion[] = [
    {
      question: "Under Indian law (THOTA 1994), who must provide mandatory legal written consent before deceased organ retrieval can take place?",
      options: [
        "The treating hospital's security in-charge",
        "The legal next-of-kin / family members of the deceased",
        "The local municipal health magistrate",
        "Only the donor's employer"
      ],
      correctIndex: 1,
      explanation: "Under Section 9 of THOTA 1994, even if an individual signed a donor pledge or holds a card, the mandatory written consent of the immediate next-of-kin / family is legally required."
    },
    {
      question: "How is brain-stem death (BSD) certified in India to ensure absolute medical and legal certainty?",
      options: [
        "By a single resident junior doctor on duty",
        "By an automated ICU monitor alert",
        "Twice, 6 hours apart, by a panel of 4 independent doctors including a neurologist/neurosurgeon",
        "Only by a police coroner"
      ],
      correctIndex: 2,
      explanation: "Indian law mandates that brain death must be certified twice, six hours apart, by four certified doctors: the hospital medical superintendent, the treating doctor, and two independent specialists (including a neurologist/neurosurgeon)."
    },
    {
      question: "Which of the following tissues can be donated after natural circulatory death (cardiac arrest)?",
      options: [
        "Heart and lungs only",
        "Corneas (eyes), skin, heart valves, and bones",
        "Whole brain and spinal cord",
        "Solid liver and whole intestines"
      ],
      correctIndex: 1,
      explanation: "Tissues such as corneas (within 6 hours), skin, heart valves, and bone can be retrieved after natural circulatory death, restoring sight, mobility, and healing to numerous recipients."
    },
    {
      question: "How do peripheral blood stem cell (PBSC) donations for bone marrow transplant work in ~90% of cases today?",
      options: [
        "Invasive open spinal surgery with 6 months bed rest",
        "A safe outpatient blood filtration process (apheresis) similar to platelet donation",
        "Removing a whole organ permanently",
        "Blood is taken and never regenerated"
      ],
      correctIndex: 1,
      explanation: "In ~90% of cases, stem cells are collected via a non-surgical outpatient apheresis procedure. The donor's body completely replenishes the stem cells within 4-6 weeks."
    },
    {
      question: "What is the penalty for buying, selling, or commercially trafficking human organs in India under THOTA?",
      options: [
        "A small fine of ₹500 with verbal warning",
        "Up to 10 years rigorous imprisonment and fine up to ₹1 Crore",
        "No penalty if both parties agree",
        "Only a temporary suspension of driver's license"
      ],
      correctIndex: 1,
      explanation: "Under Section 19 of THOTA, commercial organ dealing is a serious non-bailable criminal offense punishable by rigorous imprisonment up to 10 years and fines up to ₹1 Crore."
    }
  ];

  const filteredMyths = mythsData.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.myth.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.fact.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOptionSelect = (index: number) => {
    if (showAnswer) return;
    setSelectedOption(index);
    setShowAnswer(true);
    if (index === quizQuestions[currentQIndex].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQIndex + 1 < quizQuestions.length) {
      setCurrentQIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowAnswer(false);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setQuizStarted(false);
    setCurrentQIndex(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="section-header">
            <span className="badge badge-teal">{t.myths.badge}</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)' }}>
              {t.myths.title}
            </h1>
            <p className="subheading">
              {t.myths.subtitle}
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div style={{ maxWidth: '780px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.75rem', height: '3.2rem', fontSize: '1rem' }}
                placeholder={t.myths.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ borderRadius: 'var(--radius-full)' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Myths & Facts Grid */}
      <div className="container" style={{ marginTop: '3.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '2rem', marginBottom: '4.5rem' }}>
          {filteredMyths.map((item) => (
            <div 
              key={item.id} 
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderLeft: '5px solid var(--color-forest)'
              }}
            >
              <div>
                <span className="badge badge-sage" style={{ marginBottom: '1rem', fontSize: '0.75rem' }}>
                  {item.category}
                </span>

                {/* Common Myth Block */}
                <div style={{ backgroundColor: 'var(--color-status-danger-bg)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-status-danger)', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                    <XCircle size={15} />
                    <span>{t.myths.mythLabel}</span>
                  </div>
                  <p style={{ color: 'var(--color-status-danger)', fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.5 }}>
                    "{item.myth}"
                  </p>
                </div>

                {/* Medical Fact Block */}
                <div style={{ backgroundColor: 'var(--color-status-success-bg)', borderRadius: 'var(--radius-sm)', padding: '1.15rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-status-success)', fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                    <CheckCircle2 size={15} />
                    <span>{t.myths.factLabel}</span>
                  </div>
                  <p style={{ color: 'var(--color-text-primary)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                    {item.fact}
                  </p>
                </div>
              </div>

              {/* Verified Clinical Reference */}
              <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '0.85rem', fontSize: '0.8rem', color: 'var(--color-text-tertiary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--color-forest)' }}>
                    {item.source}
                  </div>
                  <div>Reviewed: {item.reviewedDate}</div>
                </div>
                <a 
                  href={item.sourceUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                >
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* =========================================================================
            EDUCATIONAL QUIZ SECTION
            ========================================================================= */}
        <div 
          className="card card-warm"
          style={{
            maxWidth: '820px',
            margin: '0 auto',
            padding: '3rem 2.5rem',
            border: '2px solid var(--color-sage-border)',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <span className="badge badge-forest">{t.myths.quizBadge}</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              {t.myths.quizTitle}
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              {t.myths.quizSubtitle}
            </p>
          </div>

          {!quizStarted ? (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div 
                style={{
                  width: '4.5rem',
                  height: '4.5rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-sage-soft)',
                  color: 'var(--color-forest)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem auto'
                }}
              >
                <BookOpen size={36} />
              </div>
              <p style={{ color: 'var(--color-text-secondary)', maxWidth: '500px', margin: '0 auto 1.75rem auto', lineHeight: 1.6 }}>
                Challenge yourself on 5 quick questions concerning Indian organ donation laws, brain death certification, and stem-cell donation facts.
              </p>
              <button
                onClick={() => setQuizStarted(true)}
                className="btn btn-primary btn-lg"
              >
                {t.myths.takeQuizBtn}
              </button>
            </div>
          ) : !quizFinished ? (
            <div>
              {/* Question Progress Tracker */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', fontSize: '0.85rem', color: 'var(--color-text-tertiary)' }}>
                <span>{t.myths.question} {currentQIndex + 1} of {quizQuestions.length}</span>
                <span>Score: {score} / {quizQuestions.length}</span>
              </div>

              {/* Progress Bar */}
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--color-beige-border)', borderRadius: '3px', marginBottom: '1.75rem', overflow: 'hidden' }}>
                <div 
                  style={{
                    width: `${((currentQIndex + 1) / quizQuestions.length) * 100}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-forest)',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>

              {/* Question Text */}
              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.5rem', lineHeight: 1.45 }}>
                {quizQuestions[currentQIndex].question}
              </h3>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem' }}>
                {quizQuestions[currentQIndex].options.map((opt, idx) => {
                  let btnBg = 'var(--color-surface-white)';
                  let btnBorder = 'var(--color-beige-border)';
                  let textColor = 'var(--color-text-primary)';

                  if (showAnswer) {
                    if (idx === quizQuestions[currentQIndex].correctIndex) {
                      btnBg = 'var(--color-status-success-bg)';
                      btnBorder = 'var(--color-status-success)';
                      textColor = 'var(--color-status-success)';
                    } else if (idx === selectedOption) {
                      btnBg = 'var(--color-status-danger-bg)';
                      btnBorder = 'var(--color-status-danger)';
                      textColor = 'var(--color-status-danger)';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleOptionSelect(idx)}
                      disabled={showAnswer}
                      style={{
                        padding: '1rem 1.25rem',
                        textAlign: 'left',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: btnBg,
                        border: `1.5px solid ${btnBorder}`,
                        color: textColor,
                        fontSize: '0.95rem',
                        fontWeight: 500,
                        cursor: showAnswer ? 'default' : 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{opt}</span>
                      {showAnswer && idx === quizQuestions[currentQIndex].correctIndex && (
                        <CheckCircle2 size={18} color="var(--color-status-success)" />
                      )}
                      {showAnswer && idx === selectedOption && idx !== quizQuestions[currentQIndex].correctIndex && (
                        <XCircle size={18} color="var(--color-status-danger)" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Feedback & Explanation */}
              {showAnswer && (
                <div style={{ backgroundColor: 'var(--color-ivory)', border: '1px solid var(--color-sage-border)', borderRadius: 'var(--radius-sm)', padding: '1.25rem', marginBottom: '1.5rem' }}>
                  <strong style={{ display: 'block', color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                    {selectedOption === quizQuestions[currentQIndex].correctIndex ? '✓ Correct!' : 'Explanation:'}
                  </strong>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    {quizQuestions[currentQIndex].explanation}
                  </p>
                </div>
              )}

              {/* Next Button */}
              {showAnswer && (
                <div style={{ textAlign: 'right' }}>
                  <button
                    onClick={handleNextQuestion}
                    className="btn btn-primary"
                  >
                    {currentQIndex + 1 < quizQuestions.length ? t.myths.nextQuestion : t.myths.finishQuiz}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Quiz Completed View */
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <div 
                style={{
                  width: '4.5rem',
                  height: '4.5rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-status-success-bg)',
                  color: 'var(--color-status-success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem auto'
                }}
              >
                <Award size={36} />
              </div>

              <h3 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Quiz Completed!
              </h3>
              <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1.5rem' }}>
                {t.myths.scoreText}: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
              </p>
              <p style={{ color: 'var(--color-text-secondary)', maxWidth: '480px', margin: '0 auto 2rem auto', lineHeight: 1.6 }}>
                {score >= 4 
                  ? 'Outstanding knowledge! You have a firm grasp of Indian organ donation laws and clinical facts.' 
                  : 'Great effort! Take a moment to review the myths and legal sections to further strengthen your awareness.'}
              </p>
              <button
                onClick={resetQuiz}
                className="btn btn-secondary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <RefreshCw size={16} /> Retake Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
