import { ExamBoardOption, Paper, QuestionItem } from '../types';

export const getLast10Years = (): number[] => {
  const currentYear = Math.max(2026, new Date().getFullYear());
  const years: number[] = [];
  for (let y = currentYear; y >= currentYear - 10; y--) {
    years.push(y);
  }
  return years;
};

export const SET_NUMBERS = [1, 2, 3, 4, 5, 6, 7];

const JUNIOR_SUBJECTS = [
  { slug: 'mathematics', label: 'Mathematics' },
  { slug: 'science', label: 'Science' },
  { slug: 'social-science', label: 'Social Science' },
  { slug: 'hindi', label: 'Hindi' },
  { slug: 'english', label: 'English' },
  { slug: 'sanskrit', label: 'Sanskrit' },
];

const SECONDARY_SUBJECTS = [
  { slug: 'science', label: 'Science' },
  { slug: 'mathematics', label: 'Mathematics' },
  { slug: 'social-science', label: 'Social Science' },
  { slug: 'hindi', label: 'Hindi' },
  { slug: 'english', label: 'English' },
  { slug: 'computer-science', label: 'Computer Science' },
  { slug: 'sanskrit', label: 'Sanskrit' },
];

const SENIOR_SUBJECTS = [
  { slug: 'physics', label: 'Physics' },
  { slug: 'chemistry', label: 'Chemistry' },
  { slug: 'mathematics', label: 'Mathematics' },
  { slug: 'biology', label: 'Biology' },
  { slug: 'english', label: 'English' },
  { slug: 'hindi', label: 'Hindi' },
  { slug: 'accountancy', label: 'Accountancy' },
  { slug: 'economics', label: 'Economics' },
  { slug: 'business-studies', label: 'Business Studies' },
  { slug: 'history', label: 'History' },
  { slug: 'political-science', label: 'Political Science' },
];

const SCHOOL_CLASSES = [
  { slug: 'class-6', label: 'Class 6', subjects: JUNIOR_SUBJECTS },
  { slug: 'class-7', label: 'Class 7', subjects: JUNIOR_SUBJECTS },
  { slug: 'class-8', label: 'Class 8', subjects: JUNIOR_SUBJECTS },
  { slug: 'class-9', label: 'Class 9', subjects: SECONDARY_SUBJECTS },
  { slug: 'class-10', label: 'Class 10', subjects: SECONDARY_SUBJECTS },
  { slug: 'class-11', label: 'Class 11', subjects: SENIOR_SUBJECTS },
  { slug: 'class-12', label: 'Class 12', subjects: SENIOR_SUBJECTS },
];

