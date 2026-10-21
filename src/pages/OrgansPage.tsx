import React, { useState } from 'react';
import { 
  HeartHandshake, 
  ChevronDown, 
  ChevronUp, 
  ExternalLink, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Scale,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface OrganInfo {
  id: string;
  name: string;
  iconSvg: React.ReactNode;
  summary: string;
  context: 'Living & Deceased' | 'Deceased Only';
  functionDetail: string;
  donationDetails: string;
  medicalLimitations: string;
  officialSource: string;
  sourceUrl: string;
}

const ORGANS: OrganInfo[] = [
  {
    id: 'kidney',
    name: 'Kidneys',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 12C11 12 8 16 8 22C8 30 14 36 20 36C22 36 24 34 24 30C24 26 22 24 20 22C18 20 18 16 20 14C20 13 18 12 16 12Z" fill="#3A6D74" fillOpacity="0.85"/>
        <path d="M32 12C37 12 40 16 40 22C40 30 34 36 28 36C26 36 24 34 24 30C24 26 26 24 28 22C30 20 30 16 28 14C28 13 30 12 32 12Z" fill="#3A6D74" fillOpacity="0.85"/>
      </svg>
    ),
    summary: 'Filters metabolic waste and excess fluid from blood to maintain fluid and electrolyte balance.',
    context: 'Living & Deceased',
    functionDetail: 'The two kidneys filter approximately 120 to 150 quarts of blood daily, generating 1 to 2 quarts of urine while balancing vital electrolytes and regulating blood pressure.',
    donationDetails: 'A healthy living donor can donate one kidney because the remaining kidney expands function to handle normal metabolic demands. Deceased donation provides both kidneys for two waitlisted recipients.',
    medicalLimitations: 'Requires normal kidney function (eGFR), absence of chronic kidney disease, controlled blood pressure, and negative viral serologies.',
    officialSource: 'NOTTO & Indian Society of Nephrology',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  },
  {
    id: 'liver',
    name: 'Liver',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 18C8 14 18 10 32 10C40 10 42 16 40 24C38 32 28 38 18 38C12 38 8 32 8 24V18Z" fill="#B87333" fillOpacity="0.85"/>
      </svg>
    ),
    summary: 'Essential metabolic organ synthesizing proteins, detoxifying waste, and producing digestive bile.',
    context: 'Living & Deceased',
    functionDetail: 'Performs over 500 vital biological functions including protein synthesis, cholesterol regulation, immune factor production, and blood purification.',
    donationDetails: 'Possesses a unique capacity to regenerate. A living donor can safely donate a segment (typically the right or left lobe), which regrows to near-normal functional capacity in both donor and recipient within 6 to 8 weeks.',
    medicalLimitations: 'Living donors undergo comprehensive volumetric CT imaging, vascular anatomy checks, liver biopsy if indicated, and psychological counseling.',
    officialSource: 'AIIMS & NOTTO Guidelines',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  },
  {
    id: 'heart',
    name: 'Heart',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 38C24 38 10 28 10 18C10 13.5 13.5 10 18 10C21 10 23 12 24 14C25 12 27 10 30 10C34.5 10 38 13.5 38 18C38 28 24 38 24 38Z" fill="#A83232" fillOpacity="0.85"/>
      </svg>
    ),
    summary: 'The muscular central pump circulating oxygen-rich blood throughout the entire body.',
    context: 'Deceased Only',
    functionDetail: 'Beats around 100,000 times each day, delivering oxygen and nutrients to tissues while carrying away carbon dioxide and metabolic waste.',
    donationDetails: 'Possible exclusively following confirmed, irreversible brain-stem death in a hospital intensive care setting. Retains viability outside the body for a strictly limited cold ischemic window of 4 to 6 hours.',
    medicalLimitations: 'Echocardiogram evaluation, absence of severe coronary artery disease, age-appropriate cardiac angiography, and hemodynamic stability.',
    officialSource: 'NOTTO & Indian Association of Cardiovascular-Thoracic Surgeons',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  },
  {
    id: 'lungs',
    name: 'Lungs',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 16C12 12 18 14 22 18V34C22 36 18 38 14 36C10 34 10 26 12 16Z" fill="#4A6B5B" fillOpacity="0.85"/>
        <path d="M36 16C36 12 30 14 26 18V34C26 36 30 38 34 36C38 34 38 26 36 16Z" fill="#4A6B5B" fillOpacity="0.85"/>
      </svg>
    ),
    summary: 'Extracts oxygen from air into the bloodstream and removes metabolic carbon dioxide.',
    context: 'Deceased Only',
    functionDetail: 'Facilitates gas exchange through hundreds of millions of microscopic alveoli, supplying vital oxygen to cells and maintaining arterial pH balance.',
    donationDetails: 'Deceased donors can donate a single lung or both lungs to save patients suffering from terminal conditions like idiopathic pulmonary fibrosis, COPD, or cystic fibrosis.',
    medicalLimitations: 'Evaluated by chest radiographs, arterial blood gas ratios (PaO2/FiO2), bronchoscopy, and microbiological culture screening.',
    officialSource: 'NOTTO Pulmonary Advisory',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  },
  {
    id: 'pancreas',
    name: 'Pancreas',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 24C10 20 18 16 34 18C40 19 42 24 38 28C32 32 18 30 12 28C10 27 10 25 10 24Z" fill="#C89D3B" fillOpacity="0.85"/>
      </svg>
    ),
    summary: 'Secretes insulin to regulate blood sugar and digestive enzymes for nutrient absorption.',
    context: 'Deceased Only',
    functionDetail: 'Endocrine islet cells produce insulin and glucagon, while exocrine cells produce pancreatic juice to break down carbohydrates, fats, and proteins in the duodenum.',
    donationDetails: 'Donated from deceased donors, frequently transplanted simultaneously with a kidney (simultaneous pancreas-kidney, SPK) to cure severe type 1 diabetes and reverse insulin dependency.',
    medicalLimitations: 'Requires absence of insulin-dependent diabetes in the donor, normal serum amylase/lipase, and healthy vascular anatomy.',
    officialSource: 'NOTTO & Indian Society of Organ Transplantation',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  },
  {
    id: 'intestines',
    name: 'Intestines',
    iconSvg: (
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 18C14 15 20 15 20 18C20 21 28 21 28 18C28 15 34 15 34 18C34 22 28 22 28 25C28 28 34 28 34 31C34 35 28 35 28 32C28 29 20 29 20 32C20 35 14 35 14 31C14 27 20 27 20 24C20 21 14 21 14 18Z" stroke="#8FA89B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    summary: 'Absorbs essential dietary fluids, nutrients, and vitamins required to sustain human life.',
    context: 'Deceased Only',
    functionDetail: 'The small bowel processes digested food, transporting vital amino acids, sugars, fats, water, and minerals directly into the mesenteric bloodstream.',
    donationDetails: 'Offered from deceased donors to patients with irreversible intestinal failure who face life-threatening complications from long-term total parenteral nutrition (TPN).',
    medicalLimitations: 'Strict donor-to-recipient weight/size compatibility, absence of intra-abdominal sepsis, and minimal cold preservation time.',
    officialSource: 'AIIMS & Indian Journal of Transplantation',
    sourceUrl: 'https://notto.mohfw.gov.in/'
  }
];

