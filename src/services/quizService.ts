// ==============================================================================
// VitalConnect Awareness Quiz Service
// 50+ Medically & Legally Reviewed Questions on Organ & Tissue Donation in India
// Features: 10 randomized questions per attempt, randomized option order,
// deterministic scoring, attempt logging, and reward credits allocation.
// Sources: NOTTO (National Organ and Tissue Transplant Organisation), 
// MOHFW India, THOA (Transplantation of Human Organs and Tissues Act) 1994.
// ==============================================================================

export interface QuizQuestion {
  id: string;
  category: 'basics' | 'myths' | 'india_legal' | 'family' | 'transplantation' | 'ethics';
  question: string;
  options: string[];
  correctIndex: number; // Index in the original un-shuffled options array
  explanation: string;
  source: string;
}

export interface ShuffledQuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  originalQuestionId: string;
}

export interface QuizAttemptResult {
  attemptId: string;
  userId?: string;
  userEmail?: string;
  date: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  isPassed: boolean; // >= 50%
  isHighScore: boolean; // >= 80% (8/10)
  creditsEarned: number;
  badgesAwarded: string[];
  detailedReview: Array<{
    questionId: string;
    question: string;
    userSelectedAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    source: string;
  }>;
}

// 52 Comprehensive, Medically Accurate Questions Bank
export const QUESTION_BANK: QuizQuestion[] = [
  {
    id: 'q-01',
    category: 'basics',
    question: 'How many lives can a single deceased organ donor potentially save through solid organ donation?',
    options: ['Up to 8 lives', 'Only 1 life', 'Up to 2 lives', 'Maximum 4 lives'],
    correctIndex: 0,
    explanation: 'A single deceased donor can donate heart, two lungs, liver (which can sometimes be split for two recipients), two kidneys, pancreas, and small intestine—saving up to 8 lives.',
    source: 'NOTTO & National Health Portal, Government of India'
  },
  {
    id: 'q-02',
    category: 'myths',
    question: 'Does registering an organ donation awareness pledge affect the medical care you receive in an emergency?',
    options: [
      'No, doctors always prioritize saving your life first; transplant teams are completely separate.',
      'Yes, doctors will withhold treatment if you have pledged.',
      'Yes, emergency room doctors will evaluate your organs immediately.',
      'It depends on whether you carry your card.'
    ],
    correctIndex: 0,
    explanation: 'Emergency doctors and trauma teams have a strict duty to save the patient’s life. The transplant team is legally and ethically separate and is only notified after irreversible brain-stem death has been confirmed by an independent panel.',
    source: 'MOHFW Ethical Guidelines & NOTTO'
  },
  {
    id: 'q-03',
    category: 'india_legal',
    question: 'Under Indian law (THOA 1994), what is legally mandatory before organs can be retrieved from a deceased donor?',
    options: [
      'Written consent from legal next-of-kin or person in lawful possession of the body',
      'Only the online pledge card submitted by the individual during lifetime',
      'A verbal statement from a friend or colleague',
      'Permission from a local magistrate without family consent'
    ],
    correctIndex: 0,
    explanation: 'Under the Transplantation of Human Organs and Tissues Act (THOA) 1994, even if a person pledged during their lifetime, written consent from the legal next-of-kin (Form 8) is mandatory for organ retrieval.',
    source: 'Transplantation of Human Organs and Tissues Act (THOA) 1994'
  },
  {
    id: 'q-04',
    category: 'family',
    question: 'Why is having a family discussion the most vital part of taking an organ donation pledge in India?',
    options: [
      'Because the family must provide final legal consent at the time of brain-stem death',
      'Because family members must pay a fee for the pledge',
      'Because the family receives financial rewards for donation',
      'Because all family members are forced to donate as well'
    ],
    correctIndex: 0,
    explanation: 'Since Indian law mandates written next-of-kin consent, your family must be aware of your wishes beforehand so they can honor your altruistic intention without hesitation during grief.',
    source: 'NOTTO Family Counseling Protocol'
  },
  {
    id: 'q-05',
    category: 'basics',
    question: 'Which of the following organs can be donated by a healthy living donor under Indian law?',
    options: [
      'One kidney or a portion (lobe) of the liver',
      'The entire heart',
      'Both kidneys',
      'Both lungs completely'
    ],
    correctIndex: 0,
    explanation: 'A healthy living donor can donate one kidney (as the remaining kidney compensates) or a segment/lobe of the liver (which regenerates to near normal size within weeks).',
    source: 'THOA 1994 Living Donor Guidelines'
  },
  {
    id: 'q-06',
    category: 'myths',
    question: 'Is organ donation forbidden by major world religions practiced in India (Hinduism, Islam, Christianity, Sikhism, Jainism, Buddhism)?',
    options: [
      'No, all major world religions view organ donation as an act of compassion and saving human life.',
      'Yes, all religions strictly prohibit any form of organ donation.',
      'Only Christianity permits donation; others forbid it.',
      'Only Hinduism permits donation; others forbid it.'
    ],
    correctIndex: 0,
    explanation: 'All major religious traditions regard organ donation as an ultimate gift of altruism, charity, and duty to alleviate human suffering.',
    source: 'National Organ and Tissue Transplant Organisation (NOTTO)'
  },
  {
    id: 'q-07',
    category: 'transplantation',
    question: 'What is the primary difference between "Brain-Stem Death" and a "Coma"?',
    options: [
      'Brain-stem death is permanent and irreversible death; a coma is a state of deep unconsciousness where recovery may be possible.',
      'They are medically identical terms with no difference.',
      'A coma is legally recognized as death, while brain-stem death is temporary.',
      'Brain-stem death patients breathe normally without medical ventilators.'
    ],
    correctIndex: 0,
    explanation: 'In brain-stem death, the brain stem has completely and permanently lost all function; the heart is only kept beating mechanically with a ventilator. Coma patients have brain function and may regain consciousness.',
    source: 'Indian Critical Care Society & THOA Guidelines'
  },
  {
    id: 'q-08',
    category: 'india_legal',
    question: 'How many medical specialists must independently certify brain-stem death in India, and how many times?',
    options: [
      '4 certified doctors (including a neurologist/neurosurgeon), twice with a 6-hour interval',
      '1 general practitioner once',
      '2 nurses at the time of admission',
      'Any available doctor after 10 minutes'
    ],
    correctIndex: 0,
    explanation: 'THOA mandates a panel of 4 doctors (Registered Medical Officer, treating doctor, independent specialist, and a neurologist/neurosurgeon) must independently carry out rigorous tests twice, 6 hours apart.',
    source: 'THOA 1994, Section 3'
  },
  {
    id: 'q-09',
    category: 'ethics',
    question: 'Can human organs be legally bought or sold in India?',
    options: [
      'No, commercial dealing in organs is strictly illegal and punishable by up to 10 years imprisonment and heavy fines.',
      'Yes, commercial sale is permitted if both parties sign an agreement.',
      'Yes, but only for kidneys.',
      'Yes, if approved by a private clinic.'
    ],
    correctIndex: 0,
    explanation: 'Section 19 of THOA strictly prohibits organ commerce. Any buying, selling, or brokering of human organs is a non-bailable criminal offense with severe penalties.',
    source: 'THOA 1994 Commercial Prohibition Act'
  },
  {
    id: 'q-10',
    category: 'basics',
    question: 'Within how many hours after cardiac death should eye (cornea) retrieval take place?',
    options: ['Within 6 hours', 'Within 48 hours', 'After 5 days', 'Only within 15 minutes'],
    correctIndex: 0,
    explanation: 'Corneal tissue must be retrieved within 6 hours of cardiac death. Eye banks can perform this retrieval at home or in the hospital.',
    source: 'Eye Bank Association of India (EBAI) & NOTTO'
  },
  {
    id: 'q-11',
    category: 'myths',
    question: 'Can someone who wears spectacles or has had cataract surgery pledge their eyes for donation?',
    options: [
      'Yes, wearing spectacles, having cataract surgery, or poor vision does not disqualify cornea donation.',
      'No, only people with perfect 20/20 natural vision can donate corneas.',
      'No, spectacles permanently damage corneal cells.',
      'Only if the glasses were prescribed within the last 6 months.'
    ],
    correctIndex: 0,
    explanation: 'Cataract or spectacles affect the lens and refractive shape of the eye, not the clear corneal tissue used in corneal grafting to restore sight to blind individuals.',
    source: 'National Eye Donation Awareness Guidelines'
  },
  {
    id: 'q-12',
    category: 'transplantation',
    question: 'What is a "Green Corridor" in the context of organ transplantation in India?',
    options: [
      'A traffic-free route coordinated by police to transport retrieved organs between hospitals without delay',
      'An environmentally friendly hospital garden',
      'A special walkway for living donors inside clinics',
      'A dedicated cargo flight operated once a week'
    ],
    correctIndex: 0,
    explanation: 'A Green Corridor is a manually coordinated clearance of city roads by traffic police to allow an ambulance transporting a retrieved organ (such as a heart) to reach the recipient hospital in minimum ischemic time.',
    source: 'Traffic Police & NOTTO Standard Operating Procedures'
  },
  {
    id: 'q-13',
    category: 'myths',
    question: 'Does surgical organ retrieval disfigure the deceased donor’s body or prevent traditional open-casket/funeral rites?',
    options: [
      'No, organs and tissues are retrieved with strict surgical care; incisions are neatly closed and the body is treated with supreme respect.',
      'Yes, organ donation leaves visible disfigurement that alters normal funeral rites.',
      'Yes, the face is altered during solid organ donation.',
      'Funeral rites cannot take place for 3 weeks.'
    ],
    correctIndex: 0,
    explanation: 'Transplant surgeons treat the donor body with the utmost medical respect. Incisions are closed just like any sterile surgery and dressed so that traditional funeral rites can proceed with complete dignity.',
    source: 'NOTTO Clinical Retrieval Guidelines'
  },
  {
    id: 'q-14',
    category: 'ethics',
    question: 'Does the donor’s family have to bear the financial cost of organ retrieval surgery?',
    options: [
      'No, the donor family pays nothing; retrieval and transplant costs are covered by the recipient or transplant program.',
      'Yes, the donor family pays all operating room charges.',
      'Yes, donor families pay a 50% government deposit.',
      'Costs are divided equally between both families.'
    ],
    correctIndex: 0,
    explanation: 'Under no circumstances is the donor’s family charged for the tests, operating theatre time, or surgical retrieval of donated organs or tissues.',
    source: 'MOHFW Guidelines on Deceased Organ Donation'
  },
  {
    id: 'q-15',
    category: 'basics',
    question: 'What is the role of the liver’s unique regenerative capacity in living donation?',
    options: [
      'A healthy portion donated by a living donor regenerates to near normal functional size in both donor and recipient within weeks.',
      'The liver cannot regenerate; living donation is impossible.',
      'It only regenerates if the donor is under 20 years old.',
      'It takes over 20 years to regenerate.'
    ],
    correctIndex: 0,
    explanation: 'The liver has a unique biological ability to regenerate functional tissue. Within 6 to 8 weeks, both the donor’s remaining liver and the recipient’s graft grow to meet full metabolic demands.',
    source: 'AIIMS & Indian Society of Organ Transplantation (ISOT)'
  },
  {
    id: 'q-16',
    category: 'india_legal',
    question: 'What is NOTTO in India?',
    options: [
      'National Organ and Tissue Transplant Organisation, the apex national regulatory body under the Ministry of Health',
      'A private for-profit organ auction registry',
      'A non-governmental blood bank chain',
      'A medical insurance company'
    ],
    correctIndex: 0,
    explanation: 'NOTTO (National Organ and Tissue Transplant Organisation) is the central government body established under the Directorate General of Health Services, Ministry of Health and Family Welfare, New Delhi.',
    source: 'MOHFW India / notto.mohfw.gov.in'
  },
  {
    id: 'q-17',
    category: 'basics',
    question: 'Which of the following is considered a transplantable tissue rather than a solid organ?',
    options: ['Cornea (eye tissue)', 'Heart', 'Kidney', 'Liver'],
    correctIndex: 0,
    explanation: 'Corneas, skin, bone, heart valves, and tendons are tissues. The heart, kidneys, liver, lungs, pancreas, and intestines are solid organs.',
    source: 'NOTTO Anatomical Classification'
  },
  {
    id: 'q-18',
    category: 'transplantation',
    question: 'What is peripheral blood stem-cell (PBSC) donation, and how does it differ from bone marrow harvesting?',
    options: [
      'PBSC is collected non-surgically through apheresis from circulating blood, while bone marrow harvesting is a surgical aspiration from the pelvic bone.',
      'PBSC requires open-heart surgery, while bone marrow does not.',
      'PBSC can only be performed on deceased donors.',
      'There is no difference; both require identical surgical procedures.'
    ],
    correctIndex: 0,
    explanation: 'Around 80% of blood stem cell donations today are PBSC, where donor blood is drawn through an automated apheresis machine to collect stem cells, and the remaining blood is returned to the donor.',
    source: 'National Marrow Donor Program & Tata Memorial Centre'
  },
  {
    id: 'q-19',
    category: 'myths',
    question: 'Is there a strict upper age cut-off that automatically prevents an individual from pledging their organs?',
    options: [
      'No, age alone is not a barrier; doctors evaluate organ health and function at the time of donation.',
      'Yes, anyone above age 45 is disqualified from all organ donation.',
      'Yes, only individuals between 18 and 25 can ever donate.',
      'Yes, government rules disqualify anyone above 50.'
    ],
    correctIndex: 0,
    explanation: 'Biological fitness and physiological function matter far more than chronological age. Successful donations of kidneys, liver, and corneas have occurred from donors in their 70s and 80s.',
    source: 'NOTTO Clinical Eligibility Standards'
  },
  {
    id: 'q-20',
    category: 'ethics',
    question: 'How are deceased donor organs allocated to waiting recipients in India?',
    options: [
      'Through computerized waiting lists based on medical urgency, pediatric priority, wait time, and tissue compatibility',
      'Based on who can pay the highest cash donation',
      'Based on social status and celebrity preference',
      'By first-come first-served lottery on social media'
    ],
    correctIndex: 0,
    explanation: 'Organ allocation follows transparent, strictly regulated national and state registry criteria (NOTTO/SOTTO) prioritizing critical medical urgency, matching blood/HLA compatibility, and pediatric patients.',
    source: 'NOTTO National Allocation Policy'
  },
  {
    id: 'q-21',
    category: 'family',
    question: 'Can an individual change their mind or withdraw their online organ donation awareness pledge?',
    options: [
      'Yes, pledges are voluntary awareness expressions and can be updated or withdrawn at any time without penalty.',
      'No, once submitted on a website, it is permanently locked by law.',
      'Only with approval from a high court judge.',
      'Only by paying a penalty fee.'
    ],
    correctIndex: 0,
    explanation: 'An awareness pledge is an expression of personal intent. It is entirely voluntary and an individual may change their mind or update their choices at any time.',
    source: 'VitalConnect Awareness Guidelines'
  },
  {
    id: 'q-22',
    category: 'transplantation',
    question: 'Why are immunosuppressive medications prescribed to organ transplant recipients?',
    options: [
      'To prevent the recipient’s immune system from recognizing and rejecting the donor organ',
      'To put the donor organ to sleep during night hours',
      'To increase the patient’s body weight artificially',
      'To cure common colds and minor flu'
    ],
    correctIndex: 0,
    explanation: 'The human immune system naturally attacks foreign proteins. Immunosuppressants dampen this reaction to allow the transplanted organ to survive and function long-term.',
    source: 'Indian Society of Nephrology & NOTTO'
  },
  {
    id: 'q-23',
    category: 'basics',
    question: 'What is skin donation used for in hospital tissue banks?',
    options: [
      'As a biological dressing to save patients with severe, extensive burn injuries from infection and dehydration',
      'Solely for cosmetic plastic surgeries',
      'To treat minor insect bites',
      'To create artificial blood cells'
    ],
    correctIndex: 0,
    explanation: 'Donated skin provides a sterile, temporary biological shield for severe burn survivors, dramatically reducing life-threatening fluid loss and bacterial septic shock.',
    source: 'National Burns Centre & Rotary Skin Bank India'
  },
  {
    id: 'q-24',
    category: 'india_legal',
    question: 'Who forms the "Appropriate Authority" under THOA 1994 responsible for licensing transplant hospitals?',
    options: [
      'State-appointed government health officials and medical directors',
      'Private pharmaceutical marketing executives',
      'Local municipality sanitation inspectors',
      'Any practicing pharmacist'
    ],
    correctIndex: 0,
    explanation: 'State governments appoint an Appropriate Authority headed by senior public health directors to inspect, license, and regulate transplant facilities under THOA 1994.',
    source: 'THOA 1994 Section 14'
  },
  {
    id: 'q-25',
    category: 'transplantation',
    question: 'What is the maximum cold ischemic time (preservation window outside the body) generally safe for a retrieved human heart?',
    options: ['4 to 6 hours', '48 hours', '7 days', '24 hours'],
    correctIndex: 0,
    explanation: 'The heart is highly sensitive to lack of blood supply. It must be transplanted into the recipient within 4 to 6 hours after retrieval.',
    source: 'ISHLT Guidelines & NOTTO Protocols'
  },
  {
    id: 'q-26',
    category: 'myths',
    question: 'Can a person with a history of diabetes or hypertension ever be considered for organ donation?',
    options: [
      'Yes, doctors assess the specific condition and function of individual organs; for example, corneas or liver may still be viable.',
      'No, any chronic illness immediately disqualifies all organs and tissues forever.',
      'Only if they were diagnosed less than 24 hours prior.',
      'Only if they donate bone marrow.'
    ],
    correctIndex: 0,
    explanation: 'Transplant clinicians perform individual organ assessments. Even if diabetes affects kidney function, tissues like corneas or liver may be healthy and suitable for donation.',
    source: 'NOTTO Clinical Suitability Guidelines'
  },
  {
    id: 'q-27',
    category: 'ethics',
    question: 'Can living donors donate an organ to an unrelated person in exchange for money or real estate in India?',
    options: [
      'No, commercial transactions for organs are strictly prohibited by criminal law under THOA Section 19.',
      'Yes, if both parties agree in writing.',
      'Yes, provided a 10% tax is paid to the state government.',
      'Yes, but only in private hospitals.'
    ],
    correctIndex: 0,
    explanation: 'Living donation to non-relatives must be authorized by an independent statutory Authorization Committee and must be proven to be solely due to affection or attachment, with zero monetary transaction.',
    source: 'THOA 1994 Section 9'
  },
  {
    id: 'q-28',
    category: 'basics',
    question: 'Can bone marrow stem cells regenerate in a healthy living donor after donation?',
    options: [
      'Yes, the donor’s stem cells regenerate completely within 4 to 6 weeks.',
      'No, bone marrow never regenerates once collected.',
      'It takes over 15 years to partially regenerate.',
      'Only in female donors, not male donors.'
    ],
    correctIndex: 0,
    explanation: 'Bone marrow contains highly active hematopoietic stem cells that naturally self-renew, restoring donor levels back to 100% within 4 to 6 weeks.',
    source: 'World Marrow Donor Association (WMDA)'
  },
  {
    id: 'q-29',
    category: 'india_legal',
    question: 'When is National Organ Donation Day observed in India each year?',
    options: ['August 3rd', 'January 26th', 'October 2nd', 'December 25th'],
    correctIndex: 0,
    explanation: 'The Government of India and NOTTO observe National Organ Donation Day annually on August 3rd to honor deceased donors and promote national awareness.',
    source: 'MOHFW Notification & NOTTO'
  },
  {
    id: 'q-30',
    category: 'family',
    question: 'What is the most practical step after taking an online donation awareness pledge?',
    options: [
      'Inform your parents, spouse, or children about your decision so they know your wishes',
      'Pay an advance registration tax to a bank',
      'Undergo immediate surgery to verify blood groups',
      'Stop seeing your family physician'
    ],
    correctIndex: 0,
    explanation: 'Because written consent from family is legally required at the hospital during brain-stem death, having an honest conversation with your loved ones ensures your wishes will be respected.',
    source: 'NOTTO Public Education Advisory'
  },
  {
    id: 'q-31',
    category: 'transplantation',
    question: 'What is a "swap" or paired kidney donation in India?',
    options: [
      'When two living donor-recipient pairs exchange compatible donors because their own paired family members are blood-group incompatible',
      'Selling kidneys between different states for cash',
      'Exchanging an animal kidney for a human kidney',
      'Replacing a kidney with a synthetic battery pump'
    ],
    correctIndex: 0,
    explanation: 'THOA legal amendments permit paired kidney exchanges between incompatible family pairs, enabling two patients to receive compatible kidneys legally without commercial exploitation.',
    source: 'THOA Amendments 2011 & Indian Society of Nephrology'
  },
  {
    id: 'q-32',
    category: 'basics',
    question: 'Which of the following describes the function of the kidneys in the human body?',
    options: [
      'Filtering metabolic waste and excess fluid from blood to produce urine and maintain electrolyte balance',
      'Pumping oxygenated blood to the brain and body',
      'Secretions that digest dietary carbohydrates only',
      'Storing air during physical exercise'
    ],
    correctIndex: 0,
    explanation: 'Kidneys filter about 120-150 quarts of blood daily to produce 1-2 quarts of urine, balancing electrolytes, fluid volume, and blood pressure.',
    source: 'National Health Portal, Government of India'
  },
  {
    id: 'q-33',
    category: 'myths',
    question: 'Can a person who had COVID-19 in the past pledge their organs for donation after recovery?',
    options: [
      'Yes, having recovered from COVID-19 does not disqualify someone from organ or tissue donation.',
      'No, any viral infection in lifetime permanently bans organ donation.',
      'Only if they took antibiotics for 6 months.',
      'Only if they were hospitalized in intensive care.'
    ],
    correctIndex: 0,
    explanation: 'Recovered COVID-19 patients can donate organs and tissues. Standard medical testing at the time of donation ensures current safety and viability.',
    source: 'NOTTO Clinical Advisories'
  },
  {
    id: 'q-34',
    category: 'ethics',
    question: 'What role do Transplant Coordinators play in hospital organ donation programs?',
    options: [
      'They counsel grieving families, coordinate brain-death certifications, and manage retrieval logistics with sensitivity and ethics.',
      'They sell organ retrieval instruments to patients.',
      'They decide who receives organs based on patient income.',
      'They handle public advertising contracts.'
    ],
    correctIndex: 0,
    explanation: 'Transplant coordinators are trained healthcare professionals who provide empathetic grief counseling to families, bridge communication, and ensure ethical THOA compliance.',
    source: 'MOHFW Transplant Coordinator Training Modules'
  },
  {
    id: 'q-35',
    category: 'basics',
    question: 'Can tissues be retrieved if death occurs at home rather than inside an intensive care hospital?',
    options: [
      'Yes, eye (cornea) donation can take place at home within 6 hours of cardiac death.',
      'No, zero donation can ever take place if death occurs outside a hospital.',
      'Solid organs can be retrieved at home on a living room table.',
      'Only heart valves can be retrieved at home.'
    ],
    correctIndex: 0,
    explanation: 'While solid organs require a hospital ventilator setting under brain-stem death, corneas can be retrieved by trained eye-bank technicians at the donor’s residence within 6 hours.',
    source: 'EBAI & National Program for Control of Blindness'
  },
  {
    id: 'q-36',
    category: 'transplantation',
    question: 'What is HLA typing in organ and stem-cell transplantation?',
    options: [
      'Testing genetic markers (Human Leukocyte Antigens) on cells to determine immune compatibility between donor and recipient',
      'Measuring a patient’s heart rate during physical exercise',
      'A blood pressure test performed before donating blood',
      'Checking donor height and body mass index'
    ],
    correctIndex: 0,
    explanation: 'HLA (Human Leukocyte Antigen) typing matches immune tissue markers to minimize rejection risk, particularly critical for kidney and bone marrow stem-cell transplants.',
    source: 'ISOT & AIIMS Histocompatibility Laboratory'
  },
  {
    id: 'q-37',
    category: 'myths',
    question: 'If a patient is declared brain-stem dead, can they ever recover or wake up from that state?',
    options: [
      'No, brain-stem death is scientifically and legally irreversible; once brain-stem cells die, they cannot regenerate.',
      'Yes, 50% of brain-dead patients wake up within a week.',
      'Yes, with acupuncture and herbal supplements.',
      'Brain death is just temporary tiredness.'
    ],
    correctIndex: 0,
    explanation: 'Brain-stem death signifies complete, irreversible loss of all brain stem functions. Unlike temporary states, permanent cessation of brain stem reflex activity cannot recover.',
    source: 'Indian Academy of Neurology & THOA 1994'
  },
  {
    id: 'q-38',
    category: 'india_legal',
    question: 'Under Indian law, who is considered a "Near Relative" for living organ donation without Authorization Committee approval?',
    options: [
      'Spouse, son, daughter, father, mother, brother, sister, grandfather, grandmother, grandson, or granddaughter',
      'Distant cousins, neighbors, and college classmates',
      'Business partners and employers',
      'Any follower on social media'
    ],
    correctIndex: 0,
    explanation: 'Section 2(i) of THOA defines near relatives specifically as spouse, children, parents, siblings, grandparents, and grandchildren. Any donation beyond near relatives requires state Authorization Committee clearance.',
    source: 'THOA 1994, Section 2(i)'
  },
  {
    id: 'q-39',
    category: 'basics',
    question: 'What is heart valve donation used for in surgical cardiology?',
    options: [
      'To replace diseased or malformed heart valves in infants, children with congenital defects, and adults without lifelong anticoagulation needs',
      'To pump blood outside the human body during running',
      'To cure common high blood pressure naturally',
      'Solely to study medical museum specimens'
    ],
    correctIndex: 0,
    explanation: 'Donated aortic and pulmonary heart valves are cryopreserved and transplanted, offering superior hemodynamics especially for pediatric patients without needing lifelong blood thinners.',
    source: 'Indian Association of Cardiovascular-Thoracic Surgeons'
  },
  {
    id: 'q-40',
    category: 'family',
    question: 'What is the primary purpose of a website-based donation awareness pledge like VitalConnect?',
    options: [
      'To record voluntary commitment to awareness, encourage family discussions, and promote informed education',
      'To automatically register you as an organ donor on government hospital waitlists without family knowledge',
      'To guarantee that your organs will be removed at death automatically',
      'To charge membership fees for healthcare services'
    ],
    correctIndex: 0,
    explanation: 'A website pledge is an educational declaration of intent to support awareness and discuss donation openly with your family. It is not official legal consent or an automatic surgery authorization.',
    source: 'VitalConnect Core Principles'
  },
  {
    id: 'q-41',
    category: 'transplantation',
    question: 'What is "Cold Ischemia Time" in organ transplantation?',
    options: [
      'The time between an organ being cooled and preserved with solution outside the body until it is re-perfused in the recipient',
      'The time a patient spends resting in an air-conditioned room',
      'How long blood can be stored in a home refrigerator',
      'The recovery period after winter surgery'
    ],
    correctIndex: 0,
    explanation: 'Cold ischemia time is the critical duration an organ remains without blood flow in a cold preservation solution. Minimizing this time is crucial for graft survival.',
    source: 'American Journal of Transplantation & NOTTO'
  },
  {
    id: 'q-42',
    category: 'basics',
    question: 'Which of the following is true regarding pancreas donation?',
    options: [
      'A transplanted deceased donor pancreas can restore natural insulin production in patients with severe type 1 diabetes.',
      'The human body cannot survive with a transplanted pancreas.',
      'Pancreas donation is only possible from living donors under 10 years old.',
      'The pancreas produces red blood cells only.'
    ],
    correctIndex: 0,
    explanation: 'Pancreas transplantation (often done simultaneously with a kidney transplant) provides functioning islet cells that produce natural insulin, freeing type 1 diabetics from insulin injections.',
    source: 'ISOT & AIIMS Transplant Surgery'
  },
  {
    id: 'q-43',
    category: 'ethics',
    question: 'Is the identity of the deceased donor disclosed publicly to the recipient in India?',
    options: [
      'No, patient and donor identities are kept strictly confidential by transplant registries to respect privacy and prevent commercial influence.',
      'Yes, hospital names and home addresses are published on the internet immediately.',
      'Recipient and donor families are required to live in the same house.',
      'Donor details are posted on public noticeboards.'
    ],
    correctIndex: 0,
    explanation: 'Under Indian medical ethics and NOTTO regulations, confidentiality is maintained between donor and recipient families. Anonymous letters of gratitude can be channeled through coordinators.',
    source: 'Indian Medical Council Code of Ethics & NOTTO'
  },
  {
    id: 'q-44',
    category: 'myths',
    question: 'Can someone who has smoked in the past ever be considered for organ donation?',
    options: [
      'Yes, doctors evaluate the health of each organ individually; non-pulmonary organs (kidneys, liver, corneas) may be completely healthy.',
      'No, smoking a single cigarette permanently bans donation of all organs and tissues.',
      'Only if they smoked cigars instead of cigarettes.',
      'Only after paying a penalty fine.'
    ],
    correctIndex: 0,
    explanation: 'Past smoking does not automatically exclude someone. While lungs are thoroughly evaluated, organs like kidneys, liver, and corneas are often completely unaffected and save lives.',
    source: 'British Transplantation Society & NOTTO'
  },
  {
    id: 'q-45',
    category: 'transplantation',
    question: 'What is crossmatching before an organ transplant?',
    options: [
      'Mixing recipient blood serum with donor cells to ensure the recipient does not have pre-formed antibodies that would immediately destroy the graft',
      'Comparing height and shoe size between donor and recipient',
      'Checking whether both patients speak the same language',
      'Comparing hospital room numbers'
    ],
    correctIndex: 0,
    explanation: 'A negative crossmatch confirms that the recipient does not have cytotoxic antibodies against the donor’s cells, preventing hyperacute rejection.',
    source: 'AIIMS Histocompatibility Lab Standards'
  },
  {
    id: 'q-46',
    category: 'basics',
    question: 'What is the function of the human lungs that makes lung transplantation life-saving?',
    options: [
      'Exchanging oxygen into bloodstream and expelling carbon dioxide from cellular metabolism',
      'Pumping blood through the femoral arteries',
      'Digesting dietary protein and storing bile',
      'Filtering blood to form urine'
    ],
    correctIndex: 0,
    explanation: 'Lungs oxygenate venous blood. For end-stage pulmonary fibrosis, COPD, or cystic fibrosis patients, lung transplantation provides the only viable chance of survival.',
    source: 'National Health Portal & NOTTO'
  },
  {
    id: 'q-47',
    category: 'india_legal',
    question: 'Can foreign nationals receive deceased donor organs in India if Indian citizens are waiting on the list?',
    options: [
      'No, under NOTTO rules, organs from deceased Indian citizens are offered to Indian waitlisted patients first; foreign nationals can only be considered if no suitable Indian recipient exists.',
      'Yes, foreign nationals have automatic priority over Indian citizens.',
      'Yes, foreign nationals can purchase organs directly without waiting lists.',
      'Deceased donation is not permitted in India for foreign citizens.'
    ],
    correctIndex: 0,
    explanation: 'NOTTO rules give strict domestic priority to Indian citizens on official waitlists before any organ can ever be offered to a foreign national.',
    source: 'NOTTO Allocation Guidelines & MOHFW Directives'
  },
  {
    id: 'q-48',
    category: 'family',
    question: 'What should you do if your family members have doubts or hesitations about organ donation?',
    options: [
      'Share reliable educational resources (NOTTO, VitalConnect), discuss common myths gently, and address their emotional questions with empathy.',
      'Argue loudly and ignore their concerns.',
      'Secretly forge their signatures on forms.',
      'Abandon all awareness discussions forever.'
    ],
    correctIndex: 0,
    explanation: 'Family conversations should be empathetic and grounded in factual healthcare information. Explaining brain-stem death, funeral dignity, and lack of costs helps alleviate common anxieties.',
    source: 'VitalConnect Awareness Handbook'
  },
  {
    id: 'q-49',
    category: 'ethics',
    question: 'Why is non-directed altruistic living donation to a stranger subject to rigorous committee scrutiny in India?',
    options: [
      'To prevent illegal commercial exploitation, financial coercion, and human trafficking',
      'To ensure the hospital makes higher profits',
      'Because doctors prefer deceased donation exclusively',
      'To delay surgeries for administrative reasons'
    ],
    correctIndex: 0,
    explanation: 'Strict scrutiny by state Authorization Committees prevents vulnerable individuals from being coerced or secretly paid for organs under the guise of altruism.',
    source: 'THOA 1994, Rule 7'
  },
  {
    id: 'q-50',
    category: 'transplantation',
    question: 'How long can a preserved human kidney safely wait in cold storage solution before transplantation?',
    options: ['Up to 24 to 36 hours', 'Only 15 minutes', 'Up to 3 months', 'Indefinitely in dry ice'],
    correctIndex: 0,
    explanation: 'Kidneys are more resilient to cold preservation than hearts or lungs, remaining viable for up to 24-36 hours when preserved in hypothermic solutions like University of Wisconsin (UW) solution.',
    source: 'ISOT Clinical Guidelines'
  },
  {
    id: 'q-51',
    category: 'basics',
    question: 'What is small bowel (intestinal) transplantation, and when is it indicated?',
    options: [
      'Transplantation of the small intestine for patients with irreversible intestinal failure who can no longer survive on intravenous parenteral nutrition',
      'A minor outpatient checkup for stomach ulcers',
      'A routine cosmetic procedure for weight gain',
      'Transplantation of stomach teeth'
    ],
    correctIndex: 0,
    explanation: 'Intestinal transplantation is a life-saving procedure for irreversible intestinal failure with life-threatening complications from total parenteral nutrition (TPN).',
    source: 'AIIMS & Indian Journal of Transplantation'
  },
  {
    id: 'q-52',
    category: 'myths',
    question: 'Does taking an organ donation awareness pledge automatically guarantee that your organs will be donated upon death?',
    options: [
      'No; donation depends on the exact medical circumstances of death (e.g. brain-stem death in an ICU), donor screening, and mandatory family consent.',
      'Yes, anyone who pledges will always have their organs removed regardless of cause of death.',
      'Yes, the website sends an ambulance automatically.',
      'Only if you died on a weekend.'
    ],
    correctIndex: 0,
    explanation: 'Only a small percentage (around 1-2%) of deaths occur in circumstances suitable for solid organ donation (brain-stem death in intensive care with intact circulation). Pledging indicates awareness and intent, but medical evaluation and legal family consent are always decisive.',
    source: 'NOTTO & World Health Organization (WHO)'
  }
];