export const EXAM_BOARDS: ExamBoardOption[] = [
  {
    slug: 'up-board',
    label: 'UP Board',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'cbse',
    label: 'CBSE',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'icse',
    label: 'ICSE / ISC',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'bihar-board',
    label: 'Bihar Board (BSEB)',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'mp-board',
    label: 'MP Board (MPBSE)',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'rajasthan-board',
    label: 'Rajasthan Board (RBSE)',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'state-boards',
    label: 'All State Boards',
    category: 'School Board',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 180,
    classes: SCHOOL_CLASSES,
  },
  {
    slug: 'iit-jee',
    label: 'IIT-JEE (Mains + Advanced)',
    category: 'Competitive Exam',
    defaultNegative: 1,
    defaultPositive: 4,
    defaultDuration: 180,
    classes: [
      {
        slug: 'jee-mains',
        label: 'JEE Mains (Class 11-12)',
        subjects: [
          { slug: 'physics', label: 'Physics' },
          { slug: 'chemistry', label: 'Chemistry' },
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'full-mock', label: 'Full PCM Paper' },
        ],
      },
      {
        slug: 'jee-advanced',
        label: 'JEE Advanced (Paper 1 & 2)',
        subjects: [
          { slug: 'physics', label: 'Physics' },
          { slug: 'chemistry', label: 'Chemistry' },
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'full-mock', label: 'Full PCM Paper' },
        ],
      },
    ],
  },
  {
    slug: 'neet',
    label: 'NEET UG',
    category: 'Competitive Exam',
    defaultNegative: 1,
    defaultPositive: 4,
    defaultDuration: 180,
    classes: [
      {
        slug: 'neet-ug',
        label: 'NEET UG (Medical)',
        subjects: [
          { slug: 'biology', label: 'Biology (Botany + Zoology)' },
          { slug: 'physics', label: 'Physics' },
          { slug: 'chemistry', label: 'Chemistry' },
          { slug: 'full-neet', label: 'Full PCB Paper' },
        ],
      },
    ],
  },
  {
    slug: 'cuet',
    label: 'CUET UG',
    category: 'Competitive Exam',
    defaultNegative: 1,
    defaultPositive: 5,
    defaultDuration: 180,
    classes: [
      {
        slug: 'cuet-ug',
        label: 'CUET Domain & General',
        subjects: [
          { slug: 'general-test', label: 'General Test' },
          { slug: 'english', label: 'English Language' },
          { slug: 'physics', label: 'Physics' },
          { slug: 'chemistry', label: 'Chemistry' },
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'biology', label: 'Biology' },
          { slug: 'accountancy', label: 'Accountancy' },
        ],
      },
    ],
  },
  {
    slug: 'nda',
    label: 'NDA & NA',
    category: 'Competitive Exam',
    defaultNegative: 0.83,
    defaultPositive: 2.5,
    defaultDuration: 150,
    classes: [
      {
        slug: 'nda-paper-1',
        label: 'NDA Paper 1 & GAT',
        subjects: [
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'gat', label: 'General Ability Test (GAT)' },
        ],
      },
    ],
  },
  {
    slug: 'ssc-cgl',
    label: 'SSC CGL',
    category: 'Competitive Exam',
    defaultNegative: 0.5,
    defaultPositive: 2,
    defaultDuration: 180,
    classes: [
      {
        slug: 'tier-1',
        label: 'Tier-1 & Tier-2',
        subjects: [
          { slug: 'quantitative-aptitude', label: 'Quantitative Aptitude' },
          { slug: 'reasoning', label: 'General Intelligence & Reasoning' },
          { slug: 'english', label: 'English Comprehension' },
          { slug: 'general-awareness', label: 'General Awareness' },
          { slug: 'full-paper', label: 'Full Combined Paper' },
        ],
      },
    ],
  },
  {
    slug: 'ssc-chsl',
    label: 'SSC CHSL',
    category: 'Competitive Exam',
    defaultNegative: 0.5,
    defaultPositive: 2,
    defaultDuration: 180,
    classes: [
      {
        slug: 'tier-1',
        label: 'Tier-1 (10+2 Level)',
        subjects: [
          { slug: 'quantitative-aptitude', label: 'Quantitative Aptitude' },
          { slug: 'reasoning', label: 'General Intelligence' },
          { slug: 'english', label: 'English Language' },
          { slug: 'general-awareness', label: 'General Awareness' },
        ],
      },
    ],
  },
  {
    slug: 'ssc-mts',
    label: 'SSC MTS',
    category: 'Competitive Exam',
    defaultNegative: 0.5,
    defaultPositive: 3,
    defaultDuration: 90,
    classes: [
      {
        slug: 'cbt',
        label: 'CBT Exam',
        subjects: [
          { slug: 'numerical-ability', label: 'Numerical & Mathematical Ability' },
          { slug: 'reasoning', label: 'Reasoning Ability' },
          { slug: 'general-awareness', label: 'General Awareness' },
          { slug: 'english', label: 'English Language' },
        ],
      },
    ],
  },
  {
    slug: 'upsc',
    label: 'UPSC CSE',
    category: 'Competitive Exam',
    defaultNegative: 0.33,
    defaultPositive: 2,
    defaultDuration: 180,
    classes: [
      {
        slug: 'prelims',
        label: 'Prelims (GS & CSAT)',
        subjects: [
          { slug: 'gs-1', label: 'General Studies Paper 1' },
          { slug: 'csat', label: 'CSAT Paper 2' },
        ],
      },
    ],
  },
  {
    slug: 'pcs',
    label: 'State PCS (UPPSC / BPSC)',
    category: 'Competitive Exam',
    defaultNegative: 0.33,
    defaultPositive: 1.33,
    defaultDuration: 180,
    classes: [
      {
        slug: 'prelims',
        label: 'PCS Prelims',
        subjects: [
          { slug: 'gs-1', label: 'General Studies Paper 1' },
          { slug: 'csat', label: 'CSAT Paper 2' },
        ],
      },
    ],
  },
  {
    slug: 'up-police',
    label: 'UP Police Constable / SI',
    category: 'Competitive Exam',
    defaultNegative: 0.5,
    defaultPositive: 2,
    defaultDuration: 120,
    classes: [
      {
        slug: 'constable-si',
        label: 'Written Exam',
        subjects: [
          { slug: 'general-hindi', label: 'General Hindi' },
          { slug: 'general-knowledge', label: 'General Knowledge' },
          { slug: 'numerical-mental', label: 'Numerical & Mental Ability' },
          { slug: 'reasoning', label: 'Mental Aptitude & Reasoning' },
        ],
      },
    ],
  },
  {
    slug: 'railway',
    label: 'Railway (RRB NTPC / Group D)',
    category: 'Competitive Exam',
    defaultNegative: 0.33,
    defaultPositive: 1,
    defaultDuration: 90,
    classes: [
      {
        slug: 'cbt-1',
        label: 'RRB CBT Stage 1',
        subjects: [
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'reasoning', label: 'General Intelligence & Reasoning' },
          { slug: 'general-awareness', label: 'General Awareness & Science' },
        ],
      },
    ],
  },
  {
    slug: 'banking',
    label: 'Banking (IBPS / SBI PO & Clerk)',
    category: 'Competitive Exam',
    defaultNegative: 0.25,
    defaultPositive: 1,
    defaultDuration: 60,
    classes: [
      {
        slug: 'prelims',
        label: 'Prelims & Mains',
        subjects: [
          { slug: 'quantitative-aptitude', label: 'Quantitative Aptitude' },
          { slug: 'reasoning', label: 'Reasoning Ability' },
          { slug: 'english', label: 'English Language' },
          { slug: 'banking-awareness', label: 'Banking & Financial Awareness' },
        ],
      },
    ],
  },
  {
    slug: 'ctet',
    label: 'CTET (Paper 1 & 2)',
    category: 'Competitive Exam',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 150,
    classes: [
      {
        slug: 'paper-1',
        label: 'Paper 1 (Class 1-5)',
        subjects: [
          { slug: 'cdp', label: 'Child Development & Pedagogy' },
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'evs', label: 'Environmental Studies' },
          { slug: 'hindi', label: 'Hindi Language' },
        ],
      },
      {
        slug: 'paper-2',
        label: 'Paper 2 (Class 6-8)',
        subjects: [
          { slug: 'cdp', label: 'Child Development & Pedagogy' },
          { slug: 'math-science', label: 'Mathematics & Science' },
          { slug: 'social-studies', label: 'Social Studies' },
        ],
      },
    ],
  },
  {
    slug: 'uptet',
    label: 'UPTET (Primary & Junior)',
    category: 'Competitive Exam',
    defaultNegative: 0,
    defaultPositive: 1,
    defaultDuration: 150,
    classes: [
      {
        slug: 'primary',
        label: 'Primary Level',
        subjects: [
          { slug: 'cdp', label: 'Child Development & Pedagogy' },
          { slug: 'hindi', label: 'Hindi' },
          { slug: 'mathematics', label: 'Mathematics' },
          { slug: 'evs', label: 'Environmental Studies' },
        ],
      },
    ],
  },
];

