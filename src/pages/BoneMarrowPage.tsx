import React, { useState } from 'react';
import { 
  Dna, 
  Activity, 
  ShieldCheck, 
  CheckCircle2, 
  ExternalLink, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle, 
  ArrowRight,
  Layers,
  Sparkles,
  AlertCircle,
  Clock,
  HeartHandshake,
  Check,
  Search,
  BookOpen,
  UserCheck,
  Stethoscope
} from 'lucide-react';

interface BoneMarrowPageProps {
  openPledgeModal?: () => void;
  setActiveTab?: (tab: string) => void;
}

export const BoneMarrowPage: React.FC<BoneMarrowPageProps> = ({ openPledgeModal, setActiveTab }) => {
  // 1. Anatomy interaction state
  const [selectedBone, setSelectedBone] = useState<'pelvis' | 'sternum' | 'ribs' | 'vertebrae' | 'femur'>('pelvis');

  // 2. Donation method comparison tab state
  const [activeMethodTab, setActiveMethodTab] = useState<'pbsc' | 'marrow'>('pbsc');

  // 3. Donation Journey timeline step state
  const [activeJourneyStep, setActiveJourneyStep] = useState<number>(1);

  // 4. Myths vs Facts accordion state
  const [expandedMyth, setExpandedMyth] = useState<number | null>(0);

  // Smooth scroll helper
  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Anatomy Bone data
  const boneDetails = {
    pelvis: {
      name: 'Pelvis (Iliac Crest)',
      subtitle: 'Primary Clinical Harvesting Site in Adults',
      marrowType: 'Rich in Red Hematopoietic Marrow',
      description: 'The posterior iliac crest (back of the pelvic hip bone) contains the largest and most accessible reservoir of active, blood-forming marrow in adults.',
      clinicalRelevance: 'Why it matters in medical procedures: Because the pelvic bone has a thick, spongy cancellous layer with no major organs or nerves behind it, marrow collection can be performed safely under anesthesia without entering any vital cavity or risking the spinal cord.'
    },
    sternum: {
      name: 'Breastbone (Sternum)',
      subtitle: 'Active Flat Bone Marrow Site',
      marrowType: 'Red Bone Marrow (High Cellularity)',
      description: 'The sternum is a flat bone situated in the anterior chest. Throughout human life, it maintains active blood cell production alongside the ribs.',
      clinicalRelevance: 'Why it matters in medical procedures: Historically used for small diagnostic bone marrow aspirations in adult hematology clinics to evaluate blood counts, though the pelvic bone is preferred for donor harvests.'
    },
    ribs: {
      name: 'Ribs (Thoracic Cage)',
      subtitle: 'Continuous Blood-Forming Support',
      marrowType: 'Active Red Bone Marrow',
      description: 'The 12 pairs of ribs protect thoracic organs while their inner spongy bone continuously generates circulating erythrocytes, leukocytes, and platelets.',
      clinicalRelevance: 'Why it matters in medical procedures: While rib marrow actively generates blood, its narrow structure makes it unsuitable for donor aspiration. It serves as an essential internal blood factory.'
    },
    vertebrae: {
      name: 'Vertebrae (Spinal Column Bones)',
      subtitle: 'Spongy Bone Bodies (Distinct from Spinal Cord)',
      marrowType: 'Spongy Trabecular Red Marrow',
      description: 'The cylindrical bony bodies of the vertebrae contain significant red marrow. Importantly, bone marrow resides within the bone itself—completely separate from the spinal cord nerve tissue that passes through the vertebral canal.',
      clinicalRelevance: 'Why it matters in medical procedures: Physicians never harvest donor bone marrow from vertebrae. Clarifying this anatomical difference dispels the common myth that bone marrow donation involves touching spinal nerves.'
    },
    femur: {
      name: 'Proximal Long Bones (Femur & Humerus)',
      subtitle: 'Upper Epiphyses of Limbs',
      marrowType: 'Transition from Red to Yellow (Adipose) Marrow',
      description: 'In infants and growing children, nearly all bones contain red marrow. By adulthood, the shafts of long bones convert primarily to yellow (fatty) marrow, while upper rounded ends retain red marrow.',
      clinicalRelevance: 'Why it matters in medical procedures: Illustrates the natural life-cycle transition of marrow from childhood to adulthood and why adult stem cell collection focuses on the pelvis or peripheral bloodstream.'
    }
  };

  // 7-Step Journey Data
  const journeySteps = [
    {
      step: 1,
      title: 'Learn',
      short: 'Understand Purpose',
      summary: 'Understand stem cell donation, how blood-forming cells work, and why genetic matching is essential.',
      details: 'Donation begins with clear, factual education. Learn that blood-forming stem cells can be donated via peripheral blood apheresis (90%) or bone marrow collection (10%). Understanding that stem cells regenerate completely in your body helps you make an informed decision.'
    },
    {
      step: 2,
      title: 'Explore a Registry',
      short: 'Join as Potential Donor',
      summary: 'Learn how an established donor registry enrols potential volunteers aged 18–50 through a simple cheek swab.',
      details: 'Potential donors register with accredited registries (e.g. DATRI or DKMS-BMST in India) by completing a confidential health questionnaire and a painless cheek swab. Your HLA tissue type is securely cataloged in a search database. Joining does not guarantee you will match or donate immediately.'
    },
    {
      step: 3,
      title: 'Initial Matching',
      short: 'Patient Search',
      summary: 'A patient’s transplant team queries national and global registries to identify potential HLA matches.',
      details: 'When a patient with leukemia, thalassemia, or aplastic anemia needs a transplant, their physician searches registry databases. Human Leukocyte Antigen (HLA) markers are compared. You may be contacted if your markers show preliminary compatibility with a patient anywhere in India or abroad.'
    },
    {
      step: 4,
      title: 'Confirmatory Assessment',
      short: 'Detailed Testing',
      summary: 'Further confirmatory blood typing and independent medical screening verify suitability and safety.',
      details: 'If preliminary compatibility is found, you undergo high-resolution confirmatory blood tests, infectious disease screening, and a comprehensive physical exam by an independent medical professional. Donor health and safety are the primary priority before proceeding.'
    },
    {
      step: 5,
      title: 'Donation Preparation',
      short: 'Medical Instructions',
      summary: 'The selected donor receives customized instructions and pre-procedure preparation from the clinical team.',
      details: 'If peripheral blood stem cell (PBSC) donation is selected, you receive G-CSF injections for 4–5 days beforehand to mobilize stem cells into your bloodstream. If marrow donation is chosen, pre-anesthesia clearances and scheduling are arranged in an accredited hospital.'
    },
    {
      step: 6,
      title: 'Collection',
      short: 'Procedure Day',
      summary: 'Stem cells are collected using the medically determined method (PBSC apheresis or marrow collection).',
      details: 'In 90% of cases, collection is an outpatient apheresis procedure lasting 4–6 hours in a clinic: blood is drawn from one arm, passed through a cell-separator machine, and returned through the other arm. In 10% of cases, liquid marrow is collected under anesthesia from the pelvic bone.'
    },
    {
      step: 7,
      title: 'Recovery and Follow-up',
      short: 'Cell Regeneration',
      summary: 'The donor receives structured medical aftercare, routine checkups, and natural biological recovery.',
      details: 'Your body begins replenishing collected stem cells immediately and restores them to 100% baseline levels within 4 to 6 weeks. Donors receive structured follow-up calls and medical check-ins from the registry team.'
    }
  ];

  // 6 Medically Reviewed Myths & Facts
  const mythsList = [
    {
      q: 'Is bone marrow the same as the spinal cord?',
      myth: 'Bone marrow is part of the spinal cord, and donation could damage your nerves or cause paralysis.',
      fact: 'No. Bone marrow and the spinal cord are completely different anatomical systems. The spinal cord is a bundle of central nervous system tissue running down the vertebral canal. Bone marrow is soft spongy tissue inside bones (principally the pelvis) that manufactures blood cells. Stem cell collection never enters the spinal canal or touches nerve cords.',
      citation: 'World Marrow Donor Association (WMDA) Guidelines & NOTTO Educational Protocols.'
    },
    {
      q: 'Is bone marrow donation the same as donating a whole bone?',
      myth: 'Donation requires removing a section of bone from your skeleton.',
      fact: 'No. No solid bone is ever removed. In bone marrow collection (10% of cases), only a small amount of liquid marrow fluid is gently aspirated from the interior pelvic space through a specialized sterile needle under anesthesia. In peripheral stem cell donation (90% of cases), no bone is touched at all.',
      citation: 'British Journal of Haematology, Donor Safety and Outcome Standards.'
    },
    {
      q: 'Are all stem cell donations collected directly from bone?',
      myth: 'Every donor must undergo a surgical operating-room procedure into the bone.',
      fact: 'No. Approximately 90% of adult stem cell donations are collected via Peripheral Blood Stem Cell (PBSC) apheresis. In this method, stem cells are collected directly from circulating arm veins using an outpatient cell-separator machine, with no surgical incisions or hospital admission.',
      citation: 'National Marrow Donor Program (NMDP) & DATRI Clinical Information Bulletin.'
    },
    {
      q: 'Does joining a registry guarantee that I will donate?',
      myth: 'Registering means you will definitely be called in for a stem cell collection procedure.',
      fact: 'No. Joining a donor registry simply places your HLA tissue type in a secure matching database. Because human HLA diversity is vast, most registered volunteers are never matched to a patient. You are only contacted if a patient in urgent need matches your specific tissue type.',
      citation: 'DATRI Blood Stem Cell Registry India & DKMS-BMST Donor Registry Data.'
    },
    {
      q: 'Will every registered donor match a patient?',
      myth: 'Every registered volunteer will easily find a compatible patient in need.',
      fact: 'No. Finding an HLA match is complex. While siblings have approximately a 25% chance of matching, the chance of matching an unrelated patient ranges from 1 in 10,000 to over 1 in a million, which is why large, diverse community registries are critical.',
      citation: 'Indian Journal of Hematology and Blood Transfusion (IJHBT).'
    },
    {
      q: 'Is recovery exactly the same for every donor?',
      myth: 'Everyone has the exact same recovery timeline and experiences zero temporary discomfort.',
      fact: 'Recovery varies by individual and collection method. PBSC donors may experience temporary flu-like symptoms or bone aches while receiving G-CSF, which resolve quickly after collection. Marrow donors may feel mild lower back soreness for several days. Qualified medical teams monitor every donor until full baseline recovery.',
      citation: 'American Society for Transplantation and Cellular Therapy (ASTCT).'
    }
  ];

  // Trusted Indian and global resources
  const trustedSources = [
    {
      name: 'DATRI Blood Stem Cell Registry',
      category: 'Accredited Indian Donor Registry',
      description: 'India’s largest non-profit adult unrelated stem cell registry, facilitating genetic matches for patients worldwide.',
      url: 'https://datri.org/',
      lastReviewed: 'Reviewed October 2026'
    },
    {
      name: 'DKMS-BMST Foundation India',
      category: 'Dedicated Blood Cancer & Stem Cell Registry',
      description: 'Joint initiative focused on fighting blood cancer and thalassemia by expanding the Indian donor registry pool.',
      url: 'https://www.dkms-bmst.org/',
      lastReviewed: 'Reviewed October 2026'
    },
    {
      name: 'Marrow Donor Registry India (MDRI)',
      category: 'Pioneering Registry at Tata Memorial Centre',
      description: 'Pioneering registry headquartered at Tata Memorial Centre, providing HLA typing and donor search coordination.',
      url: 'https://www.mdri.org.in/',
      lastReviewed: 'Reviewed September 2026'
    },
    {
      name: 'Tata Memorial Centre (TMC Mumbai)',
      category: 'Premier Cancer & Hematology Research Institute',
      description: 'Apex autonomous medical cancer hospital providing evidence-based hematology and transplant protocols.',
      url: 'https://tmc.gov.in/',
      lastReviewed: 'Reviewed October 2026'
    },
    {
      name: 'National Organ & Tissue Transplant Organisation (NOTTO)',
      category: 'Ministry of Health & Family Welfare, Govt. of India',
      description: 'Statutory authority coordinating national transplant ethics, registry protocols, and public awareness.',
      url: 'https://notto.mohfw.gov.in/',
      lastReviewed: 'Reviewed October 2026'
    },
    {
      name: 'World Marrow Donor Association (WMDA)',
      category: 'Global Accreditation & Quality Body',
      description: 'International organisation setting global standards for volunteer donor safety, ethics, and HLA data quality.',
      url: 'https://www.wmda.info/',
      lastReviewed: 'Reviewed October 2026'
    }
  ];

  return (
    <div style={{ paddingBottom: '6rem' }}>
      {/* =========================================================================
          1. HERO SECTION
          ========================================================================= */}
      <section 
        className="section section-alt" 
        style={{ 
          paddingTop: '3.5rem', 
          paddingBottom: '3.5rem', 
          backgroundColor: '#FAF8F3', 
          borderBottom: '1px solid var(--color-beige-border)' 
        }}
      >
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '3rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.85rem', backgroundColor: 'var(--color-sage-soft)', borderRadius: 'var(--radius-full)', marginBottom: '1.25rem' }}>
                <Dna size={16} color="var(--color-forest)" />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-forest)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Educational Awareness
                </span>
              </div>

              <h1 className="heading-1" style={{ color: 'var(--color-forest)', fontSize: '2.5rem', lineHeight: 1.2, marginBottom: '1.25rem' }}>
                Understand Bone Marrow. Discover the Power of Stem Cells.
              </h1>

              <p style={{ color: 'var(--color-text-secondary)', fontSize: '1.05rem', lineHeight: 1.65, marginBottom: '2rem' }}>
                Learn how blood-forming stem cells help treat serious diseases, how donation works, and how to explore becoming a potential donor through an established registry.
              </p>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => scrollToId('how-it-works')}
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <span>Explore How It Works</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToId('donation-methods')}
                  className="btn btn-secondary"
                >
                  Learn About Donation
                </button>
              </div>

              {/* Disclaimer micro-badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--color-text-tertiary)' }}>
                <ShieldCheck size={16} color="var(--color-teal)" />
                <span>Medically reviewed educational content. VitalConnect does not directly register donors.</span>
              </div>
            </div>

            {/* Tasteful Medical Illustration: Bone Cavity & Blood Stem Cells */}
            <div>
              <div 
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2rem',
                  border: '1px solid var(--color-beige-border)',
                  boxShadow: '0 8px 24px rgba(22, 48, 36, 0.06)',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Medical Visual Concept
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1rem' }}>
                  Hematopoietic Stem Cells Inside Spongy Marrow
                </h3>

                {/* Clean 2D SVG Medical Illustration */}
                <svg viewBox="0 0 420 220" style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto' }}>
                  <defs>
                    <linearGradient id="heroBoneGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F2ECE1" />
                      <stop offset="50%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#F2ECE1" />
                    </linearGradient>
                    <linearGradient id="heroMarrowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#C95F56" />
                      <stop offset="100%" stopColor="#9C2E24" />
                    </linearGradient>
                  </defs>

                  {/* Cortical Bone Shaft */}
                  <rect x="30" y="30" width="360" height="160" rx="18" fill="url(#heroBoneGrad)" stroke="#C4B8A3" strokeWidth="2" />
                  <text x="210" y="22" textAnchor="middle" fill="#6E7E74" fontSize="9.5" fontWeight="600" letterSpacing="0.08em">BONE MATRIX & ACTIVE MARROW CAVITY</text>

                  {/* Inner Spongy Trabeculae */}
                  <rect x="60" y="55" width="300" height="110" rx="12" fill="url(#heroMarrowGrad)" fillOpacity="0.88" stroke="#87221A" strokeWidth="1.5" />
                  <text x="210" y="78" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="bold">Vascularized Trabecular Red Marrow</text>
                  <text x="210" y="93" textAnchor="middle" fill="#FFEDE8" fontSize="8">Hematopoietic Stem Cells (HSCs) at Rest & Dividing</text>

                  {/* Stem Cell Mother Unit */}
                  <circle cx="105" cy="128" r="18" fill="#FFFFFF" stroke="#3A6D74" strokeWidth="2.5" />
                  <circle cx="105" cy="128" r="8" fill="#3A6D74" />
                  <text x="105" y="158" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="bold">Blood Stem Cell</text>

                  {/* Arrow to Mature Lines */}
                  <path d="M 130 128 L 165 128" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="3,3" />
                  <polygon points="170,128 163,124 163,132" fill="#FFFFFF" />

                  {/* Red Blood Cell */}
                  <circle cx="215" cy="128" r="14" fill="#B83232" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x="215" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="bold">RBC</text>
                  <text x="215" y="152" textAnchor="middle" fill="#FFEAE8" fontSize="7">Oxygen</text>

                  {/* White Blood Cell */}
                  <circle cx="280" cy="128" r="14" fill="#2E6948" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x="280" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="bold">WBC</text>
                  <text x="280" y="152" textAnchor="middle" fill="#FFEAE8" fontSize="7">Immunity</text>

                  {/* Platelet */}
                  <circle cx="340" cy="128" r="14" fill="#C08328" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x="340" y="131" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="bold">Platelet</text>
                  <text x="340" y="152" textAnchor="middle" fill="#FFEAE8" fontSize="7">Clotting</text>
                </svg>

                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)', marginTop: '0.75rem', marginBottom: 0 }}>
                  Blood-forming stem cells divide within spongy bone to continually regenerate healthy circulating blood.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '3.5rem' }}>
        {/* EDUCATIONAL DISCLAIMER BANNER */}
        <div 
          className="card"
          style={{
            backgroundColor: '#FCFAF5',
            border: '1px solid #E5DEC9',
            borderLeft: '5px solid var(--color-forest)',
            padding: '1.25rem 1.5rem',
            marginBottom: '3.5rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '1rem'
          }}
        >
          <Info size={22} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--color-forest)' }}>Educational Information Only: </strong>
            VitalConnect provides general awareness and public education on blood-forming stem cells and organ donation. VitalConnect is not an official donor registry, does not assess medical suitability, does not collect biological samples, and does not provide clinical care or diagnosis. To explore joining a certified stem cell registry, please connect with recognized Indian organizations listed in our trusted resources.
          </div>
        </div>

        {/* =========================================================================
            2. INTERACTIVE BONE MARROW ANATOMY
            ========================================================================= */}
        <section id="anatomy" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-teal">Interactive Anatomy</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              Where Is Bone Marrow Found in the Human Body?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Select a location on the diagram or use the controls below to discover where marrow resides and why specific bones matter in medical procedures.
            </p>
          </div>

          {/* Interactive Bone Selector Chips for Keyboard / Mobile Usability */}
          <div 
            style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '0.5rem', 
              flexWrap: 'wrap', 
              marginBottom: '2rem' 
            }}
            role="tablist"
            aria-label="Select Bone Location"
          >
            {[
              { id: 'pelvis', label: 'Pelvis (Iliac Crest)' },
              { id: 'sternum', label: 'Breastbone (Sternum)' },
              { id: 'ribs', label: 'Ribs' },
              { id: 'vertebrae', label: 'Vertebrae (Spine)' },
              { id: 'femur', label: 'Long Bones (Femur)' }
            ].map((bone) => (
              <button
                key={bone.id}
                type="button"
                role="tab"
                aria-selected={selectedBone === bone.id}
                onClick={() => setSelectedBone(bone.id as any)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-full)',
                  border: `1.5px solid ${selectedBone === bone.id ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                  backgroundColor: selectedBone === bone.id ? 'var(--color-forest)' : '#FFFFFF',
                  color: selectedBone === bone.id ? '#FFFFFF' : 'var(--color-text-primary)',
                  fontWeight: selectedBone === bone.id ? 700 : 500,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {bone.label}
              </button>
            ))}
          </div>

          {/* Main Anatomy Layout: 2D SVG Skeleton + Descriptive Detail Card */}
          <div className="grid-2" style={{ alignItems: 'center', gap: '2.5rem' }}>
            {/* SVG Anatomical Human Skeleton Diagram with Highlighted Selectable Bones */}
            <div 
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                border: '1px solid var(--color-beige-border)',
                boxShadow: 'var(--shadow-md)',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginBottom: '0.75rem', fontWeight: 600 }}>
                Click any highlighted bone area below:
              </div>

              <svg 
                viewBox="0 0 320 420" 
                style={{ width: '100%', maxHeight: '380px', display: 'block', margin: '0 auto' }}
                aria-label="Interactive Human Skeleton Diagram"
              >
                {/* Background Body Silhouette Outline */}
                <path 
                  d="M 160 30 Q 140 30 140 50 Q 140 70 160 70 Q 180 70 180 50 Q 180 30 160 30 Z
                     M 155 70 L 155 85 Q 120 95 100 130 L 85 210 L 98 212 L 110 145 L 145 105
                     L 145 190 Q 120 200 120 230 L 125 320 L 120 395 L 135 395 L 145 320 L 155 240
                     L 165 240 L 175 320 L 185 395 L 200 395 L 195 320 L 200 230 Q 200 200 175 190
                     L 175 105 L 210 145 L 222 212 L 235 210 L 220 130 Q 200 95 165 85 L 165 70 Z" 
                  fill="#F5F2EB" 
                  stroke="#E2DCCE" 
                  strokeWidth="1.5" 
                />

                {/* Skull (Base Outline) */}
                <ellipse cx="160" cy="50" rx="20" ry="24" fill="#EDE6D8" stroke="#C4BAA3" strokeWidth="1.5" />

                {/* VERTEBRAE (Cervical, Thoracic, Lumbar Spinal Column) */}
                <g 
                  onClick={() => setSelectedBone('vertebrae')} 
                  style={{ cursor: 'pointer' }}
                  tabIndex={0}
                  role="button"
                  aria-label="Vertebrae"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBone('vertebrae'); }}
                >
                  <rect 
                    x="154" 
                    y="75" 
                    width="12" 
                    height="125" 
                    rx="3"
                    fill={selectedBone === 'vertebrae' ? 'var(--color-forest)' : '#B3C8BA'} 
                    stroke={selectedBone === 'vertebrae' ? '#13241C' : '#6C8B74'} 
                    strokeWidth="2" 
                  />
                  <line x1="154" y1="90" x2="166" y2="90" stroke="#FFFFFF" strokeWidth="1" />
                  <line x1="154" y1="110" x2="166" y2="110" stroke="#FFFFFF" strokeWidth="1" />
                  <line x1="154" y1="130" x2="166" y2="130" stroke="#FFFFFF" strokeWidth="1" />
                  <line x1="154" y1="150" x2="166" y2="150" stroke="#FFFFFF" strokeWidth="1" />
                  <line x1="154" y1="170" x2="166" y2="170" stroke="#FFFFFF" strokeWidth="1" />
                </g>

                {/* RIBS (Thoracic Cage) */}
                <g 
                  onClick={() => setSelectedBone('ribs')} 
                  style={{ cursor: 'pointer' }}
                  tabIndex={0}
                  role="button"
                  aria-label="Ribs"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBone('ribs'); }}
                >
                  {/* Left Rib Arcs */}
                  <path d="M 152 100 Q 120 102 125 125 Q 140 135 152 135" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                  <path d="M 152 115 Q 112 118 118 145 Q 138 155 152 155" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                  <path d="M 152 130 Q 115 135 125 165 Q 142 170 152 170" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                  {/* Right Rib Arcs */}
                  <path d="M 168 100 Q 200 102 195 125 Q 180 135 168 135" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                  <path d="M 168 115 Q 208 118 202 145 Q 182 155 168 155" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                  <path d="M 168 130 Q 205 135 195 165 Q 178 170 168 170" fill="none" stroke={selectedBone === 'ribs' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'ribs' ? '3.5' : '2.5'} />
                </g>

                {/* STERNUM (Breastbone) */}
                <g 
                  onClick={() => setSelectedBone('sternum')} 
                  style={{ cursor: 'pointer' }}
                  tabIndex={0}
                  role="button"
                  aria-label="Breastbone Sternum"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBone('sternum'); }}
                >
                  <path 
                    d="M 154 96 L 166 96 L 164 140 L 160 148 L 156 140 Z" 
                    fill={selectedBone === 'sternum' ? 'var(--color-forest)' : '#3A6D74'} 
                    stroke="#FFFFFF" 
                    strokeWidth="1.5" 
                  />
                </g>

                {/* PELVIS (Iliac Crest & Pelvic Girdle) */}
                <g 
                  onClick={() => setSelectedBone('pelvis')} 
                  style={{ cursor: 'pointer' }}
                  tabIndex={0}
                  role="button"
                  aria-label="Pelvis Iliac Crest"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBone('pelvis'); }}
                >
                  <path 
                    d="M 125 200 Q 115 210 125 235 Q 140 245 160 240 Q 180 245 195 235 Q 205 210 195 200 Q 180 190 160 205 Q 140 190 125 200 Z" 
                    fill={selectedBone === 'pelvis' ? 'var(--color-forest)' : '#4A6B5B'} 
                    stroke={selectedBone === 'pelvis' ? '#13241C' : '#2C523F'} 
                    strokeWidth={selectedBone === 'pelvis' ? '3' : '1.5'} 
                  />
                  {/* Iliac Crest Wings Highlights */}
                  <path d="M 125 205 Q 145 195 160 205 Q 175 195 195 205" fill="none" stroke="#FFFFFF" strokeWidth="2" />
                </g>

                {/* FEMUR & LONG BONES */}
                <g 
                  onClick={() => setSelectedBone('femur')} 
                  style={{ cursor: 'pointer' }}
                  tabIndex={0}
                  role="button"
                  aria-label="Femur Long Bones"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBone('femur'); }}
                >
                  {/* Left Femur Head */}
                  <path d="M 132 238 L 138 310" stroke={selectedBone === 'femur' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'femur' ? '6' : '4.5'} strokeLinecap="round" />
                  {/* Right Femur Head */}
                  <path d="M 188 238 L 182 310" stroke={selectedBone === 'femur' ? 'var(--color-forest)' : '#8BA893'} strokeWidth={selectedBone === 'femur' ? '6' : '4.5'} strokeLinecap="round" />
                </g>

                {/* Callout Indicator Line to Selected Bone */}
                {selectedBone === 'pelvis' && (
                  <circle cx="160" cy="220" r="28" fill="none" stroke="var(--color-forest)" strokeWidth="2" strokeDasharray="3,3" />
                )}
                {selectedBone === 'sternum' && (
                  <circle cx="160" cy="115" r="22" fill="none" stroke="var(--color-forest)" strokeWidth="2" strokeDasharray="3,3" />
                )}
                {selectedBone === 'vertebrae' && (
                  <circle cx="160" cy="160" r="25" fill="none" stroke="var(--color-forest)" strokeWidth="2" strokeDasharray="3,3" />
                )}
              </svg>

              <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)', marginTop: '0.5rem' }}>
                Currently viewing: <strong style={{ color: 'var(--color-forest)' }}>{boneDetails[selectedBone].name}</strong>
              </div>
            </div>

            {/* Bone Educational Details Card */}
            <div 
              className="card"
              style={{
                padding: '2.25rem',
                backgroundColor: '#FCFBF7',
                border: '1.5px solid var(--color-forest)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <div style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', marginBottom: '0.75rem' }}>
                {boneDetails[selectedBone].marrowType}
              </div>

              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.35rem' }}>
                {boneDetails[selectedBone].name}
              </h3>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-teal)', fontWeight: 600, marginBottom: '1.25rem' }}>
                {boneDetails[selectedBone].subtitle}
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-tertiary)', letterSpacing: '0.04em', marginBottom: '0.4rem' }}>
                  Anatomical Role
                </h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                  {boneDetails[selectedBone].description}
                </p>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #E5DEC9' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-forest)', letterSpacing: '0.04em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Stethoscope size={15} color="var(--color-forest)" />
                  <span>Medical Significance</span>
                </h4>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                  {boneDetails[selectedBone].clinicalRelevance}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. WHAT HAPPENS INSIDE BONE MARROW? (VISUAL FLOW)
            ========================================================================= */}
        <section id="how-it-works" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Biological Differentiation</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              What Happens Inside Bone Marrow?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Inside your bones, hematopoietic stem cells continuously divide and mature into the three fundamental blood-cell groups.
            </p>
          </div>

          {/* Simple Visual Flow Header Line */}
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '1rem', 
              marginBottom: '2.5rem',
              flexWrap: 'wrap',
              fontSize: '0.92rem',
              fontWeight: 700
            }}
          >
            <span style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-beige-border)', color: 'var(--color-forest)' }}>
              1. Spongy Bone Marrow
            </span>
            <ArrowRight size={18} color="var(--color-text-tertiary)" />
            <span style={{ backgroundColor: 'var(--color-sage-soft)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-sage-border)', color: 'var(--color-forest)' }}>
              2. Blood-Forming Stem Cells (HSCs)
            </span>
            <ArrowRight size={18} color="var(--color-text-tertiary)" />
            <span style={{ backgroundColor: 'var(--color-teal-soft)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-teal)', color: 'var(--color-teal)' }}>
              3. Three Major Blood Cell Groups
            </span>
          </div>

          {/* 3 Clean Illustrated Blood Cell Cards */}
          <div className="grid-3" style={{ gap: '1.5rem' }}>
            {/* Card 1: Red Blood Cells */}
            <div 
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                borderTop: '5px solid #A33A32',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#FBEBEA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#A33A32' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', margin: 0 }}>
                    Red Blood Cells
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)' }}>Erythrocytes</div>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#A33A32', marginBottom: '0.5rem' }}>
                Primary Function: Carry Oxygen
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                Packed with iron-rich hemoglobin, red blood cells bind oxygen in the lungs and deliver it to organs, muscles, and tissues across your entire body.
              </p>
            </div>

            {/* Card 2: White Blood Cells */}
            <div 
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                borderTop: '5px solid #297247',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#E8F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#297247' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', margin: 0 }}>
                    White Blood Cells
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)' }}>Leukocytes</div>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#297247', marginBottom: '0.5rem' }}>
                Primary Function: Fight Infection
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                The cornerstone of your immune system. They patrol the bloodstream, neutralizing pathogenic bacteria, viruses, and defective cells.
              </p>
            </div>

            {/* Card 3: Platelets */}
            <div 
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                borderTop: '5px solid #B7791F',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#FAF2E3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', backgroundColor: '#B7791F' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', margin: 0 }}>
                    Platelets
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-text-tertiary)' }}>Thrombocytes</div>
                </div>
              </div>

              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#B7791F', marginBottom: '0.5rem' }}>
                Primary Function: Clot Blood
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, margin: 0 }}>
                Microscopic disc fragments that clump together at vascular injury sites, preventing dangerous internal or external hemorrhage and facilitating tissue healing.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. BONE MARROW VS. STEM CELL DONATION (SIDE-BY-SIDE COMPARISON)
            ========================================================================= */}
        <section id="donation-methods" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-teal">Donation Methods</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              Peripheral Blood Stem Cells vs. Bone Marrow Collection
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Both procedures provide vital blood-forming stem cells. The transplant medical team determines the appropriate method based strictly on the recipient patient's clinical diagnosis and condition.
            </p>
          </div>

          {/* Interactive Method Comparison Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <button
              type="button"
              onClick={() => setActiveMethodTab('pbsc')}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${activeMethodTab === 'pbsc' ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                backgroundColor: activeMethodTab === 'pbsc' ? 'var(--color-forest)' : '#FFFFFF',
                color: activeMethodTab === 'pbsc' ? '#FFFFFF' : 'var(--color-text-primary)',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              1. Peripheral Blood Stem Cells (PBSC)
            </button>

            <button
              type="button"
              onClick={() => setActiveMethodTab('marrow')}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                border: `2px solid ${activeMethodTab === 'marrow' ? 'var(--color-forest)' : 'var(--color-beige-border)'}`,
                backgroundColor: activeMethodTab === 'marrow' ? 'var(--color-forest)' : '#FFFFFF',
                color: activeMethodTab === 'marrow' ? '#FFFFFF' : 'var(--color-text-primary)',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              2. Bone Marrow Collection
            </button>
          </div>

          {/* Side-by-side Compact Cards */}
          <div className="grid-2" style={{ gap: '2rem' }}>
            {/* PBSC Card */}
            <div 
              className="card"
              style={{
                padding: '2.25rem',
                backgroundColor: activeMethodTab === 'pbsc' ? '#FCFBF7' : '#FFFFFF',
                border: activeMethodTab === 'pbsc' ? '2px solid var(--color-forest)' : '1px solid var(--color-beige-border)',
                borderRadius: 'var(--radius-lg)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-teal">Method A</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>Approx. 90% of Adult Donations</span>
              </div>

              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                Peripheral Blood Stem Cell Donation (PBSC)
              </h3>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Bloodstream Collection:</strong> Stem cells are collected directly from circulating blood via arm veins using an outpatient cell-separator machine (apheresis).</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Pre-procedure Medication:</strong> Donors receive daily injections of filgrastim (G-CSF) for 4–5 days prior to mobilize stem cells from bone marrow into the blood.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Daycare Clinic:</strong> Performed without general anesthesia or hospital stay. Donors return home the same afternoon.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Medical Team Guidance:</strong> The registry coordinator and clinical team explain preparation, expectations, and any temporary aches.</span>
                </li>
              </ul>
            </div>

            {/* Bone Marrow Harvest Card */}
            <div 
              className="card"
              style={{
                padding: '2.25rem',
                backgroundColor: activeMethodTab === 'marrow' ? '#FCFBF7' : '#FFFFFF',
                border: activeMethodTab === 'marrow' ? '2px solid var(--color-forest)' : '1px solid var(--color-beige-border)',
                borderRadius: 'var(--radius-lg)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className="badge badge-sage">Method B</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-tertiary)', fontWeight: 600 }}>Approx. 10% of Donations</span>
              </div>

              <h3 className="heading-3" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
                Bone Marrow Donation (Pelvic Harvest)
              </h3>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--color-text-secondary)' }}>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Pelvic Extraction:</strong> Blood-forming cells are drawn directly from the spongy interior of the posterior pelvic bone using specialized sterile needles.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Hospital Anesthesia:</strong> Performed in an accredited hospital operating room under general anesthesia, ensuring the donor feels nothing during collection.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Pediatric Indication:</strong> Frequently preferred by transplant physicians for young children or severe aplastic anemia patients due to specific cellular profiles.</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Check size={16} color="var(--color-forest)" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span><strong>Individual Recovery:</strong> Donors experience mild stiffness like a muscular bruise for several days; marrow fully replenishes in 4–6 weeks.</span>
                </li>
              </ul>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--color-text-tertiary)' }}>
            Note: Neither method is inherently "better"; the patient’s transplant physician decides which biological product gives the patient the highest probability of cure.
          </div>
        </section>

        {/* =========================================================================
            5. INTERACTIVE DONATION JOURNEY (7-STEP TIMELINE)
            ========================================================================= */}
        <section id="journey" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-forest">7-Step Timeline</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              The Stem Cell Donation Journey
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              From initial curiosity and voluntary registry enrolment to medical assessment, donation, and cell renewal.
            </p>
          </div>

          {/* Interactive Step Navigator */}
          <div 
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              padding: '1rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)',
              marginBottom: '2rem',
              overflowX: 'auto',
              gap: '0.5rem'
            }}
          >
            {journeySteps.map((st) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveJourneyStep(st.step)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: 'none',
                  backgroundColor: activeJourneyStep === st.step ? 'var(--color-forest)' : 'transparent',
                  color: activeJourneyStep === st.step ? '#FFFFFF' : 'var(--color-text-secondary)',
                  fontWeight: activeJourneyStep === st.step ? 700 : 500,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                <span 
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: activeJourneyStep === st.step ? '#FFFFFF' : 'var(--color-beige-light)',
                    color: activeJourneyStep === st.step ? 'var(--color-forest)' : 'var(--color-text-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 700
                  }}
                >
                  {st.step}
                </span>
                <span>{st.title}</span>
              </button>
            ))}
          </div>

          {/* Active Step Detailed Display Card */}
          <div 
            className="card"
            style={{
              padding: '2.5rem',
              backgroundColor: '#FCFBF7',
              border: '1.5px solid var(--color-forest)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-md)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span className="badge badge-forest">Step {activeJourneyStep} of 7</span>
              <span style={{ fontSize: '0.88rem', color: 'var(--color-teal)', fontWeight: 600 }}>
                {journeySteps[activeJourneyStep - 1].short}
              </span>
            </div>

            <h3 className="heading-2" style={{ color: 'var(--color-forest)', marginBottom: '0.75rem' }}>
              {journeySteps[activeJourneyStep - 1].title}
            </h3>

            <p style={{ fontSize: '1rem', color: 'var(--color-text-primary)', fontWeight: 600, lineHeight: 1.6, marginBottom: '1rem' }}>
              {journeySteps[activeJourneyStep - 1].summary}
            </p>

            <p style={{ fontSize: '0.92rem', color: 'var(--color-text-secondary)', lineHeight: 1.7, marginBottom: '1.75rem' }}>
              {journeySteps[activeJourneyStep - 1].details}
            </p>

            {/* Step Navigation Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E5DEC9', paddingTop: '1.25rem' }}>
              <button
                type="button"
                disabled={activeJourneyStep === 1}
                onClick={() => setActiveJourneyStep(prev => Math.max(1, prev - 1))}
                className="btn btn-secondary btn-sm"
                style={{ opacity: activeJourneyStep === 1 ? 0.4 : 1, cursor: activeJourneyStep === 1 ? 'not-allowed' : 'pointer' }}
              >
                &larr; Previous Step
              </button>

              <div style={{ fontSize: '0.82rem', color: 'var(--color-text-tertiary)' }}>
                Joining a registry does not guarantee you will match or donate immediately.
              </div>

              <button
                type="button"
                disabled={activeJourneyStep === 7}
                onClick={() => setActiveJourneyStep(prev => Math.min(7, prev + 1))}
                className="btn btn-primary btn-sm"
                style={{ opacity: activeJourneyStep === 7 ? 0.4 : 1, cursor: activeJourneyStep === 7 ? 'not-allowed' : 'pointer' }}
              >
                Next Step &rarr;
              </button>
            </div>
          </div>
        </section>

        {/* =========================================================================
            6. HOW MATCHING WORKS (HLA TISSUE TYPING)
            ========================================================================= */}
        <section id="matching" style={{ marginBottom: '4.5rem' }}>
          <div 
            className="card"
            style={{
              padding: '2.5rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)'
            }}
          >
            <div style={{ maxWidth: '780px', margin: '0 auto 2rem auto', textAlign: 'center' }}>
              <span className="badge badge-teal">Genetic Compatibility</span>
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
                How Matching Works: Understanding HLA Markers
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.92rem' }}>
                Stem cell matching is fundamentally different from everyday blood-group donation. It depends on inherited Human Leukocyte Antigen (HLA) protein markers.
              </p>
            </div>

            {/* 4-Stage Matching Educational Visualization */}
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '2rem'
              }}
            >
              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #EAE3D2' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase' }}>Stage 1</div>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', margin: '0.25rem 0 0.5rem 0' }}>Patient Need</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  A physician diagnoses a condition where healthy donor stem cells are required to reconstitute diseased marrow.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #EAE3D2' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase' }}>Stage 2</div>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', margin: '0.25rem 0 0.5rem 0' }}>HLA Comparison</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  The transplant laboratory analyzes HLA genes (HLA-A, B, C, DRB1, DQB1). Donors and recipients need a close genetic match.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #EAE3D2' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase' }}>Stage 3</div>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', margin: '0.25rem 0 0.5rem 0' }}>Potential Match List</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  The registry generates a ranked list of potential volunteers matching 8/8 or 10/10 alleles for further consideration.
                </p>
              </div>

              <div style={{ backgroundColor: 'var(--color-ivory-warm)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #EAE3D2' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase' }}>Stage 4</div>
                <div style={{ fontWeight: 700, color: 'var(--color-forest)', margin: '0.25rem 0 0.5rem 0' }}>Medical Clearance</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  Confirmatory blood testing and an independent donor health assessment confirm safety and medical suitability.
                </p>
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--color-sage-soft)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--color-forest)', lineHeight: 1.6 }}>
              <strong>Blood Group vs. HLA Tissue Type:</strong> Unlike blood transfusions, stem cell matching does NOT require matching ABO blood groups. Patients and donors can have entirely different blood groups (e.g. A+ and O-) as long as their immune HLA markers align.
            </div>
          </div>
        </section>

        {/* =========================================================================
            7. WHO MAY NEED A STEM CELL TRANSPLANT?
            ========================================================================= */}
        <section id="conditions" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Clinical Indications</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              Who May Need a Stem Cell Transplant?
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Transplantation is considered for specific severe blood and bone marrow disorders. Treatment decisions are made exclusively by specialist medical teams.
            </p>
          </div>

          <div className="grid-4" style={{ gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF', borderTop: '4px solid #A33A32' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Certain Leukemias & Lymphomas
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                High-risk or relapsed Acute Myeloid Leukemia (AML), Acute Lymphoblastic Leukemia (ALL), and select aggressive lymphomas.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF', borderTop: '4px solid #297247' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Bone Marrow Failure Syndromes
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Severe Aplastic Anemia (SAA) and other conditions where the marrow ceases manufacturing sufficient blood cells.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF', borderTop: '4px solid #B7791F' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Selected Inherited Blood Disorders
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Transfusion-dependent Thalassemia Major and severe Sickle Cell Disease in pediatric and young adult patients.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#FFFFFF', borderTop: '4px solid #3A6D74' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Immune & Metabolic Deficiencies
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                Severe Combined Immunodeficiency (SCID) and select rare inborn metabolic errors assessed by hematologists.
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--color-text-tertiary)' }}>
            Transplantation is an intensive medical intervention and is not suitable or necessary for every patient or every disease stage.
          </div>
        </section>

        {/* =========================================================================
            8. MYTHS AND FACTS (6 CONCISE QUESTIONS)
            ========================================================================= */}
        <section id="myths-facts" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-teal">Evidence-Based Medicine</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              Myths & Facts: Six Essential Questions
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Select a question below to read clear, evidence-based explanations cited from international hematology guidelines.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', maxWidth: '820px', margin: '0 auto' }}>
            {mythsList.map((item, idx) => (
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
                  onClick={() => setExpandedMyth(expandedMyth === idx ? null : idx)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                  aria-expanded={expandedMyth === idx}
                >
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-forest)' }}>
                    {idx + 1}. {item.q}
                  </span>
                  <div style={{ color: 'var(--color-forest)', flexShrink: 0, marginLeft: '1rem' }}>
                    {expandedMyth === idx ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </button>

                {expandedMyth === idx && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-beige-border)' }}>
                    <div style={{ backgroundColor: 'var(--color-status-danger-bg)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.65rem' }}>
                      <strong style={{ color: 'var(--color-status-danger)', fontSize: '0.82rem' }}>Common Misconception: </strong>
                      <span style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)' }}>{item.myth}</span>
                    </div>

                    <div style={{ backgroundColor: 'var(--color-status-success-bg)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.65rem' }}>
                      <strong style={{ color: 'var(--color-status-success)', fontSize: '0.82rem' }}>Medical Reality: </strong>
                      <span style={{ fontSize: '0.88rem', color: 'var(--color-text-primary)', lineHeight: 1.6 }}>{item.fact}</span>
                    </div>

                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)', fontStyle: 'italic', textAlign: 'right' }}>
                      Source: {item.citation}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            9. VISUALIZE THE TWO COLLECTION METHODS (PROCESS FLOWS)
            ========================================================================= */}
        <section id="collection-diagrams" style={{ marginBottom: '4.5rem' }}>
          <div style={{ maxWidth: '780px', margin: '0 auto 2.5rem auto', textAlign: 'center' }}>
            <span className="badge badge-forest">Procedural Pathways</span>
            <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
              Visualizing the Two Collection Pathways
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
              Simple educational diagrams illustrating how blood-forming stem cells are collected using standard medical protocols.
            </p>
          </div>

          <div className="grid-2" style={{ gap: '2rem' }}>
            {/* Pathway 1: PBSC */}
            <div 
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              <div style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-teal)', backgroundColor: 'var(--color-teal-soft)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', marginBottom: '0.75rem' }}>
                PBSC Collection Pathway (90%)
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
                Outpatient Apheresis
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-teal)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>1. Pre-collection Injections</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Donor receives G-CSF for 4–5 days to mobilize stem cells into blood.</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-teal)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>2. Blood Flows to Cell Separator</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Blood is drawn from one arm vein into a sterile, single-use apheresis kit.</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-teal)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>3. Stem Cells Separated</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Centrifugal separation collects the target blood-forming stem cells.</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-teal)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>4. Blood Returned to Donor</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Remaining red cells and plasma return to donor via other arm; donor goes home.</div>
                </div>
              </div>
            </div>

            {/* Pathway 2: Bone Marrow Harvest */}
            <div 
              className="card"
              style={{
                padding: '2rem',
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              <div style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-forest)', backgroundColor: 'var(--color-sage-soft)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', marginBottom: '0.75rem' }}>
                Marrow Collection Pathway (10%)
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '1.25rem' }}>
                Pelvic Bone Aspiration
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-forest)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>1. Pre-procedure Clearance</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Comprehensive physical examination, blood tests, and anesthesia evaluation.</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-forest)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>2. Operating Room Anesthesia</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Planned anesthesia is administered in a sterile hospital operating suite.</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-forest)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>3. Liquid Marrow Collection</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Marrow fluid is collected from posterior iliac crest (back of pelvic hip bone).</div>
                </div>

                <div style={{ padding: '0.75rem 1rem', backgroundColor: 'var(--color-ivory-warm)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--color-forest)' }}>
                  <strong style={{ fontSize: '0.82rem', color: 'var(--color-forest)' }}>4. Monitored Recovery</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)' }}>Brief hospital observation; mild back stiffness resolves within days as cells renew.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            10. TRUSTED RESOURCES AND NEXT STEPS
            ========================================================================= */}
        <section id="trusted-sources" style={{ marginBottom: '3rem' }}>
          <div 
            className="card"
            style={{
              padding: '2.5rem',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-beige-border)'
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 2.5rem auto' }}>
              <span className="badge badge-teal">Verified Authorities</span>
              <h2 className="heading-2" style={{ color: 'var(--color-forest)', marginTop: '0.4rem', marginBottom: '0.5rem' }}>
                Learn More from Trusted Sources
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
                Explore official Indian stem cell donor registries and accredited transplant organizations:
              </p>
            </div>

            <div className="grid-3" style={{ gap: '1.25rem', marginBottom: '2.5rem' }}>
              {trustedSources.map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    textDecoration: 'none',
                    color: 'inherit',
                    backgroundColor: '#FCFBF7',
                    padding: '1.35rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid #EAE3D2',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'border-color 0.15s ease'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-teal)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      {src.category}
                    </div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.4rem' }}>
                      {src.name}
                    </h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', lineHeight: 1.5, margin: 0 }}>
                      {src.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #EADDC9' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--color-text-tertiary)' }}>
                      {src.lastReviewed}
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-forest)', fontWeight: 600, fontSize: '0.78rem' }}>
                      <span>Visit Site</span>
                      <ExternalLink size={13} />
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Direct Registry Link Call to Action */}
            <div 
              style={{
                backgroundColor: 'var(--color-ivory-warm)',
                padding: '1.75rem',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
                border: '1px solid var(--color-beige-border)'
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-forest)', marginBottom: '0.5rem' }}>
                Interested in Exploring Potential Donor Registration?
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', maxWidth: '640px', margin: '0 auto 1.25rem auto', lineHeight: 1.6 }}>
                If you are a healthy individual aged 18 to 50 wishing to register your HLA profile with certified registries in India, you can connect directly with DATRI or DKMS-BMST:
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <a
                  href="https://datri.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <span>Explore DATRI Stem Cell Registry</span>
                  <ExternalLink size={15} />
                </a>

                <a
                  href="https://www.dkms-bmst.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <span>Explore DKMS-BMST Registry</span>
                  <ExternalLink size={15} />
                </a>

                {openPledgeModal && (
                  <button
                    type="button"
                    onClick={openPledgeModal}
                    className="btn btn-secondary"
                  >
                    Take Organ Donation Awareness Pledge
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
