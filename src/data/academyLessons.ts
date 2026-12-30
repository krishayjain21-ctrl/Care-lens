import type { AcademyLesson, DubaiZoneKey } from "@/src/types/careLens";

export const ACADEMY_LESSONS: AcademyLesson[] = [
  {
    id: "thermoregulation",
    number: "01",
    category: "Body Systems",
    title: "How Your Body Regulates Heat and Hydration",
    summary:
      "Understand sweating, blood vessel dilation, electrolyte balance, and why hot humid air changes how quickly your body cools down.",
    readTime: "4 min read",
    bodySystem: "Circulatory & Skin",
    keyConcepts: [
      {
        term: "Thermoregulation",
        explanation: "The brain's system (controlled by the hypothalamus) for keeping internal body temperature around 37°C.",
      },
      {
        term: "Evaporative Cooling",
        explanation: "When sweat turns from liquid into vapor on your skin, it pulls heat energy away from your body.",
      },
      {
        term: "Electrolytes",
        explanation: "Essential minerals like sodium and potassium that help nerves fire and muscles stay hydrated.",
      },
    ],
    content: [
      "Your body runs best inside a narrow internal temperature window. When outdoor heat or physical activity warms your core, the hypothalamus signals blood vessels near your skin to widen so warm blood moves closer to the surface.",
      "Sweat glands then release water and small amounts of salt onto the skin. In dry air, sweat evaporates quickly and cools you efficiently. In high humidity—common near coastal shorelines—air already holds substantial moisture, so sweat evaporates more slowly and cooling becomes less efficient.",
      "Because fluid and minerals leave together in sweat, gradual hydration throughout the day supports circulation, focus, and steady energy better than waiting until you feel strongly thirsty.",
    ],
    dubaiNote:
      "Near the Arabian Gulf coast during late summer, humidity raises how warm the air feels compared to the thermometer reading alone. Planning outdoor walks early in the morning or after sunset helps reduce heat strain.",
    whenToSeekCare:
      "Confusion, hot dry skin or profuse sweating with dizziness, vomiting, fainting, or a rapid pounding heartbeat after heat exposure require urgent medical attention (call 998 in the UAE).",
    quiz: {
      question: "Why does high humidity make warm weather feel harder to tolerate?",
      options: [
        "It stops your lungs from breathing oxygen completely",
        "Moisture-rich air slows down sweat evaporation, reducing cooling",
        "Humidity lowers your internal body temperature too quickly",
      ],
      correctIndex: 1,
      explanation:
        "Sweat cools your body primarily as it evaporates off the skin. When the air is already humid, evaporation slows down.",
    },
  },
  {
    id: "skin-barrier",
    number: "02",
    category: "Body Systems",
    title: "The Skin Barrier & Understanding Visible Changes",
    summary:
      "Learn why skin reacts with redness, dryness, or swelling—and why a photograph alone cannot confirm a medical cause.",
    readTime: "4 min read",
    bodySystem: "Skin & Immune",
    keyConcepts: [
      {
        term: "Inflammation",
        explanation: "Your immune system's protective response that brings extra blood and repair cells to an area, often causing redness or warmth.",
      },
      {
        term: "Skin Barrier",
        explanation: "The outermost protective layer of skin cells and lipids that keeps moisture in and irritants out.",
      },
      {
        term: "UV Radiation",
        explanation: "Invisible energy from sunlight that can irritate skin cells and accelerate dryness or sunburn even on hazy days.",
      },
    ],
    content: [
      "Skin is your largest organ. Its outer layer behaves like a brick wall—flat cells held together by natural oils—protecting deeper tissues from friction, dust, ultraviolet rays, and microbes.",
      "When something irritates or injures that wall, nearby blood vessels widen and fluid shifts slightly into the surrounding tissue. That biological process causes the familiar visible signs of redness, mild swelling, or itching.",
      "Many completely different skin conditions share very similar outward colors and textures in photos. Lighting, phone cameras, and skin tone all affect appearance, which is why trained clinicians examine texture, warmth, borders, and medical history in person.",
    ],
    dubaiNote:
      "Bright sunlight reflecting off light-colored stone, beaches, and water increases UV exposure even under shade umbrellas. Gentle broad-spectrum protection and avoiding peak midday glare help protect the skin barrier.",
    whenToSeekCare:
      "Seek prompt professional evaluation for rapidly spreading redness, worsening warmth or severe pain, blistering over a large area, fever alongside a rash, or facial/lip swelling affecting breathing.",
    quiz: {
      question: "Why can't a smartphone photograph confirm a skin diagnosis?",
      options: [
        "Many different conditions look similar, and photos lack texture, warmth, and full history",
        "Phone cameras cannot capture any shades of redness",
        "Skin conditions never change over time",
      ],
      correctIndex: 0,
      explanation:
        "Cameras flatten texture and distort color under different lights; clinicians rely on physical examination and context.",
    },
  },
  {
    id: "respiratory-dust",
    number: "03",
    category: "Prevention",
    title: "Airways, Breathing, and Dusty Air",
    summary:
      "Explore how your nose and airways filter fine dust particles and why indoor air comfort matters.",
    readTime: "3 min read",
    bodySystem: "Respiratory",
    keyConcepts: [
      {
        term: "Cilia",
        explanation: "Microscopic hair-like sweeps lining your airways that gently move trapped dust and mucus upward.",
      },
      {
        term: "Particulate Matter (PM)",
        explanation: "Tiny floating dust or smoke particles measured by size; smaller particles travel deeper into airways.",
      },
      {
        term: "Airway Irritation",
        explanation: "Temporary sensitivity of the throat or breathing tubes that can trigger coughing or sneezing.",
      },
    ],
    content: [
      "Every breath passes through natural filters in your nose and upper throat. Tiny hairs, moist lining, and sweeping cilia trap dust before air reaches the delicate air sacs inside your lungs.",
      "During windy desert periods or sudden transitions from hot outdoor air into very dry air-conditioned rooms, the airway lining can dry out or feel scratchy, prompting a protective cough or stuffiness.",
      "Staying hydrated helps keep that protective airway moisture layer working smoothly, while checking official local air-quality guidance helps people with respiratory sensitivities plan outdoor exercise.",
    ],
    dubaiNote:
      "When hazy or dusty conditions appear around desert interiors or city construction corridors, keeping windows closed, replacing AC filters routinely, and shifting vigorous outdoor runs indoors are practical low-risk habits.",
    whenToSeekCare:
      "Sudden shortness of breath, difficulty speaking in full sentences, bluish lips, chest tightness, or wheezing that does not settle require urgent medical evaluation.",
    quiz: {
      question: "What is the role of cilia inside your breathing passages?",
      options: [
        "They pump blood directly into the throat",
        "They sweep trapped dust and mucus out of the airways",
        "They measure outdoor air temperature",
      ],
      correctIndex: 1,
      explanation:
        "Cilia act like tiny coordinated brooms keeping airways clean by moving trapped particles away from the lungs.",
    },
  },
  {
    id: "reliable-health-info",
    number: "04",
    category: "Health Literacy",
    title: "How to Spot Reliable Health Information",
    summary:
      "A practical checklist for separating trustworthy medical guidance from viral myths and unsupported claims.",
    readTime: "3 min read",
    bodySystem: "General Wellness",
    keyConcepts: [
      {
        term: "Evidence-Based",
        explanation: "Guidance grounded in carefully reviewed scientific studies rather than personal stories or rumors.",
      },
      {
        term: "Primary Health Authority",
        explanation: "Recognised public-health institutions such as the World Health Organization (WHO) or official national health ministries.",
      },
      {
        term: "Red Flag Claims",
        explanation: "Promises of 'miracle cures,' 'instant results,' or instructions to stop prescribed doctor care.",
      },
    ],
    content: [
      "Online health advice spreads quickly, especially when written with confident headlines. Reliable health information usually sounds measured: it explains what is known, states uncertainty honestly, and notes when individual medical assessment is needed.",
      "Look for three quick signals: Who wrote or reviewed it (a recognised health authority or licensed clinician)? When was it updated? And does it encourage safe partnership with your healthcare team rather than extreme or secret remedies?",
      "AI tools—including Care Lens—are helpful for organizing questions, learning biology, and preparing for a doctor visit, but they cannot physically examine you or verify laboratory results.",
    ],
    dubaiNote:
      "For official local public-health updates in Dubai and the UAE, residents rely on recognised sources such as the Dubai Health Authority (DHA), UAE Ministry of Health and Prevention (MoHAP), and the World Health Organization (WHO).",
    whenToSeekCare:
      "Whenever online information conflicts with instructions given by your own doctor or pharmacist, consult a qualified professional before making changes.",
    quiz: {
      question: "Which statement is a strong signal of unreliable health advice?",
      options: [
        "It mentions limitations and suggests speaking with a clinician if symptoms persist",
        "It promises a guaranteed overnight cure using a secret home mixture",
        "It cites recognised public-health authorities clearly",
      ],
      correctIndex: 1,
      explanation:
        "Guaranteed miracle cures or advising people to ignore professional care are classic warning signs of misleading information.",
    },
  },
  {
    id: "emergency-readiness",
    number: "05",
    category: "Emergency Readiness",
    title: "Knowing When to Seek Urgent Medical Help",
    summary:
      "Learn common warning signs that mean you should skip searching online and contact emergency services immediately.",
    readTime: "3 min read",
    bodySystem: "Emergency Awareness",
    keyConcepts: [
      {
        term: "Warning Signs (Red Flags)",
        explanation: "Symptoms indicating a potentially serious condition that requires immediate medical evaluation.",
      },
      {
        term: "Triage",
        explanation: "The process clinicians use to decide who needs urgent care first based on symptom severity.",
      },
      {
        term: "FAST Stroke Check",
        explanation: "Face drooping, Arm weakness, Speech difficulty — Time to call emergency services immediately.",
      },
    ],
    content: [
      "Most everyday aches and mild symptoms can be observed carefully or discussed with a clinic doctor. However, certain warning signs indicate that vital organs—such as the heart, brain, or airways—may need urgent support.",
      "Examples of urgent signs include chest pain or squeezing pressure, severe trouble breathing, sudden facial droop or slurred speech, severe allergic swelling of the face or throat, uncontrolled bleeding, fainting, or confusion after heat exposure or head injury.",
      "When urgent warning signs appear, never delay care to finish an online chat or search. Contact emergency services right away.",
    ],
    dubaiNote:
      "Verified UAE emergency numbers: Call 998 for Ambulance / Medical Emergency and 999 for Police. For non-emergency general health information in Dubai, DHA provides the toll-free number 800 342.",
    whenToSeekCare:
      "If you are ever unsure whether a symptom is life-threatening, err on the side of caution and contact emergency services immediately.",
    quiz: {
      question: "What is the verified ambulance / medical emergency number in the UAE?",
      options: ["998", "800 342", "123"],
      correctIndex: 0,
      explanation:
        "In the UAE, 998 reaches Ambulance / Medical Emergency services. (800 342 is the DHA general health information helpline.)",
    },
  },
  {
    id: "common-medical-terms",
    number: "06",
    category: "Medical Terms",
    title: "Plain-English Guide to Everyday Medical Words",
    summary:
      "Decode terms like acute, chronic, benign, systemic, and hydration without intimidating textbook jargon.",
    readTime: "3 min read",
    bodySystem: "Health Terminology",
    keyConcepts: [
      {
        term: "Acute vs. Chronic",
        explanation: "Acute means a concern started suddenly or recently; chronic means it lasts longer or returns repeatedly over months.",
      },
      {
        term: "Localized vs. Systemic",
        explanation: "Localized affects one area (like a scraped knee); systemic involves the wider body (like fatigue or fever).",
      },
      {
        term: "Benign",
        explanation: "Generally harmless or non-cancerous in medical descriptions.",
      },
    ],
    content: [
      "Medical terms often sound alarming simply because they come from Latin or Greek roots. Learning a handful of root patterns makes conversations with doctors and pharmacists much calmer and clearer.",
      "For example, '-itis' simply means inflammation (such as dermatitis for skin inflammation), while 'hyper-' means higher than usual and 'hypo-' means lower than usual.",
      "Never hesitate to ask a healthcare professional to explain a word in simpler language—understanding your own health information is a core part of safe care.",
    ],
    dubaiNote:
      "In Dubai's multicultural healthcare clinics, asking for a written summary or plain-language explanation—or switching language support—helps families remember instructions accurately.",
    whenToSeekCare:
      "Always clarify unfamiliar terms on lab reports or prescriptions directly with the clinician or pharmacist who ordered them.",
    quiz: {
      question: "In medical language, what does the word 'acute' describe?",
      options: [
        "Something that lasts many years without change",
        "Something that starts suddenly or lasts a short time",
        "Something that is guaranteed to be harmless",
      ],
      correctIndex: 1,
      explanation:
        "'Acute' describes timing (sudden onset or short duration), not necessarily how mild or severe something is.",
    },
  },
];