export const makePaperId = (
  board: string,
  classLevel: string,
  subject: string,
  year: number,
  setNo: number
): string => `${board}_${classLevel}_${subject}_${year}_set-${setNo}`.replace(/[^a-zA-Z0-9_-]/g, '-');

export const makeSeoPath = (
  board: string,
  classLevel: string,
  subject: string,
  year: number,
  setNo: number
): string => `/${board}/${classLevel}/${subject}/${year}/set-${setNo}`;

const CIRCUIT_IMG = '/src/assets/images/question_circuit_diagram_1796126555144.jpg';
const GEOMETRY_IMG = '/src/assets/images/question_geometry_diagram_1796126555816.jpg';
const BIOLOGY_IMG = '/src/assets/images/question_biology_diagram_1796126557237.jpg';

const SAMPLE_SCIENCE_QUESTIONS: QuestionItem[] = [
  {
    qNo: 1,
    type: 'mcq',
    questionTextHi: 'चित्र में दिखाए गए विद्युत परिपथ में R1 = 10 Ω, R2 = 20 Ω तथा R3 = 30 Ω हैं और बैटरी 12 V की है। परिपथ का कुल तुल्य प्रतिरोध (Equivalent Resistance) कितना होगा?',
    questionTextEn: 'In the electric circuit shown in the diagram, R1 = 10 Ω, R2 = 20 Ω, and R3 = 30 Ω connected to a 12 V battery. What is the total equivalent resistance of the combination?',
    optionA: '8.33 Ω',
    optionB: '60 Ω',
    optionC: '15 Ω',
    optionD: '25 Ω',
    correctAnswer: 'A',
    explanationHi: 'यहाँ R2 (20 Ω) और R3 (30 Ω) श्रेणीक्रम में हैं, अतः उनका तुल्य प्रतिरोध = 20 + 30 = 50 Ω। अब 50 Ω और R1 (10 Ω) समानांतर क्रम में हैं: 1/R = 1/10 + 1/50 = 6/50 ⇒ R = 50/6 = 8.33 Ω।',
    explanationEn: 'Here R2 (20 Ω) and R3 (30 Ω) are in series, giving 20 + 30 = 50 Ω. This 50 Ω branch is in parallel with R1 (10 Ω): 1/Req = 1/10 + 1/50 = 6/50, so Req = 50/6 = 8.33 Ω.',
    questionPicUrl: CIRCUIT_IMG,
    solutionPicUrl: CIRCUIT_IMG,
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 2,
    type: 'mcq',
    questionTextHi: 'मानव नेत्र के किस भाग पर किसी वस्तु का प्रतिबिंब बनता है?',
    questionTextEn: 'On which part of the human eye is the image of an object formed?',
    optionA: 'कॉर्निया (Cornea)',
    optionB: 'आइरिस (Iris)',
    optionC: 'रेटिना / दृष्टिपटल (Retina)',
    optionD: 'पुतली (Pupil)',
    correctAnswer: 'C',
    explanationHi: 'मानव नेत्र का लेंस प्रकाश किरणों को रेटिना (दृष्टिपटल) पर फोकस करता है, जहाँ वास्तविक और उल्टा प्रतिबिंब बनता है।',
    explanationEn: 'The eye lens focuses incoming light rays onto the retina, where a real and inverted image of the object is formed.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 3,
    type: 'mcq',
    questionTextHi: 'दिए गए पत्ती के अनुप्रस्थ काट (Cross-Section) चित्र में जल और खनिज लवणों का परिवहन किस ऊतक द्वारा होता है?',
    questionTextEn: 'In the given cross-section diagram of a plant leaf, which vascular tissue transports water and dissolved minerals?',
    optionA: 'फ्लोएम (Phloem)',
    optionB: 'जाइलम (Xylem)',
    optionC: 'रंध्र (Stomata)',
    optionD: 'क्यूटिकल (Cuticle)',
    correctAnswer: 'B',
    explanationHi: 'जाइलम (Xylem) जड़ों से जल एवं खनिज लवणों को पत्तियों तक पहुँचाता है, जबकि फ्लोएम भोजन (शर्करा) का परिवहन करता है।',
    explanationEn: 'Xylem transports water and mineral salts from roots to leaves, whereas phloem transports synthesized sugars.',
    questionPicUrl: BIOLOGY_IMG,
    solutionPicUrl: BIOLOGY_IMG,
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 4,
    type: 'mcq',
    questionTextHi: 'शुद्ध जल का pH मान कितना होता है?',
    questionTextEn: 'What is the pH value of pure distilled water at 25°C?',
    optionA: '0',
    optionB: '1',
    optionC: '7',
    optionD: '14',
    correctAnswer: 'C',
    explanationHi: 'शुद्ध जल उदासीन (Neutral) होता है, इसलिए 25°C पर इसका pH मान 7 होता है।',
    explanationEn: 'Pure water is neutral (neither acidic nor basic), so its pH value at 25°C is exactly 7.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 5,
    type: 'mcq',
    questionTextHi: 'धावन सोडा (Washing Soda) का रासायनिक सूत्र क्या है?',
    questionTextEn: 'What is the chemical formula of Washing Soda?',
    optionA: 'NaHCO3',
    optionB: 'Na2CO3·10H2O',
    optionC: 'CaOCl2',
    optionD: 'NaOH',
    correctAnswer: 'B',
    explanationHi: 'धावन सोडा सोडियम कार्बोनेट डेकाहाइड्रेट होता है, जिसका सूत्र Na2CO3·10H2O है। NaHCO3 बेकिंग सोडा का सूत्र है।',
    explanationEn: 'Washing soda is sodium carbonate decahydrate with formula Na2CO3·10H2O, whereas NaHCO3 is baking soda.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 6,
    type: 'descriptive',
    questionTextHi: 'ओम का नियम (Ohm’s Law) लिखिए तथा प्रतिरोध को प्रभावित करने वाले कारकों का वर्णन कीजिए। (अपना उत्तर लिखें या उत्तर पुस्तिका अपलोड करें)',
    questionTextEn: 'State Ohm’s Law and explain the factors on which the electrical resistance of a conductor depends. (Write or upload your answer sheet)',
    optionA: 'V = I × R का कथन व सत्यापन',
    optionB: 'लंबाई (L) के अनुक्रमानुपाती',
    optionC: 'अनुप्रस्थ काट क्षेत्रफल (A) के व्युत्क्रमानुपाती',
    optionD: 'पदार्थ की प्रकृति व तापमान पर निर्भरता',
    correctAnswer: 'A',
    explanationHi: 'नियत ताप पर किसी चालक के सिरों के बीच विभवांतर (V) उसमें प्रवाहित धारा (I) के अनुक्रमानुपाती होता है (V = IR)। प्रतिरोध R = ρL/A लंबाई, क्षेत्रफल, पदार्थ की प्रकृति व ताप पर निर्भर करता है।',
    explanationEn: 'At constant temperature, potential difference V across a metallic conductor is directly proportional to current I (V = IR). Resistance R = ρL/A depends on length, cross-sectional area, material resistivity, and temperature.',
    marks: 4,
    negativeMarks: 0,
    language: 'Both',
  },
];

