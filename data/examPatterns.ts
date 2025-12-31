import { ExamConfig, ExamType } from "../types";

export const EXAM_PATTERNS: Record<ExamType, ExamConfig> = {
  [ExamType.JEE_MAIN]: {
    id: ExamType.JEE_MAIN,
    name: "JEE Main",
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    durationMinutes: 180,
    totalQuestions: 90, // usually 75 attempted, simplified for mock
    marksPerCorrect: 4,
    marksPerWrong: 1
  },
  [ExamType.JEE_ADVANCED]: {
    id: ExamType.JEE_ADVANCED,
    name: "JEE Advanced",
    category: "Engineering",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    durationMinutes: 180,
    totalQuestions: 54,
    marksPerCorrect: 4,
    marksPerWrong: 1
  },
  [ExamType.NEET]: {
    id: ExamType.NEET,
    name: "NEET (UG)",
    category: "Medical",
    subjects: ["Physics", "Chemistry", "Biology"],
    durationMinutes: 200,
    totalQuestions: 180, // 200 total, 180 attempt
    marksPerCorrect: 4,
    marksPerWrong: 1
  },
  [ExamType.UPSC_PRELIMS]: {
    id: ExamType.UPSC_PRELIMS,
    name: "UPSC CSE Prelims (GS)",
    category: "Civil Services",
    subjects: ["History", "Geography", "Polity", "Economy", "Env & Ecology", "Science Tech", "Current Affairs"],
    durationMinutes: 120,
    totalQuestions: 100,
    marksPerCorrect: 2,
    marksPerWrong: 0.66
  },
  [ExamType.SSC_CGL]: {
    id: ExamType.SSC_CGL,
    name: "SSC CGL (Tier I)",
    category: "SSC",
    subjects: ["Reasoning", "General Awareness", "Quantitative Aptitude", "English"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 2,
    marksPerWrong: 0.5
  },
  [ExamType.SSC_CHSL]: {
    id: ExamType.SSC_CHSL,
    name: "SSC CHSL",
    category: "SSC",
    subjects: ["Reasoning", "General Awareness", "Quant", "English"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 2,
    marksPerWrong: 0.5
  },
  [ExamType.SSC_GD]: {
    id: ExamType.SSC_GD,
    name: "SSC GD Constable",
    category: "SSC",
    subjects: ["Reasoning", "GK", "Maths", "English/Hindi"],
    durationMinutes: 60,
    totalQuestions: 80,
    marksPerCorrect: 2,
    marksPerWrong: 0.5
  },
  [ExamType.SSC_JE]: {
    id: ExamType.SSC_JE,
    name: "SSC JE (Paper I)",
    category: "SSC",
    subjects: ["Reasoning", "General Awareness", "Engineering Discipline"],
    durationMinutes: 120,
    totalQuestions: 200,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.SBI_PO]: {
    id: ExamType.SBI_PO,
    name: "SBI PO (Prelims)",
    category: "Banking",
    subjects: ["English", "Quant", "Reasoning"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.SBI_CLERK]: {
    id: ExamType.SBI_CLERK,
    name: "SBI Clerk",
    category: "Banking",
    subjects: ["English", "Quant", "Reasoning"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.IBPS_PO]: {
    id: ExamType.IBPS_PO,
    name: "IBPS PO",
    category: "Banking",
    subjects: ["English", "Quant", "Reasoning"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.IBPS_CLERK]: {
    id: ExamType.IBPS_CLERK,
    name: "IBPS Clerk",
    category: "Banking",
    subjects: ["English", "Quant", "Reasoning"],
    durationMinutes: 60,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.RBI_GRADE_B]: {
    id: ExamType.RBI_GRADE_B,
    name: "RBI Grade B",
    category: "Banking",
    subjects: ["General Awareness", "English", "Quant", "Reasoning"],
    durationMinutes: 120,
    totalQuestions: 200,
    marksPerCorrect: 1,
    marksPerWrong: 0.25
  },
  [ExamType.RRB_NTPC]: {
    id: ExamType.RRB_NTPC,
    name: "RRB NTPC",
    category: "Railways",
    subjects: ["General Awareness", "Maths", "Reasoning"],
    durationMinutes: 90,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.33
  },
  [ExamType.RRB_GROUP_D]: {
    id: ExamType.RRB_GROUP_D,
    name: "RRB Group D",
    category: "Railways",
    subjects: ["Science", "Maths", "Reasoning", "General Awareness"],
    durationMinutes: 90,
    totalQuestions: 100,
    marksPerCorrect: 1,
    marksPerWrong: 0.33
  },
  [ExamType.NDA]: {
    id: ExamType.NDA,
    name: "NDA (GAT)",
    category: "Defence",
    subjects: ["English", "General Knowledge"],
    durationMinutes: 150,
    totalQuestions: 150,
    marksPerCorrect: 4,
    marksPerWrong: 1.33
  },
  [ExamType.CDS]: {
    id: ExamType.CDS,
    name: "CDS (GK)",
    category: "Defence",
    subjects: ["General Knowledge"],
    durationMinutes: 120,
    totalQuestions: 120,
    marksPerCorrect: 0.83,
    marksPerWrong: 0.27
  },
  [ExamType.AFCAT]: {
    id: ExamType.AFCAT,
    name: "AFCAT",
    category: "Defence",
    subjects: ["General Awareness", "Verbal Ability", "Numerical Ability", "Reasoning"],
    durationMinutes: 120,
    totalQuestions: 100,
    marksPerCorrect: 3,
    marksPerWrong: 1
  },
  [ExamType.CTET]: {
    id: ExamType.CTET,
    name: "CTET (Paper I)",
    category: "Teaching",
    subjects: ["CDP", "Maths", "EVS", "Language I", "Language II"],
    durationMinutes: 150,
    totalQuestions: 150,
    marksPerCorrect: 1,
    marksPerWrong: 0
  },
  [ExamType.STATE_PSC]: {
    id: ExamType.STATE_PSC,
    name: "State PSC (General)",
    category: "Civil Services",
    subjects: ["General Studies", "State Specific GK"],
    durationMinutes: 120,
    totalQuestions: 100,
    marksPerCorrect: 2,
    marksPerWrong: 0.66
  }
};