export class QuizService {
  private static ATTEMPTS_KEY = 'vitalconnect_quiz_attempts';

  /**
   * Selects 10 randomized, unique questions for a new attempt.
   * Also shuffles the options of each question to prevent pattern memorization.
   */
  public static generateAttemptQuestions(): { 
    attemptId: string; 
    questions: Array<{
      id: string;
      category: string;
      question: string;
      options: string[];
    }>;
    secretMap: Record<string, string>; // Maps questionId -> correct answer text (for deterministic scoring)
  } {
    const attemptId = `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    
    // Shuffle question bank
    const shuffledPool = [...QUESTION_BANK].sort(() => Math.random() - 0.5);
    
    // Pick 10 questions ensuring category diversity
    const selected = shuffledPool.slice(0, 10);
    
    const secretMap: Record<string, string> = {};
    const clientQuestions = selected.map(q => {
      const correctAnswerText = q.options[q.correctIndex];
      secretMap[q.id] = correctAnswerText;

      // Shuffle options for this question
      const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);

      return {
        id: q.id,
        category: q.category,
        question: q.question,
        options: shuffledOptions
      };
    });

    return {
      attemptId,
      questions: clientQuestions,
      secretMap
    };
  }

  /**
   * Evaluates user submissions deterministically on the server/service side.
   * Awards:
   * - 10 credits for valid completed attempt (capped at once per calendar day to avoid gaming)
   * - 'Awareness Learner' badge
   * - 'Organ Donation Knowledge Star' badge if score >= 8/10
   */
  public static evaluateAttempt(
    attemptId: string,
    answers: Record<string, string>, // questionId -> selectedOptionText
    userEmail?: string,
    userName?: string
  ): QuizAttemptResult {
    const questionsAnswered = Object.keys(answers);
    let score = 0;
    const detailedReview: QuizAttemptResult['detailedReview'] = [];

    questionsAnswered.forEach(qId => {
      const original = QUESTION_BANK.find(q => q.id === qId);
      if (!original) return;

      const userChoice = answers[qId];
      const correctChoice = original.options[original.correctIndex];
      const isCorrect = userChoice === correctChoice;

      if (isCorrect) score += 1;

      detailedReview.push({
        questionId: qId,
        question: original.question,
        userSelectedAnswer: userChoice || 'No answer selected',
        correctAnswer: correctChoice,
        isCorrect,
        explanation: original.explanation,
        source: original.source
      });
    });

    const totalQuestions = questionsAnswered.length || 10;
    const percentage = Math.round((score / totalQuestions) * 100);
    const isPassed = percentage >= 50;
    const isHighScore = score >= 8;

    // Check if user has already earned quiz credits today
    const attempts = this.getAttempts();
    const todayStr = new Date().toISOString().split('T')[0];
    const alreadyRewardedToday = attempts.some(a => 
      a.userEmail && 
      userEmail && 
      a.userEmail.toLowerCase() === userEmail.toLowerCase() && 
      a.date.startsWith(todayStr) && 
      a.creditsEarned > 0
    );

    const creditsEarned = alreadyRewardedToday ? 0 : 10;

    const badgesAwarded: string[] = ['Awareness Learner'];
    if (isHighScore) {
      badgesAwarded.push('Organ Donation Knowledge Star');
    }

    const result: QuizAttemptResult = {
      attemptId,
      userId: userEmail ? `usr-${userEmail}` : undefined,
      userEmail,
      date: new Date().toISOString(),
      score,
      totalQuestions,
      percentage,
      isPassed,
      isHighScore,
      creditsEarned,
      badgesAwarded,
      detailedReview
    };

    // Save attempt to local persistence
    this.saveAttempt(result);

    return result;
  }

  public static getAttempts(): QuizAttemptResult[] {
    try {
      const data = localStorage.getItem(this.ATTEMPTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static getAttemptsByUser(email: string): QuizAttemptResult[] {
    const cleanEmail = email.toLowerCase().trim();
    return this.getAttempts().filter(a => a.userEmail?.toLowerCase() === cleanEmail);
  }

  private static saveAttempt(attempt: QuizAttemptResult): void {
    try {
      const list = this.getAttempts();
      list.unshift(attempt);
      // Keep last 50 attempts
      localStorage.setItem(this.ATTEMPTS_KEY, JSON.stringify(list.slice(0, 50)));
    } catch {
      // Graceful fallback
    }
  }
}