const SAMPLE_MATH_QUESTIONS: QuestionItem[] = [
  {
    qNo: 1,
    type: 'mcq',
    questionTextHi: 'संलग्न चित्र में केंद्र O वाले वृत्त पर बाह्य बिंदु P से दो स्पर्श रेखाएँ PA और PB खींची गई हैं। यदि ∠APB = 70° है, तो ∠AOB का मान क्या होगा?',
    questionTextEn: 'In the given figure, PA and PB are two tangents drawn from an external point P to a circle with centre O. If ∠APB = 70°, find ∠AOB.',
    optionA: '110°',
    optionB: '90°',
    optionC: '70°',
    optionD: '140°',
    correctAnswer: 'A',
    explanationHi: 'चतुर्भुज OAPB में ∠OAP = ∠OBP = 90° (स्पर्श रेखा और त्रिज्या के बीच कोण)। अतः ∠AOB + ∠APB = 180° ⇒ ∠AOB = 180° - 70° = 110°।',
    explanationEn: 'In quadrilateral OAPB, ∠OAP = ∠OBP = 90° (radius is perpendicular to tangent). Therefore, ∠AOB = 180° - ∠APB = 180° - 70° = 110°.',
    questionPicUrl: GEOMETRY_IMG,
    solutionPicUrl: GEOMETRY_IMG,
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 2,
    type: 'mcq',
    questionTextHi: 'द्विघात समीकरण 2x² - 4x + 3 = 0 का विविक्तकर (Discriminant) क्या होगा?',
    questionTextEn: 'What is the discriminant of the quadratic equation 2x² - 4x + 3 = 0?',
    optionA: '8',
    optionB: '-8',
    optionC: '40',
    optionD: '-40',
    correctAnswer: 'B',
    explanationHi: 'यहाँ a = 2, b = -4, c = 3। विविक्तकर D = b² - 4ac = (-4)² - 4(2)(3) = 16 - 24 = -8।',
    explanationEn: 'Comparing with ax² + bx + c = 0, we have a = 2, b = -4, c = 3. Discriminant D = b² - 4ac = 16 - 24 = -8.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 3,
    type: 'mcq',
    questionTextHi: 'यदि sin A = 3/5 हो, तो cos A का मान क्या होगा?',
    questionTextEn: 'If sin A = 3/5, what is the value of cos A (for acute angle A)?',
    optionA: '4/5',
    optionB: '3/4',
    optionC: '5/4',
    optionD: '5/3',
    correctAnswer: 'A',
    explanationHi: 'सर्वसमिका cos A = √(1 - sin²A) = √(1 - 9/25) = √(16/25) = 4/5।',
    explanationEn: 'Using identity cos²A = 1 - sin²A = 1 - 9/25 = 16/25, hence cos A = 4/5.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 4,
    type: 'mcq',
    questionTextHi: 'दो समरूप त्रिभुजों की भुजाओं का अनुपात 4 : 9 है। उनके क्षेत्रफलों का अनुपात होगा:',
    questionTextEn: 'The ratio of corresponding sides of two similar triangles is 4 : 9. What is the ratio of their areas?',
    optionA: '2 : 3',
    optionB: '4 : 9',
    optionC: '16 : 81',
    optionD: '81 : 16',
    correctAnswer: 'C',
    explanationHi: 'दो समरूप त्रिभुजों के क्षेत्रफलों का अनुपात उनकी संगत भुजाओं के वर्गों के अनुपात के बराबर होता है = (4/9)² = 16 : 81।',
    explanationEn: 'The ratio of areas of two similar triangles equals the square of the ratio of their corresponding sides = 4² : 9² = 16 : 81.',
    marks: 1,
    negativeMarks: 0,
    language: 'Both',
  },
  {
    qNo: 5,
    type: 'descriptive',
    questionTextHi: 'सिद्ध कीजिए कि √5 एक अपरिमेय संख्या है। (अपना हल उत्तर पुस्तिका अपलोड द्वारा भेजें)',
    questionTextEn: 'Prove that √5 is an irrational number. (Write or upload your step-by-step proof)',
    optionA: 'विरोधाभास विधि (Proof by Contradiction)',
    optionB: 'p/q सह-अभाज्य पूर्णांक मानकर',
    optionC: '5 द्वारा विभाज्यता सिद्ध करके',
    optionD: 'निष्कर्ष: √5 अपरिमेय है',
    correctAnswer: 'A',
    explanationHi: 'माना √5 = p/q एक परिमेय संख्या है जहाँ p, q सह-अभाज्य पूर्णांक हैं। वर्ग करने पर 5q² = p² ⇒ p और q दोनों 5 से विभाज्य हैं, जो विरोधाभास है। अतः √5 अपरिमेय है।',
    explanationEn: 'Assume √5 = p/q in lowest terms. Squaring gives p² = 5q², so 5 divides both p and q, contradicting coprimality. Hence √5 is irrational.',
    marks: 4,
    negativeMarks: 0,
    language: 'Both',
  },
];