const MYTHS_AND_FACTS = [
  {
    myth: "If doctors know I have pledged organ donation, they won't try as hard to save my life in an emergency.",
    fact: "False. Doctors have a strict legal and ethical duty to save your life. Trauma and emergency medical teams are completely separate from transplant teams. Organ donation is only ever evaluated after brain-stem death has been independently certified."
  },
  {
    myth: "Organ donation disfigures the body and delays the funeral.",
    fact: "False. Organ retrieval is performed in an operating room by expert surgeons with utmost respect. Surgical incisions are cleanly closed and dressed, allowing families to proceed with traditional funeral rites without visible changes."
  },
  {
    myth: "My religion does not allow organ donation.",
    fact: "False. All major faiths in India (Hinduism, Islam, Christianity, Sikhism, Jainism, Buddhism) regard organ donation as an act of noble charity, duty, and saving human life."
  },
  {
    myth: "I'm too old or have had minor health conditions, so my organs are not useful.",
    fact: "False. Biological health matters far more than chronological age. People in their 70s and 80s have successfully donated kidneys, liver, and corneas. Doctors assess each organ individually."
  }
];

const LEGAL_FAQS = [
  {
    q: "What is the legal framework governing organ donation in India?",
    a: "Organ and tissue donation in India is strictly governed by the Transplantation of Human Organs and Tissues Act (THOA) 1994 and its amendments. The law strictly bans all commercial dealing, mandates written family consent for deceased retrieval, and regulates living donor authorizations."
  },
  {
    q: "Why is family discussion necessary if I have already taken an online pledge?",
    a: "Under Indian law (THOA Form 8), written consent from legal next-of-kin or the person in lawful custody of the body is mandatory before organ retrieval can take place. Discussing your intention with your family ensures they understand and will honor your wish."
  },
  {
    q: "Can human organs be bought or sold in India?",
    a: "No. Section 19 of THOA strictly prohibits any commercial dealing in organs. Buying, selling, or brokering human organs carries severe criminal penalties of up to 10 years imprisonment and heavy fines."
  },
  {
    q: "Does taking an online pledge guarantee that donation will happen?",
    a: "No. A website pledge is an awareness commitment. Actual organ donation depends entirely on the clinical circumstances of death (typically certified brain-stem death in an ICU), medical suitability screening, and final written family consent."
  }
];

