import { EducationBoard, ExamType, DifficultyLevel } from "../types";
import { OFFLINE_QUESTIONS } from "../data/offlineQuestions";

// --- LOCAL INTELLIGENCE ENGINE (OFFLINE) ---

/**
 * Simulates AI Text Generation locally using rule-based logic and templates.
 * Strict Constraint: 100% Offline, No Cloud APIs.
 */
export const generateTextResponse = async (
  prompt: string, 
  model: string = 'local-model', 
  context?: string,
  difficulty: DifficultyLevel = DifficultyLevel.MEDIUM
): Promise<string> => {
  // Simulate processing delay for "AI feel"
  await new Promise(resolve => setTimeout(resolve, 600));

  const lowerPrompt = prompt.toLowerCase();

  // 1. GREETINGS
  if (lowerPrompt.includes('hello') || lowerPrompt.includes('namaste') || lowerPrompt.includes('hi')) {
    return "Namaste! I am MasterG, your offline AI Tutor. I can help you with Syllabus, Notes, and Exam Practice. What would you like to study today?";
  }

  // 2. HELP / CAPABILITIES
  if (lowerPrompt.includes('help') || lowerPrompt.includes('can you')) {
    return "I can help you in the following ways (Offline Mode):\n1. Generate Short & Detailed Notes for any topic.\n2. Create Mock Tests for JEE, NEET, SSC, etc.\n3. Explain complex concepts simply.\n4. Analyze your whiteboard drawings (Simulated).\n\nJust ask me a question!";
  }

  // 3. EXAM SPECIFIC
  if (lowerPrompt.includes('jee') || lowerPrompt.includes('neet') || lowerPrompt.includes('upsc')) {
    return `For ${difficulty} level preparation, focus on high-weightage topics. Go to the 'Syllabus & Notes' section to track your progress and generate revision material.`;
  }

  // 4. GENERIC CONCEPT EXPLANATION (Fallback)
  return `(Offline AI) That's an interesting question about "${prompt}".\n\nTo understand this concept better:\n1. Break it down into smaller parts.\n2. Relate it to real-life examples.\n3. Practice solving 5-10 related problems.\n\nI recommend generating a 'Detailed Note' for this specific topic in the Syllabus section to get a comprehensive explanation.`;
};

/**
 * Simulates Image Analysis locally.
 */
export const analyzeImage = async (base64Image: string, prompt: string) => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  return "AI Analysis (Offline): I see a hand-drawn diagram or equation. \n\nBased on standard patterns, if this is a math problem, apply the BODMAS rule or relevant algebraic identities. If it's a diagram, label the parts clearly to understand the function.\n\n(Tip: For precise solutions, check the 'Notes' section for the related topic.)";
};

/**
 * Generates structured educational content using templates.
 */
export const generateEducationalContent = async (topic: string, grade: string, language: string, board: string) => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return {
    summary: `${topic} is a fundamental concept in Class ${grade} (${board}). It involves understanding the core principles and their applications in daily life.`,
    ncertReference: `Class ${grade} NCERT, Chapter on ${topic}`,
    keyPoints: [
      `Definition and basic units of ${topic}.`,
      `Relationship with other ${grade} syllabus topics.`,
      `Important formulas and derivations.`,
      `Real-world applications.`,
      `Common mistakes to avoid in exams.`
    ],
    quiz: [
      {
        question: `What is the primary unit/measure associated with ${topic}?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option A",
        explanation: "This is the standard definition as per NCERT."
      }
    ]
  };
};

/**
 * Generates Notes locally using templates.
 * Replaces the Cloud API call.
 */
export const generateTopicNotes = async (
    topicName: string, 
    exam: string,
    subject: string
) => {
  await new Promise(resolve => setTimeout(resolve, 800));

  return {
    short: `## Quick Revision: ${topicName}\n\n* **Definition**: Core concept of ${subject} for ${exam}.\n* **Key Principle**: Remember the relationship between variables.\n* **Formula**: Standard Equation (if applicable).\n* **Exam Tip**: Focus on numericals and graph-based questions.\n* **Mnemonics**: Use simple tricks to recall lists/sequences.`,
    detailed: `## Detailed Study: ${topicName}\n\n### 1. Introduction\n${topicName} is a critical chapter in ${subject}. It forms the basis for advanced topics in ${exam}.\n\n### 2. Theoretical Framework\n- **Concept 1**: Detailed explanation of the primary law/rule.\n- **Concept 2**: Derivations and proofs.\n\n### 3. Application\nUnderstanding how this applies to solving problems is key. For example, in typical exam scenarios, you will be asked to calculate values given specific initial conditions.\n\n### 4. Solved Example\n**Q:** Calculate X when Y is given.\n**Sol:** Using the formula, X = Y * Constant. Hence Answer.\n\n### 5. Summary\nRevise the definitions and formulas daily.`
  };
};

export const generateExamQuestion = async (exam: string, subject: string, topic: string, difficulty: string) => {
  // Not heavily used directly, redirected to MockBatch logic usually
  return {
    id: Date.now().toString(),
    text: `Sample offline question about ${topic} (${difficulty})`,
    options: ["Option A", "Option B", "Option C", "Option D"],
    correctAnswer: "Option A",
    solution: "Detailed solution not available in offline preview.",
    hint: "Think about the basic definition.",
    difficulty: difficulty,
    topicTag: topic
  };
};

/**
 * Generates Mock Tests from Local Question Bank.
 * CRITICAL for Offline Exam Prep.
 */
export const generateMockBatch = async (
    exam: string, 
    subject: string, 
    count: number, 
    difficulty: DifficultyLevel,
    isPYQMode: boolean = false
  ) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Sim delay
    
    // Retrieve questions from offline bank matching subject
    // If exact subject match not found, use General/Mix
    let pool = OFFLINE_QUESTIONS.filter(q => 
        q.subject.toLowerCase() === subject.toLowerCase() || 
        subject.toLowerCase().includes(q.subject.toLowerCase())
    );

    if (pool.length === 0) {
        // Fallback to generic pool if subject specific not found
        pool = OFFLINE_QUESTIONS; 
    }

    // Filter by PYQ if needed
    if (isPYQMode) {
        const pyqPool = pool.filter(q => q.isPYQ);
        if (pyqPool.length > 0) pool = pyqPool;
    }

    // Shuffle and slice
    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    // If we requested more than we have, duplicate some to fill (for demo continuity)
    while (selected.length < count) {
        const dupe = { ...selected[selected.length % selected.length] };
        dupe.id = dupe.id + Math.random(); // Unique ID
        selected.push(dupe);
    }

    return selected;
  };

export const generateEducationalImage = async (prompt: string) => {
  await new Promise(resolve => setTimeout(resolve, 1500));
  // Return a placeholder abstract educational pattern
  // In a real app, this could select from a set of bundled SVG assets
  return `https://via.placeholder.com/600x400/4f46e5/ffffff?text=${encodeURIComponent(prompt.slice(0, 30))}...`;
};

export const translateContent = async (text: string, targetLanguage: string) => {
  await new Promise(resolve => setTimeout(resolve, 800));
  return `[${targetLanguage} Translation] ${text}\n\n(Note: Full offline neural translation requires downloading language packs. This is a demo placeholder.)`;
};