const SAMPLE_COMPETITIVE_QUESTIONS = (boardSlug: string, neg: number, pos: number): QuestionItem[] => [
  {
    qNo: 1,
    type: 'mcq',
    questionTextHi: `${boardSlug.toUpperCase()} अभ्यास प्रश्न 1: यदि 12V स्रोत से जुड़े परिपथ में R1 = 10 Ω और (R2=20 Ω + R3=30 Ω) समानांतर में जुड़े हों, तो अमीटर (A) द्वारा पढ़ी जाने वाली कुल धारा कितनी होगी?`,
    questionTextEn: `If a 12V battery supplies current to R1 = 10 Ω in parallel with series resistors R2 = 20 Ω and R3 = 30 Ω, what current does ammeter A read?`,
    optionA: '1.44 A',
    optionB: '0.20 A',
    optionC: '1.20 A',
    optionD: '2.40 A',
    correctAnswer: 'A',
    explanationHi: 'तुल्य प्रतिरोध Req = 50/6 Ω है। अतः कुल धारा I = V / Req = 12 / (50/6) = 72/50 = 1.44 A।',
    explanationEn: 'Equivalent resistance Req = 50/6 Ω. Total current I = V / Req = 12 × 6 / 50 = 1.44 A.',
    questionPicUrl: CIRCUIT_IMG,
    solutionPicUrl: CIRCUIT_IMG,
    marks: pos,
    negativeMarks: neg,
    language: 'Both',
  },
  {
    qNo: 2,
    type: 'mcq',
    questionTextHi: 'रंध्रों (Stomata) के खुलने और बंद होने की क्रिया किसके द्वारा नियंत्रित होती है?',
    questionTextEn: 'The opening and closing of stomatal pores in plant leaves is regulated by:',
    optionA: 'जाइलम वाहिकाएँ (Xylem vessels)',
    optionB: 'द्वार कोशिकाएँ (Guard cells)',
    optionC: 'पैलीसेड मीसोफिल (Palisade mesophyll)',
    optionD: 'क्यूटिकल (Cuticle)',
    correctAnswer: 'B',
    explanationHi: 'द्वार कोशिकाओं (Guard cells) में स्फीति दाब (Turgor pressure) बदलने से रंध्र खुलते और बंद होते हैं।',
    explanationEn: 'Changes in turgor pressure within the bean-shaped Guard cells control the opening and closing of the stomatal pore.',
    questionPicUrl: BIOLOGY_IMG,
    solutionPicUrl: BIOLOGY_IMG,
    marks: pos,
    negativeMarks: neg,
    language: 'Both',
  },
  {
    qNo: 3,
    type: 'mcq',
    questionTextHi: 'यदि वृत्त के बाह्य बिंदु P से खींची गई दो स्पर्श रेखाएँ PA और PB परस्पर 60° कोण पर झुकी हों और त्रिज्या OA = 6 सेमी हो, तो स्पर्श रेखा PA की लंबाई कितनी होगी?',
    questionTextEn: 'If two tangents PA and PB from external point P to a circle of radius 6 cm are inclined at 60° to each other, what is the length of PA?',
    optionA: '6√3 cm',
    optionB: '6 cm',
    optionC: '3√3 cm',
    optionD: '12 cm',
    correctAnswer: 'A',
    explanationHi: 'समकोण ΔOAP में ∠APO = 60°/2 = 30°। अतः tan 30° = OA / PA ⇒ 1/√3 = 6 / PA ⇒ PA = 6√3 cm।',
    explanationEn: 'In right triangle OAP, ∠APO = 30°. Thus tan 30° = OA / PA ⇒ PA = 6 / (1/√3) = 6√3 cm.',
    questionPicUrl: GEOMETRY_IMG,
    solutionPicUrl: GEOMETRY_IMG,
    marks: pos,
    negativeMarks: neg,
    language: 'Both',
  },
  {
    qNo: 4,
    type: 'mcq',
    questionTextHi: 'भारत के संविधान का कौन-सा अनुच्छेद अस्पृश्यता (Untouchability) का अंत करता है?',
    questionTextEn: 'Which Article of the Indian Constitution abolishes Untouchability?',
    optionA: 'अनुच्छेद 14 (Article 14)',
    optionB: 'अनुच्छेद 17 (Article 17)',
    optionC: 'अनुच्छेद 19 (Article 19)',
    optionD: 'अनुच्छेद 21 (Article 21)',
    correctAnswer: 'B',
    explanationHi: 'भारतीय संविधान का अनुच्छेद 17 अस्पृश्यता को समाप्त करता है और किसी भी रूप में इसके आचरण को निषिद्ध करता है।',
    explanationEn: 'Article 17 of the Indian Constitution abolishes untouchability and forbids its practice in any form.',
    marks: pos,
    negativeMarks: neg,
    language: 'Both',
  },
  {
    qNo: 5,
    type: 'mcq',
    questionTextHi: 'यदि x + 1/x = 5 हो, तो x² + 1/x² का मान क्या होगा?',
    questionTextEn: 'If x + 1/x = 5, find the value of x² + 1/x².',
    optionA: '25',
    optionB: '27',
    optionC: '23',
    optionD: '21',
    correctAnswer: 'C',
    explanationHi: 'दोनों पक्षों का वर्ग करने पर x² + 1/x² + 2 = 25 ⇒ x² + 1/x² = 23।',
    explanationEn: 'Squaring both sides gives x² + 1/x² + 2 = 25, so x² + 1/x² = 23.',
    marks: pos,
    negativeMarks: neg,
    language: 'Both',
  },
];

