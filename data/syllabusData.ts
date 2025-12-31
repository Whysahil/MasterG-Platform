import { ExamType, SyllabusData, SyllabusSubject, Book, SyllabusTopic } from "../types";
import { EXAM_PATTERNS } from "./examPatterns";

// --- UNIVERSAL BOOK SHELF ---
const NCERT_PHYSICS: Book = { id: "ncert_phy", title: "NCERT Physics XI & XII", author: "NCERT", type: "NCERT", url: "https://ncert.nic.in/textbook.php" };
const NCERT_CHEM: Book = { id: "ncert_chem", title: "NCERT Chemistry XI & XII", author: "NCERT", type: "NCERT", url: "https://ncert.nic.in/textbook.php" };
const NCERT_MATH: Book = { id: "ncert_math", title: "NCERT Mathematics XI & XII", author: "NCERT", type: "NCERT", url: "https://ncert.nic.in/textbook.php" };
const NCERT_BIO: Book = { id: "ncert_bio", title: "NCERT Biology XI & XII", author: "NCERT", type: "NCERT", url: "https://ncert.nic.in/textbook.php" };

const REF_POLITY: Book = { id: "ref_polity", title: "Indian Polity", author: "M. Laxmikanth", type: "Reference", url: "https://www.google.com/search?q=indian+polity+laxmikanth" };
const REF_HISTORY: Book = { id: "ref_history", title: "Brief History of Modern India", author: "Spectrum", type: "Reference", url: "https://www.google.com/search?q=spectrum+history" };
const REF_GEOGRAPHY: Book = { id: "ref_geo", title: "Certificate Physical & Human Geography", author: "G.C. Leong", type: "Reference", url: "https://www.google.com/search?q=gc+leong+geography" };
const REF_ECONOMY: Book = { id: "ref_eco", title: "Indian Economy", author: "Ramesh Singh", type: "Reference", url: "https://www.google.com/search?q=indian+economy+ramesh+singh" };

const REF_QUANT: Book = { id: "ref_quant", title: "Quantitative Aptitude", author: "R.S. Aggarwal", type: "Reference", url: "https://www.google.com/search?q=quantitative+aptitude+rs+aggarwal" };
const REF_REASONING: Book = { id: "ref_reasoning", title: "Modern Approach to Verbal Reasoning", author: "R.S. Aggarwal", type: "Reference", url: "https://www.google.com/search?q=verbal+reasoning+rs+aggarwal" };
const REF_ENGLISH: Book = { id: "ref_eng", title: "Word Power Made Easy", author: "Norman Lewis", type: "Reference", url: "https://www.google.com/search?q=word+power+made+easy" };
const REF_GK: Book = { id: "ref_gk", title: "Lucent's General Knowledge", author: "Dr. Binay Karna", type: "Reference", url: "https://www.google.com/search?q=lucent+gk" };

const REF_CDP: Book = { id: "ref_cdp", title: "Child Development & Pedagogy", author: "Pearson", type: "Reference", url: "https://www.google.com/search?q=ctet+child+development+pedagogy" };
const REF_DEFENCE: Book = { id: "ref_def", title: "Pathfinder for NDA/CDS", author: "Arihant", type: "Reference", url: "https://www.google.com/search?q=pathfinder+nda+cds" };