interface OrgansPageProps {
  openPledgeModal: () => void;
}

export const OrgansPage: React.FC<OrgansPageProps> = ({ openPledgeModal }) => {
  const [expandedOrganId, setExpandedOrganId] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<'myths' | 'legal' | null>('myths');

  const toggleOrgan = (id: string) => {
    setExpandedOrganId(expandedOrganId === id ? null : id);
  };

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3rem' }}>
        <div className="container">
          <div className="section-header" style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Clinical & Awareness Guide</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)', marginTop: '0.5rem', marginBottom: '1rem' }}>
              Organs We Can Donate
            </h1>
            <p className="subheading" style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
              Organ and tissue donation can help save or improve lives. The types of donation possible depend on medical circumstances, donor eligibility, consent, and applicable laws. Below are the six primary solid organs that can be donated.
            </p>
          </div>
        </div>
      </section>

      {/* Six Main Organs Grid */}
      <section className="section" style={{ paddingTop: '2.5rem' }}>
        <div className="container">
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.75rem'
            }}
          >
            {ORGANS.map((organ) => {
              const isExpanded = expandedOrganId === organ.id;

              return (
                <div 
                  key={organ.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '1.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-beige-border)',
                    backgroundColor: '#FFFFFF',
                    transition: 'box-shadow 0.2s ease'
                  }}
                >
                  <div>
                    {/* Top Row: Icon & Context Badge */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                      <div 
                        style={{
                          width: '4rem',
                          height: '4rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--color-ivory-warm)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {organ.iconSvg}
                      </div>
                      <span 
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.35rem 0.75rem',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: organ.context === 'Living & Deceased' ? 'var(--color-sage-soft)' : 'var(--color-ivory-warm)',
                          color: organ.context === 'Living & Deceased' ? 'var(--color-forest)' : 'var(--color-text-secondary)',
                          border: '1px solid var(--color-beige-border)'
                        }}
                      >
                        {organ.context}
                      </span>
                    </div>

                    {/* Title & Summary */}
                    <h2 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                      {organ.name}
                    </h2>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                      {organ.summary}
                    </p>

                    {/* Expandable Learn More Content */}
                    {isExpanded && (
                      <div 
                        style={{
                          marginTop: '1rem',
                          paddingTop: '1rem',
                          borderTop: '1px dashed var(--color-beige-border)',
                          fontSize: '0.88rem',
                          color: 'var(--color-text-primary)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.85rem'
                        }}
                      >
                        <div>
                          <strong style={{ color: 'var(--color-forest)' }}>Function: </strong>
                          <span style={{ color: 'var(--color-text-secondary)' }}>{organ.functionDetail}</span>
                        </div>

                        <div>
                          <strong style={{ color: 'var(--color-forest)' }}>Donation Context: </strong>
                          <span style={{ color: 'var(--color-text-secondary)' }}>{organ.donationDetails}</span>
                        </div>

                        <div>
                          <strong style={{ color: 'var(--color-forest)' }}>Medical Eligibility: </strong>
                          <span style={{ color: 'var(--color-text-secondary)' }}>{organ.medicalLimitations}</span>
                        </div>

                        <div style={{ marginTop: '0.25rem' }}>
                          <a
                            href={organ.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: '0.82rem',
                              color: 'var(--color-teal)',
                              fontWeight: 600,
                              textDecoration: 'none'
                            }}
                          >
                            <span>Source: {organ.officialSource}</span>
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Toggle Button */}
                  <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-ivory-warm)' }}>
                    <button
                      type="button"
                      onClick={() => toggleOrgan(organ.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.4rem 0',
                        color: 'var(--color-forest)',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      <span>{isExpanded ? 'Show less' : 'Learn more'}</span>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clinical Disclaimer */}
          <div 
            style={{
              marginTop: '2.5rem',
              backgroundColor: 'var(--color-ivory-warm)',
              border: '1px solid var(--color-beige-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.25rem 1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.85rem',
              color: 'var(--color-text-secondary)',
              fontSize: '0.88rem',
              lineHeight: 1.6
            }}
          >
            <ShieldCheck size={20} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
            <div>
              <strong style={{ color: 'var(--color-forest)' }}>Medical & Legal Note: </strong>
              Not every individual is medically suitable to donate every organ, nor does every pledge result in transplantation. Suitability is evaluated by certified transplant physicians at the time of donation in accordance with Indian statutory requirements under THOA 1994.
            </div>
          </div>
        </div>
      </section>

      {/* Combined Expandable Sections: Myths & Facts + Legal Framework */}
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => setExpandedSection(expandedSection === 'myths' ? null : 'myths')}
              className={`btn btn-sm ${expandedSection === 'myths' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <HelpCircle size={15} />
              <span>Common Myths & Facts</span>
            </button>
            <button
              type="button"
              onClick={() => setExpandedSection(expandedSection === 'legal' ? null : 'legal')}
              className={`btn btn-sm ${expandedSection === 'legal' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Scale size={15} />
              <span>Legal Framework & FAQs</span>
            </button>
          </div>

          {/* Myths Accordion */}
          {expandedSection === 'myths' && (
            <div className="card" style={{ padding: '2rem', backgroundColor: '#FFFFFF' }}>
              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={20} color="var(--color-teal)" />
                Common Myths & Medically Verified Facts
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {MYTHS_AND_FACTS.map((item, idx) => (
                  <div 
                    key={idx}
                    style={{
                      padding: '1.15rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-ivory-warm)',
                      border: '1px solid var(--color-beige-border)'
                    }}
                  >
                    <div style={{ color: 'var(--color-status-danger)', fontWeight: 700, fontSize: '0.92rem', marginBottom: '0.35rem' }}>
                      Myth: "{item.myth}"
                    </div>
                    <div style={{ color: 'var(--color-forest)', fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.6 }}>
                      Fact: {item.fact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legal Framework Accordion */}
          {expandedSection === 'legal' && (
            <div className="card" style={{ padding: '2rem', backgroundColor: '#FFFFFF' }}>
              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Scale size={20} color="var(--color-teal)" />
                Legal Framework & Transparency Under Indian Law
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {LEGAL_FAQS.map((item, idx) => (
                  <div 
                    key={idx}
                    style={{
                      padding: '1.15rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--color-ivory-warm)',
                      border: '1px solid var(--color-beige-border)'
                    }}
                  >
                    <div style={{ color: 'var(--color-forest)', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}>
                      {item.q}
                    </div>
                    <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                      {item.a}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Pledge Callout */}
          <div 
            className="card card-forest" 
            style={{ 
              marginTop: '3rem', 
              padding: '2.5rem', 
              textAlign: 'center',
              borderRadius: 'var(--radius-lg)'
            }}
          >
            <h2 className="heading-2" style={{ color: '#FFFFFF', marginBottom: '0.75rem' }}>
              Support Awareness in Your Community
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.88)', maxWidth: '560px', margin: '0 auto 1.5rem auto', lineHeight: 1.6, fontSize: '0.95rem' }}>
              Taking an awareness pledge is an important first step to inspire dialogue and learn the facts. Discuss your decision with your family today.
            </p>
            <button
              type="button"
              onClick={openPledgeModal}
              className="btn"
              style={{
                backgroundColor: 'var(--color-ivory)',
                color: 'var(--color-forest)',
                fontWeight: 700,
                fontSize: '1rem',
                padding: '0.75rem 1.75rem',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              Take the Donation Awareness Pledge
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
