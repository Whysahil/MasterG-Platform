import { DifficultyLevel, ExamQuestion } from "../types";

// A compact offline question bank to ensure the app works immediately after install
export const OFFLINE_QUESTIONS: ExamQuestion[] = [
    // PHYSICS
    {
        id: "phy_001",
        text: "A particle moves with a velocity v = kt, where k is a constant. The distance covered in time t is:",
        options: ["kt²", "1/2 kt²", "kt", "1/2 kt"],
        correctAnswer: "1/2 kt²",
        solution: "v = dx/dt = kt. Integrating both sides: ∫dx = ∫kt dt => x = 1/2 kt².",
        hint: "Integrate velocity with respect to time.",
        difficulty: DifficultyLevel.EASY,
        subject: "Physics",
        topicTag: "Kinematics",
        isPYQ: true,
        pyqYear: "2021"
    },
    {
        id: "phy_002",
        text: "The dimension of Planck's constant is same as that of:",
        options: ["Force", "Energy", "Linear Momentum", "Angular Momentum"],
        correctAnswer: "Angular Momentum",
        solution: "Planck's constant (h) has dimensions [ML²T⁻¹]. Angular Momentum (L) = mvr = [M][LT⁻¹][L] = [ML²T⁻¹].",
        hint: "Check dimensions of E = hν.",
        difficulty: DifficultyLevel.MEDIUM,
        subject: "Physics",
        topicTag: "Units & Dimensions",
        isPYQ: true,
        pyqYear: "2019"
    },
    {
        id: "phy_003",
        text: "Two bodies of mass 1kg and 4kg have equal kinetic energies. The ratio of their momentums is:",
        options: ["1:1", "1:2", "1:4", "4:1"],
        correctAnswer: "1:2",
        solution: "K = p²/2m. Since K is constant, p ∝ √m. Ratio p1/p2 = √(m1/m2) = √(1/4) = 1/2.",
        hint: "Relate Kinetic Energy and Momentum.",
        difficulty: DifficultyLevel.MEDIUM,
        subject: "Physics",
        topicTag: "Work Power Energy"
    },

    // CHEMISTRY
    {
        id: "chem_001",
        text: "Which of the following has the highest bond angle?",
        options: ["H₂O", "NH₃", "CH₄", "CO₂"],
        correctAnswer: "CO₂",
        solution: "CO₂ is linear (sp hybridization) with 180°. CH₄ is 109.5°. NH₃ is 107°. H₂O is 104.5°.",
        hint: "Consider hybridization and lone pairs.",
        difficulty: DifficultyLevel.MEDIUM,
        subject: "Chemistry",
        topicTag: "Chemical Bonding",
        isPYQ: true,
        pyqYear: "2020"
    },
    {
        id: "chem_002",
        text: "The oxidation number of Cr in K₂Cr₂O₇ is:",
        options: ["+4", "+6", "+7", "+3"],
        correctAnswer: "+6",
        solution: "2(+1) + 2(x) + 7(-2) = 0 => 2 + 2x - 14 = 0 => 2x = 12 => x = +6.",
        hint: "Sum of oxidation states is zero.",
        difficulty: DifficultyLevel.EASY,
        subject: "Chemistry",
        topicTag: "Redox"
    },

    // MATHS
    {
        id: "math_001",
        text: "The value of i⁴ + i⁵ + i⁶ + i⁷ is:",
        options: ["0", "1", "i", "-1"],
        correctAnswer: "0",
        solution: "Sum of 4 consecutive powers of i is always 0. (1 + i - 1 - i = 0).",
        hint: "Factor out i⁴.",
        difficulty: DifficultyLevel.EASY,
        subject: "Mathematics",
        topicTag: "Complex Numbers"
    },
    {
        id: "math_002",
        text: "If A is a square matrix of order 3 and |A| = 5, then |2A| is:",
        options: ["10", "40", "20", "5"],
        correctAnswer: "40",
        solution: "|kA| = kⁿ|A| where n is order. Here |2A| = 2³ * 5 = 8 * 5 = 40.",
        hint: "Property of determinants.",
        difficulty: DifficultyLevel.MEDIUM,
        subject: "Mathematics",
        topicTag: "Matrices",
        isPYQ: true,
        pyqYear: "2022"
    },

    // GENERAL AWARENESS (SSC/UPSC)
    {
        id: "ga_001",
        text: "Who is known as the 'Father of Indian Constitution'?",
        options: ["M.K. Gandhi", "J.L. Nehru", "B.R. Ambedkar", "S.C. Bose"],
        correctAnswer: "B.R. Ambedkar",
        solution: "Dr. B.R. Ambedkar was the Chairman of the Drafting Committee.",
        hint: "Chairman of Drafting Committee.",
        difficulty: DifficultyLevel.EASY,
        subject: "General Awareness",
        topicTag: "Polity",
        isPYQ: true,
        pyqYear: "2018"
    },
    {
        id: "ga_002",
        text: "Which layer of atmosphere contains the Ozone layer?",
        options: ["Troposphere", "Stratosphere", "Mesosphere", "Thermosphere"],
        correctAnswer: "Stratosphere",
        solution: "The ozone layer is found in the lower portion of the stratosphere.",
        hint: "Second layer from Earth.",
        difficulty: DifficultyLevel.EASY,
        subject: "General Awareness",
        topicTag: "Geography"
    },

    // REASONING
    {
        id: "lr_001",
        text: "Find the missing number: 2, 6, 12, 20, ?",
        options: ["28", "30", "32", "42"],
        correctAnswer: "30",
        solution: "Pattern: 1*2, 2*3, 3*4, 4*5. Next is 5*6 = 30.",
        hint: "n*(n+1) pattern.",
        difficulty: DifficultyLevel.MEDIUM,
        subject: "Reasoning",
        topicTag: "Series"
    }
];