// --- SUBJECT TOPIC MAPPER ---
// Maps a subject name to a list of default topics and books
const getDefaultsForSubject = (subject: string): { topics: Omit<SyllabusTopic, 'id'>[], books: Book[] } => {
    const s = subject.toLowerCase();

    if (s.includes("physics")) {
        return {
            topics: [
                { name: "Mechanics & Kinematics", status: "not-started", isImportant: true, description: "Motion, Force, Work, Energy, and Rotation." },
                { name: "Electrodynamics", status: "not-started", isImportant: true, description: "Electrostatics, Current, Magnetism, and AC." },
                { name: "Optics & Waves", status: "not-started", description: "Ray optics, Wave optics, and Sound." },
                { name: "Modern Physics", status: "not-started", description: "Atoms, Nuclei, and Dual Nature." }
            ],
            books: [NCERT_PHYSICS]
        };
    }
    if (s.includes("chemistry")) {
        return {
            topics: [
                { name: "Physical Chemistry", status: "not-started", isImportant: true, description: "Mole concept, Thermodynamics, Equilibrium, Kinetics." },
                { name: "Organic Chemistry", status: "not-started", isImportant: true, description: "Hydrocarbons, Alcohols, Aldehydes, Amines." },
                { name: "Inorganic Chemistry", status: "not-started", description: "Periodic Table, Bonding, p-block, d-block." }
            ],
            books: [NCERT_CHEM]
        };
    }
    if (s.includes("math") || s.includes("quant") || s.includes("numerical")) {
        return {
            topics: [
                { name: "Arithmetic", status: "not-started", isImportant: true, description: "Percentage, Profit & Loss, SI/CI, Time & Work." },
                { name: "Algebra", status: "not-started", description: "Equations, Polynomials, Progressions." },
                { name: "Geometry & Mensuration", status: "not-started", description: "Triangles, Circles, Areas, Volumes." },
                { name: "Data Interpretation", status: "not-started", isImportant: true, description: "Charts, Graphs, Tables." }
            ],
            books: s.includes("math") ? [NCERT_MATH, REF_QUANT] : [REF_QUANT]
        };
    }
    if (s.includes("biology") || s.includes("zoology") || s.includes("botany")) {
        return {
            topics: [
                { name: "Human Physiology", status: "not-started", isImportant: true, description: "Digestion, Respiration, Circulation, Excretion." },
                { name: "Genetics & Evolution", status: "not-started", isImportant: true, description: "Inheritance, DNA, Evolution theories." },
                { name: "Plant Physiology", status: "not-started", description: "Photosynthesis, Respiration in plants." },
                { name: "Ecology", status: "not-started", description: "Ecosystems, Biodiversity." }
            ],
            books: [NCERT_BIO]
        };
    }
    if (s.includes("reasoning") || s.includes("intelligence")) {
        return {
            topics: [
                { name: "Verbal Reasoning", status: "not-started", description: "Coding-Decoding, Series, Blood Relations." },
                { name: "Non-Verbal Reasoning", status: "not-started", description: "Pattern completion, Mirror images." },
                { name: "Analytical Reasoning", status: "not-started", isImportant: true, description: "Syllogism, Statement & Assumption." }
            ],
            books: [REF_REASONING]
        };
    }
    if (s.includes("english") || s.includes("verbal ability")) {
        return {
            topics: [
                { name: "Grammar", status: "not-started", description: "Parts of Speech, Tenses, Voice, Narration." },
                { name: "Vocabulary", status: "not-started", isImportant: true, description: "Synonyms, Antonyms, Idioms." },
                { name: "Reading Comprehension", status: "not-started", isImportant: true, description: "Passage analysis and inference." }
            ],
            books: [REF_ENGLISH]
        };
    }
    if (s.includes("polity")) return { topics: [{ name: "Constitution & Governance", status: "not-started", isImportant: true, description: "Preamble, Rights, Parliament, Judiciary." }], books: [REF_POLITY] };
    if (s.includes("history")) return { topics: [{ name: "Modern History", status: "not-started", isImportant: true, description: "Freedom Struggle 1857-1947." }, { name: "Ancient & Medieval", status: "not-started", description: "Indus Valley, Mughals, etc." }], books: [REF_HISTORY] };
    if (s.includes("geography")) return { topics: [{ name: "Physical Geography", status: "not-started", description: "Geomorphology, Climatology." }, { name: "Indian Geography", status: "not-started", isImportant: true, description: "Rivers, Soil, Agriculture." }], books: [REF_GEOGRAPHY] };
    if (s.includes("economy")) return { topics: [{ name: "Macroeconomics", status: "not-started", description: "GDP, Inflation, Banking, Budget." }], books: [REF_ECONOMY] };
    if (s.includes("cdp") || s.includes("child")) return { topics: [{ name: "Child Development", status: "not-started", isImportant: true, description: "Growth, Learning theories (Piaget, Vygotsky)." }, { name: "Inclusive Education", status: "not-started", description: "Special needs, Progressive education." }], books: [REF_CDP] };
    
    // Default Fallback
    return {
        topics: [
            { name: "Core Concepts", status: "not-started", isImportant: true, description: `Fundamental concepts of ${subject}.` },
            { name: "Advanced Topics", status: "not-started", description: `Complex applications in ${subject}.` },
            { name: "Practice & Application", status: "not-started", description: "Problem solving and case studies." }
        ],
        books: [REF_GK]
    };
};


// Helper to generate generic structure for ANY exam based on its Pattern
const generateSmartSyllabus = (examId: ExamType): SyllabusData => {
  const pattern = EXAM_PATTERNS[examId];
  // Fallback if pattern is missing (should not happen for defined types)
  const subjectsList = pattern ? pattern.subjects : ["General Awareness", "Aptitude"];

  const subjects: SyllabusSubject[] = subjectsList.map(subName => {
      const { topics, books } = getDefaultsForSubject(subName);
      
      const mappedTopics: SyllabusTopic[] = topics.map((t, idx) => ({
          id: `${examId}_${subName.substring(0,3).toLowerCase()}_${idx}`,
          name: t.name,
          description: t.description,
          status: "not-started",
          isImportant: t.isImportant,
          books: books // Link books to every topic
      }));

      return {
          name: subName,
          topics: mappedTopics
      };
  });

  return {
    examId,
    subjects
  };
};

// We now generate EVERYTHING dynamically to ensure consistency
const COMPLETE_SYLLABUS_DB: Partial<Record<ExamType, SyllabusData>> = {};

Object.values(ExamType).forEach(exam => {
    COMPLETE_SYLLABUS_DB[exam] = generateSmartSyllabus(exam);
});

export const SYLLABUS_DB = COMPLETE_SYLLABUS_DB;