export const DUBAI_SEASONAL_EDUCATION = [
  {
    season: "May – September",
    title: "Peak Summer Heat & Coastal Humidity",
    summary:
      "Intense daytime heat combined with elevated coastal humidity near the Arabian Gulf reduces sweat evaporation efficiency.",
    guidance: [
      "Plan strenuous outdoor exercise for early morning or well after sunset.",
      "Sip water steadily throughout the day rather than waiting for strong thirst.",
      "Take shaded or air-conditioned cooling breaks during outdoor commutes.",
      "Watch for early heat exhaustion signals: unusual fatigue, dizziness, headache, or nausea.",
    ],
  },
  {
    season: "October – April",
    title: "Mild Season & Outdoor Exploration",
    summary:
      "Comfortable temperatures invite walking along Dubai Creek, desert trails, beaches, and hiking in Hatta.",
    guidance: [
      "Carry water and sun protection even on pleasant breezy days — desert UV remains strong.",
      "Hatta mountain paths have cooler dusk air and varied terrain; layer light clothing and pace hydration.",
      "Seasonal evening breezes can feel cool after sweating; keep a light layer handy.",
    ],
  },
  {
    season: "Cultural & Community Context",
    title: "Respectful Seasonal Awareness",
    summary:
      "Dubai brings together communities observing diverse traditions, including Ramadan and Eid gatherings, without assuming any user's background.",
    guidance: [
      "During fasting months (only when shared by the user), steady fluid spacing between Iftar and Suhoor supports daytime comfort.",
      "Traditional hospitality items like dates offer natural carbohydrates and small minerals; balance alongside plain water and varied meals.",
      "Busy festive gatherings are great moments to prioritize restful sleep and everyday hygiene.",
    ],
  },
];