function rotateQuestionsForSet(questions: QuestionItem[], setNo: number): QuestionItem[] {
  if (setNo === 1) return questions;
  const shift = (setNo - 1) % questions.length;
  const rotated = [...questions.slice(shift), ...questions.slice(0, shift)];
  return rotated.map((q, idx) => ({
    ...q,
    qNo: idx + 1,
  }));
}

export function buildStarterPaper(
  boardSlug: string,
  classSlug: string,
  subjectSlug: string,
  year: number,
  setNo: number,
  customNegative?: number,
  customDuration?: number
): Paper {
  const boardObj = EXAM_BOARDS.find((b) => b.slug === boardSlug) || EXAM_BOARDS[0];
  const classObj = boardObj.classes.find((c) => c.slug === classSlug) || boardObj.classes[0];
  const subjectObj = classObj.subjects.find((s) => s.slug === subjectSlug) || classObj.subjects[0];

  const neg = customNegative ?? boardObj.defaultNegative;
  const pos = boardObj.defaultPositive;
  const duration = customDuration ?? boardObj.defaultDuration;

  let baseQuestions: QuestionItem[];
  if (boardObj.category === 'Competitive Exam') {
    baseQuestions = SAMPLE_COMPETITIVE_QUESTIONS(boardObj.slug, neg, pos);
  } else if (subjectObj.slug.includes('math')) {
    baseQuestions = SAMPLE_MATH_QUESTIONS.map((q) => ({ ...q, negativeMarks: neg }));
  } else {
    baseQuestions = SAMPLE_SCIENCE_QUESTIONS.map((q) => ({ ...q, negativeMarks: neg }));
  }

  const questions = rotateQuestionsForSet(baseQuestions, setNo);
  const totalMarks = questions.reduce((acc, q) => acc + q.marks, 0);
  // Make Set 1-4 FREE and Set 5-7 PAID (₹9 / ₹19) by default so Free & Paid badges are clearly demonstrable
  const isFree = setNo <= 4;
  const price = isFree ? 0 : setNo === 5 ? 9 : setNo === 6 ? 19 : 29;

  return {
    id: makePaperId(boardObj.slug, classObj.slug, subjectObj.slug, year, setNo),
    board: boardObj.slug,
    boardLabel: boardObj.label,
    classLevel: classObj.slug,
    classLabel: classObj.label,
    subject: subjectObj.slug,
    subjectLabel: subjectObj.label,
    year,
    setNo,
    title: `${boardObj.label} ${classObj.label} ${subjectObj.label} ${year} Set ${setNo}`,
    language: 'both',
    status: 'published',
    isFree,
    price,
    showAnswerKey: true,
    durationMinutes: duration,
    negativeMarking: neg,
    instructions: `All questions are based on the ${boardObj.label} ${year} exam pattern. Time allowed: ${Math.floor(
      duration / 60
    )} Hours ${duration % 60 > 0 ? `${duration % 60} Minutes` : ''}. ${
      neg > 0 ? `Negative marking: -${neg} mark per wrong MCQ.` : 'No negative marking for this exam.'
    }`,
    questions,
    questionCount: questions.length,
    totalMarks,
    createdBy: 'system',
    isStarter: true,
  };
}

export const FEATURED_PAPER_SHORTCUTS = [
  { board: 'up-board', classLevel: 'class-10', subject: 'science', year: 2024, setNo: 1, tag: 'Most Practiced' },
  { board: 'cbse', classLevel: 'class-10', subject: 'mathematics', year: 2025, setNo: 1, tag: 'Board Special' },
  { board: 'neet', classLevel: 'neet-ug', subject: 'biology', year: 2025, setNo: 1, tag: 'Medical' },
  { board: 'iit-jee', classLevel: 'jee-mains', subject: 'physics', year: 2025, setNo: 1, tag: 'Engineering' },
  { board: 'ssc-cgl', classLevel: 'tier-1', subject: 'quantitative-aptitude', year: 2025, setNo: 1, tag: 'Govt Exam' },
  { board: 'upsc', classLevel: 'prelims', subject: 'gs-1', year: 2025, setNo: 1, tag: 'Civil Services' },
];
