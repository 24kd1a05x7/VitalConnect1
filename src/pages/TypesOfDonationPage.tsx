import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Heart, 
  Eye, 
  Activity, 
  Clock, 
  ShieldCheck, 
  Search, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle,
  ArrowRight,
  Info,
  Sparkles,
  Layers,
  FileText
} from 'lucide-react';

interface DonationItem {
  id: string;
  name: string;
  category: 'organ' | 'tissue';
  donationType: 'Living or Deceased' | 'Deceased Only' | 'Circulatory & Deceased';
  functionDesc: string;
  donationContext: string;
  limitations: string;
  sourceName: string;
  sourceUrl: string;
  svgHotspot: { x: number; y: number; label: string };
}

export const TypesOfDonationPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'organ' | 'tissue'>('all');
  const [contextFilter, setContextFilter] = useState<'all' | 'living' | 'deceased'>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>('kidney');
  const [activeProcessStep, setActiveProcessStep] = useState<number>(0);

  const donationItems: DonationItem[] = [
    {
      id: 'kidney',
      name: 'Kidneys',
      category: 'organ',
      donationType: 'Living or Deceased',
      functionDesc: 'The kidneys filter waste products, excess water, and toxins from the bloodstream to form urine, balance crucial electrolytes (potassium, sodium), and regulate blood pressure.',
      donationContext: 'Kidneys are the most frequently transplanted solid organs. A healthy living near-relative can donate one kidney, or both kidneys can be donated following certified brain-stem death to benefit two separate individuals on dialysis.',
      limitations: 'Contraindicated in active systemic infections, advanced chronic kidney disease, uncontrolled diabetes with nephropathy, or active malignancies.',
      sourceName: 'NOTTO National Renal Allocation Guidelines',
      sourceUrl: 'https://notto.mohfw.gov.in/',
      svgHotspot: { x: 195, y: 280, label: 'Kidneys' }
    },
    {
      id: 'liver',
      name: 'Liver',
      category: 'organ',
      donationType: 'Living or Deceased',
      functionDesc: 'The body’s chief chemical laboratory, executing over 500 vital metabolic processes including bile secretion, cholesterol synthesis, glucose storage, and toxin clearance.',
      donationContext: 'Can be donated by a living near-relative (a partial lobe) or a deceased brain-stem dead donor. Because the liver regenerates, a deceased donor liver can sometimes be split into two grafts to save both a pediatric and an adult recipient.',
      limitations: 'Living donors undergo comprehensive volumetric CT scans and psychological evaluation. Unsuitable in severe hepatic steatosis (severe fatty liver) or active hepatitis B/C viral loads.',
      sourceName: 'AIIMS Department of Surgical Gastroenterology & Liver Transplantation',
      sourceUrl: 'https://www.aiims.edu/',
      svgHotspot: { x: 175, y: 245, label: 'Liver' }
    },
    {
      id: 'heart',
      name: 'Heart',
      category: 'organ',
      donationType: 'Deceased Only',
      functionDesc: 'The muscular cardiovascular pump that continuously circulates oxygen-rich blood throughout the arterial and venous vascular network.',
      donationContext: 'Deceased donation only, strictly following brain-stem death certification while cardiac circulation is mechanically maintained. Allocated to patients with end-stage heart failure or dilated cardiomyopathy.',
      limitations: 'Extremely critical cold ischemia preservation time (under 4–6 hours). Demands rapid interstate green corridor transport and extensive echocardiography matching.',
      sourceName: 'National Heart Transplant Registry & ISOT Standards',
      sourceUrl: 'https://isot.co.in/',
      svgHotspot: { x: 205, y: 195, label: 'Heart' }
    },
    {
      id: 'lungs',
      name: 'Lungs',
      category: 'organ',
      donationType: 'Deceased Only',
      functionDesc: 'Extracts oxygen from inhaled air into the pulmonary capillaries while removing carbon dioxide through alveolar gas exchange.',
      donationContext: 'Deceased donation only. A single donor can provide two single-lung transplants or a bilateral double-lung block for terminal COPD, severe pulmonary fibrosis, or post-ARDS patients.',
      limitations: 'Highly vulnerable to aspiration, pneumonia, or chest trauma prior to retrieval. Evaluated via arterial blood gas testing and bronchoscopy.',
      sourceName: 'NOTTO Apex Thoracic Allocation Policy',
      sourceUrl: 'https://notto.mohfw.gov.in/',
      svgHotspot: { x: 230, y: 190, label: 'Lungs' }
    },
    {
      id: 'pancreas',
      name: 'Pancreas',
      category: 'organ',
      donationType: 'Deceased Only',
      functionDesc: 'Dual endocrine and exocrine organ producing insulin and glucagon for blood sugar homeostasis, alongside digestive enzymes.',
      donationContext: 'Deceased donation. Primarily transplanted in severe Type 1 diabetes, frequently alongside a kidney (Simultaneous Pancreas-Kidney - SPK) to arrest diabetic retinopathy and nephropathy.',
      limitations: 'Preservation window of 10–12 hours. Donors with history of chronic pancreatitis or extreme obesity are evaluated cautiously.',
      sourceName: 'Indian Journal of Transplantation & NOTTO SPK Directives',
      sourceUrl: 'https://dghs.gov.in/',
      svgHotspot: { x: 200, y: 255, label: 'Pancreas' }
    },
    {
      id: 'intestines',
      name: 'Intestines',
      category: 'organ',
      donationType: 'Deceased Only',
      functionDesc: 'The small bowel absorbs water, amino acids, fats, carbohydrates, and micronutrients essential for cellular sustenance.',
      donationContext: 'Deceased donation only. Indicated for short bowel syndrome, mesenteric vascular thrombosis, or extensive trauma causing irreversible total intestinal failure.',
      limitations: 'High immunogenic challenge requiring specialized retrieval protocols and close post-operative endoscopic monitoring.',
      sourceName: 'Directorate General of Health Services (DGHS) Guidelines',
      sourceUrl: 'https://dghs.gov.in/',
      svgHotspot: { x: 200, y: 310, label: 'Intestines' }
    },
    {
      id: 'corneas',
      name: 'Corneas',
      category: 'tissue',
      donationType: 'Circulatory & Deceased',
      functionDesc: 'The clear, curved front transparent dome of the eye focusing light through the pupil onto the retina.',
      donationContext: 'Can be retrieved after natural cardiac/circulatory death within 6 hours. One donor gives sight to two corneal blind persons. Facial appearance remains completely unchanged.',
      limitations: 'Stored in certified eye bank preservation media for up to 14 days. Persons of any age, even with corrective spectacles or previous cataract surgeries, can donate.',
      sourceName: 'Eye Bank Association of India (EBAI) & National Eye Care Program',
      sourceUrl: 'https://notto.mohfw.gov.in/',
      svgHotspot: { x: 200, y: 75, label: 'Corneas' }
    },
    {
      id: 'skin',
      name: 'Skin',
      category: 'tissue',
      donationType: 'Circulatory & Deceased',
      functionDesc: 'The body’s primary immunological shield preventing lethal fluid evaporation, thermoregulatory loss, and bacterial sepsis.',
      donationContext: 'Retrieved within 6 hours of death. A thin epidermal-dermal layer is gently taken from the thighs and back. Acts as a vital temporary biological dressing for patients with 50%+ third-degree burns.',
      limitations: 'Skin allografts are stored in certified regional skin banks for up to 5 years. Does not alter visible facial appearance.',
      sourceName: 'National Burns Center & Skin Banking Standards',
      sourceUrl: 'https://notto.mohfw.gov.in/',
      svgHotspot: { x: 130, y: 350, label: 'Skin Allografts' }
    },
    {
      id: 'bone',
      name: 'Bone & Structural Tissues',
      category: 'tissue',
      donationType: 'Circulatory & Deceased',
      functionDesc: 'Structural skeletal support, weight-bearing locomotion, and ligamentous joint articulation.',
      donationContext: 'Retrieved after death in surgical operating theaters. Used in limb-salvage surgeries for bone cancer (osteosarcoma), complex spinal fusions, and severe reconstructive joint trauma.',
      limitations: 'Rigidly processed, sterilized, and freeze-dried to eliminate cellular antigens, preventing immunologic graft rejection.',
      sourceName: 'Indian Association of Tissue Banking & Orthopedic Allografts',
      sourceUrl: 'https://dghs.gov.in/',
      svgHotspot: { x: 220, y: 440, label: 'Bone Allografts' }
    },
    {
      id: 'valves',
      name: 'Heart Valves',
      category: 'tissue',
      donationType: 'Circulatory & Deceased',
      functionDesc: 'Delicate, durable unidirectional fibrous flaps (aortic and pulmonary valves) maintaining forward cardiac blood flow.',
      donationContext: 'Can be retrieved from hearts that are otherwise unsuitable for muscular whole-heart transplant. Used in pediatric cardiac reconstruction for congenital defects.',
      limitations: 'Cryopreserved in liquid nitrogen vapor for up to 10 years. Unlike mechanical valves, patients do not require lifetime blood-thinning anticoagulants.',
      sourceName: 'NOTTO Tissue Banking Standards & ISOT Guidelines',
      sourceUrl: 'https://notto.mohfw.gov.in/',
      svgHotspot: { x: 215, y: 175, label: 'Heart Valves' }
    }
  ];

  const processSteps = [
    {
      step: 1,
      title: "1. Awareness & Discussion",
      short: "Informed family understanding",
      desc: "An individual learns accurate medical facts, registers an educational pledge, and crucially discusses their humanitarian intention with family members."
    },
    {
      step: 2,
      title: "2. Understanding Legal Consent",
      short: "Section 9 statutory consent",
      desc: "Under Indian law (THOTA 1994), legal next-of-kin must provide active written consent at the hospital before any organ retrieval can commence."
    },
    {
      step: 3,
      title: "3. Evaluation & Certification",
      short: "Strict clinical confirmation",
      desc: "For deceased donation, a mandatory panel of 4 independent medical specialists certifies Brain-Stem Death (BSD) twice, 6 hours apart, under statutory Form 10."
    },
    {
      step: 4,
      title: "4. Allocation & Retrieval",
      short: "NOTTO computerized allocation",
      desc: "NOTTO and SOTTO allocate organs transparently based on clinical urgency, blood compatibility, and waiting time. Board-certified surgical retrieval is conducted with reverent dignity."
    },
    {
      step: 5,
      title: "5. Transplantation & Care",
      short: "Restoration of life",
      desc: "Recipient transplant surgery proceeds immediately in licensed centers. The donor's body is respectfully closed and handed back to the family for customary last rites."
    }
  ];

  const filteredItems = donationItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.functionDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.donationContext.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    
    const matchesContext = contextFilter === 'all' || 
      (contextFilter === 'living' && item.donationType.includes('Living')) ||
      (contextFilter === 'deceased' && (item.donationType.includes('Deceased Only') || item.donationType.includes('Circulatory')));

    return matchesSearch && matchesCategory && matchesContext;
  });

  const selectedItem = donationItems.find(i => i.id === selectedItemId) || donationItems[0];

  return (
    <div style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <section className="section section-alt" style={{ paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <span className="badge badge-forest">{t.typesOfDonation.badge}</span>
            <h1 className="heading-1" style={{ color: 'var(--color-forest)' }}>
              {t.typesOfDonation.title}
            </h1>
            <p className="subheading" style={{ maxWidth: '780px', margin: '0 auto' }}>
              {t.typesOfDonation.intro}
            </p>
          </div>

          {/* Search & Multi-Filter Bar */}
          <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '1.1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '3rem', height: '3.2rem', fontSize: '1rem' }}
                placeholder={t.typesOfDonation.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.4rem', backgroundColor: 'var(--color-ivory-warm)', padding: '0.3rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`btn btn-sm ${categoryFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  All Types
                </button>
                <button
                  onClick={() => setCategoryFilter('organ')}
                  className={`btn btn-sm ${categoryFilter === 'organ' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  Solid Organs (6)
                </button>
                <button
                  onClick={() => setCategoryFilter('tissue')}
                  className={`btn btn-sm ${categoryFilter === 'tissue' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  Tissues (4)
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', backgroundColor: 'var(--color-ivory-warm)', padding: '0.3rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)' }}>
                <button
                  onClick={() => setContextFilter('all')}
                  className={`btn btn-sm ${contextFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  All Contexts
                </button>
                <button
                  onClick={() => setContextFilter('living')}
                  className={`btn btn-sm ${contextFilter === 'living' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  Living Donation
                </button>
                <button
                  onClick={() => setContextFilter('deceased')}
                  className={`btn btn-sm ${contextFilter === 'deceased' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ border: 'none' }}
                >
                  Deceased Donation
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          INTERACTIVE ANATOMICAL BODY EXPLORER
          ========================================================================= */}
      <section className="container" style={{ marginTop: '3.5rem', marginBottom: '4.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="badge badge-teal">Interactive Anatomy Visualization</span>
          <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.4rem' }}>
            {t.typesOfDonation.interactiveHeader}
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', maxWidth: '640px', margin: '0 auto' }}>
            {t.typesOfDonation.interactiveSub}
          </p>
        </div>

        <div className="anatomy-wrapper">
          {/* Left: Clean Medically Proportioned SVG Body Diagram with Clickable Organ Hotspots */}
          <div className="anatomy-svg-box">
            <svg
              viewBox="0 0 400 560"
              style={{ width: '100%', height: 'auto', display: 'block' }}
              aria-label="Interactive anatomical illustration of human organ donation locations"
            >
              {/* Human Silhouette Outline */}
              <defs>
                <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#EAE5D9" />
                  <stop offset="100%" stopColor="#D8D2C2" />
                </linearGradient>
              </defs>

              {/* Head & Neck */}
              <circle cx="200" cy="70" r="38" fill="url(#bodyGrad)" stroke="#C6BFA9" strokeWidth="2" />
              <path d="M188 106 L188 135 L212 135 L212 106 Z" fill="url(#bodyGrad)" />

              {/* Torso & Shoulders */}
              <path
                d="M130 145 C150 135, 250 135, 270 145 C285 160, 275 240, 260 360 C240 375, 160 375, 140 360 C125 240, 115 160, 130 145 Z"
                fill="url(#bodyGrad)"
                stroke="#C6BFA9"
                strokeWidth="2"
              />

              {/* Arms */}
              <path d="M125 150 L85 280 L105 285 L135 180 Z" fill="url(#bodyGrad)" stroke="#C6BFA9" strokeWidth="1.5" />
              <path d="M275 150 L315 280 L295 285 L265 180 Z" fill="url(#bodyGrad)" stroke="#C6BFA9" strokeWidth="1.5" />

              {/* Legs */}
              <path d="M150 365 L140 520 L175 520 L190 370 Z" fill="url(#bodyGrad)" stroke="#C6BFA9" strokeWidth="2" />
              <path d="M250 365 L260 520 L225 520 L210 370 Z" fill="url(#bodyGrad)" stroke="#C6BFA9" strokeWidth="2" />

              {/* Interactive Organ Hotspots */}
              {donationItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                const isOrgan = item.category === 'organ';
                const fillColor = isSelected ? '#1E382B' : isOrgan ? '#4A6B5B' : '#3A6D74';

                return (
                  <g
                    key={item.id}
                    className="organ-pin"
                    onClick={() => setSelectedItemId(item.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${item.name}`}
                    onKeyDown={(e) => { if (e.key === 'Enter') setSelectedItemId(item.id); }}
                  >
                    {/* Pulsing ring when selected */}
                    {isSelected && (
                      <circle
                        cx={item.svgHotspot.x}
                        cy={item.svgHotspot.y}
                        r="18"
                        fill="none"
                        stroke="#1E382B"
                        strokeWidth="2.5"
                        strokeDasharray="4 2"
                        opacity="0.8"
                      />
                    )}

                    {/* Main Node Target */}
                    <circle
                      cx={item.svgHotspot.x}
                      cy={item.svgHotspot.y}
                      r={isSelected ? 11 : 9}
                      fill={fillColor}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />

                    {/* Organ Tag Indicator */}
                    <rect
                      x={item.svgHotspot.x + 14}
                      y={item.svgHotspot.y - 10}
                      width={item.name.length * 7.5 + 14}
                      height="20"
                      rx="4"
                      fill={isSelected ? '#1E382B' : '#FFFFFF'}
                      stroke={isSelected ? '#1E382B' : '#D0C9BA'}
                      strokeWidth="1"
                    />
                    <text
                      x={item.svgHotspot.x + 21}
                      y={item.svgHotspot.y + 4}
                      fontSize="10"
                      fontWeight={isSelected ? 'bold' : '600'}
                      fill={isSelected ? '#FFFFFF' : '#2D3832'}
                      fontFamily="sans-serif"
                    >
                      {item.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right: Focused Organ / Tissue Detail Panel */}
          <div style={{ backgroundColor: 'var(--color-ivory)', border: '1px solid var(--color-sage-border)', borderRadius: 'var(--radius-sm)', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className={`badge ${selectedItem.category === 'organ' ? 'badge-forest' : 'badge-teal'}`}>
                {selectedItem.category === 'organ' ? 'Solid Organ' : 'Transplantable Tissue'}
              </span>
              <span className="badge badge-sage">
                {selectedItem.donationType}
              </span>
            </div>

            <h3 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
              {selectedItem.name}
            </h3>

            <div style={{ marginBottom: '1.25rem' }}>
              <strong style={{ fontSize: '0.85rem', color: 'var(--color-forest)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                Physiological Function
              </strong>
              <p style={{ color: 'var(--color-text-primary)', fontSize: '0.95rem', lineHeight: 1.6, marginTop: '0.25rem' }}>
                {selectedItem.functionDesc}
              </p>
            </div>

            <div style={{ backgroundColor: 'var(--color-sage-soft)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', borderLeft: '3px solid var(--color-forest)' }}>
              <strong style={{ fontSize: '0.85rem', color: 'var(--color-forest)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                General Donation Context
              </strong>
              <p style={{ color: 'var(--color-text-primary)', fontSize: '0.9rem', lineHeight: 1.6, marginTop: '0.25rem' }}>
                {selectedItem.donationContext}
              </p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <strong style={{ fontSize: '0.85rem', color: 'var(--color-status-warning)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                Important Eligibility & Limitations
              </strong>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginTop: '0.25rem' }}>
                {selectedItem.limitations}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)' }}>
                Source: <strong>{selectedItem.sourceName}</strong>
              </span>
              <a
                href={selectedItem.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <span>Read Official Protocol</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          DONATION PROCESS VISUAL JOURNEY
          ========================================================================= */}
      <section className="section section-alt" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <span className="badge badge-forest">Visual Pathway</span>
            <h2 className="heading-1" style={{ color: 'var(--color-forest)' }}>
              The Organ Donation Process Explained
            </h2>
            <p className="subheading">
              A transparent, step-by-step visual overview of how awareness transforms into ethically verified, life-restoring transplants.
            </p>
          </div>

          <div className="grid-3" style={{ gap: '1.5rem', marginBottom: '2rem' }}>
            {processSteps.slice(0, 3).map((st) => (
              <div 
                key={st.step} 
                className="process-step-card"
                style={{
                  borderTop: '4px solid var(--color-forest)',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="badge badge-sage">Step {st.step}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>{st.short}</span>
                </div>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                  {st.title}
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {st.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
            {processSteps.slice(3, 5).map((st) => (
              <div 
                key={st.step} 
                className="process-step-card"
                style={{
                  borderTop: '4px solid var(--color-teal)',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="badge badge-teal">Step {st.step}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>{st.short}</span>
                </div>
                <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                  {st.title}
                </h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          DETAILED SEARCHABLE CARDS LIST
          ========================================================================= */}
      <section className="container" style={{ marginTop: '4.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)' }}>
              Comprehensive Directory of Transplantable Organs & Tissues
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
              Showing {filteredItems.length} verified categories matching your filters.
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ gap: '2rem', marginBottom: '4rem' }}>
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderTop: item.category === 'organ' ? '4px solid var(--color-forest)' : '4px solid var(--color-teal)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <span className={`badge ${item.category === 'organ' ? 'badge-forest' : 'badge-teal'}`} style={{ marginBottom: '0.35rem' }}>
                      {item.category === 'organ' ? 'Solid Organ' : 'Tissue'}
                    </span>
                    <h3 className="heading-3" style={{ color: 'var(--color-forest)' }}>
                      {item.name}
                    </h3>
                  </div>
                  <span className="badge badge-sage" style={{ fontSize: '0.75rem' }}>
                    {item.donationType}
                  </span>
                </div>

                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1rem' }}>
                  {item.functionDesc}
                </p>

                <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-forest)', fontWeight: 700, textTransform: 'uppercase' }}>
                    Donation Parameters & Suitability
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    {item.donationContext}
                  </p>
                </div>

                <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                  <strong>Important Limitations:</strong> {item.limitations}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-beige-border)', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--color-text-tertiary)' }}>{item.sourceName}</span>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.6rem' }}
                >
                  <span>Protocol</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Medical Disclaimer Banner */}
        <div className="container-narrow">
          <div className="disclaimer-banner">
            <Info size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Medical Disclaimer:</strong> {t.typesOfDonation.disclaimer}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