export const COMMUNITY_HEALTH_TOPICS = [
  {
    id: "heat-safety",
    title: "Workplace & Outdoor Heat Awareness",
    source: "General guidance aligned with WHO & UAE public-health heat-safety principles",
    note: "Seasonal education (no live alert feed connected)",
    points: [
      "Schedule heavy outdoor tasks outside peak midday sun windows.",
      "Provide accessible cool drinking water and shaded rest periods.",
      "Recognize heat stroke as a medical emergency requiring immediate cooling and calling 998.",
    ],
  },
  {
    id: "hydration-literacy",
    title: "Everyday Hydration Beyond Thirst",
    source: "World Health Organization (WHO) general nutrition & hydration education",
    note: "Educational overview",
    points: [
      "Urine color (pale straw yellow) is a simple general check of everyday hydration.",
      "Plain water is ideal for most daily activity; excessive sugary drinks add unnecessary sugar.",
      "Older adults and young children may need gentle reminders during warm weather.",
    ],
  },
  {
    id: "sun-uv",
    title: "UV Protection & Reflective Environments",
    source: "WHO UV Index educational guidance",
    note: "Educational overview",
    points: [
      "Sand, calm water, and pale urban stone reflect ultraviolet rays onto shaded skin.",
      "Broad-brimmed hats, UV-rated sunglasses, lightweight long sleeves, and broad-spectrum sunscreen complement shade.",
    ],
  },
  {
    id: "preventive-habits",
    title: "Preventive Care & Routine Check-Ups",
    source: "General public-health principles (DHA / MoHAP / WHO)",
    note: "Consult a licensed clinic for personal screening schedules",
    points: [
      "Routine preventive check-ups help detect quiet concerns such as elevated blood pressure or vitamin shortfalls early.",
      "Keep a simple list of questions before visiting a qualified clinician so nothing is forgotten.",
    ],
  },
];

export const DUBAI_ZONE_OPTIONS: Array<{
  key: DubaiZoneKey;
  label: string;
  description: string;
}> = [
  { key: "downtown", label: "Downtown & Creek", description: "Urban core & Dubai Creek" },
  { key: "coast", label: "Arabian Gulf Coast", description: "Beaches & Jumeirah shoreline" },
  { key: "desert", label: "Desert Interior", description: "Al Marmoom & open dunes" },
  { key: "hatta", label: "Hatta Mountains", description: "Higher elevation trails" },
];

export const VERIFIED_UAE_CONTACTS = [
  {
    label: "Medical Emergency / Ambulance (UAE)",
    number: "998",
    description: "Immediate life-threatening emergencies across the United Arab Emirates.",
  },
  {
    label: "Police Emergency (UAE)",
    number: "999",
    description: "Urgent safety and emergency dispatch across the UAE.",
  },
  {
    label: "Dubai Health Authority (DHA) Helpline",
    number: "800 342",
    description: "Official toll-free DHA helpline for general Dubai public-health inquiries.",
  },
];
