import { TestSession, TestResult, ExamConfig, ExamQuestion, DifficultyLevel } from "../types";
import { EXAM_PATTERNS } from "../data/examPatterns";

const STORAGE_KEY_RESULTS = 'masterg_exam_results';

/**
 * Calculates the score of a test session based on exam configuration.
 */
export const calculateScore = (session: TestSession): TestResult => {
  const config = EXAM_PATTERNS[session.examId];
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;
  const diffBreakdown: Record<DifficultyLevel, number> = {
      [DifficultyLevel.EASY]: 0,
      [DifficultyLevel.MEDIUM]: 0,
      [DifficultyLevel.HARD]: 0,
      [DifficultyLevel.ULTIMATE]: 0
  };
  const diffTotal: Record<DifficultyLevel, number> = { ...diffBreakdown };

  session.questions.forEach(q => {
      const userAns = session.responses[q.id];
      const difficulty = q.difficulty || DifficultyLevel.MEDIUM;
      
      diffTotal[difficulty] = (diffTotal[difficulty] || 0) + 1;

      if (!userAns) {
          unattempted++;
      } else if (userAns === q.correctAnswer || q.options.indexOf(userAns) === q.options.indexOf(q.correctAnswer)) {
          // Flexible check for option text or index matching
          correct++;
          diffBreakdown[difficulty] = (diffBreakdown[difficulty] || 0) + 1;
      } else {
          wrong++;
      }
  });

  const score = (correct * config.marksPerCorrect) - (wrong * config.marksPerWrong);
  const totalMarks = session.questions.length * config.marksPerCorrect;
  const accuracy = correct + wrong > 0 ? (correct / (correct + wrong)) * 100 : 0;
  const timeTaken = (Date.now() - session.startTime) / 1000;

  // Normalize difficulty breakdown
  Object.keys(diffBreakdown).forEach(k => {
      const key = k as DifficultyLevel;
      if (diffTotal[key] > 0) {
          diffBreakdown[key] = (diffBreakdown[key] / diffTotal[key]) * 100;
      }
  });

  return {
      id: session.id,
      examId: session.examId,
      date: new Date(),
      score,
      totalMarks,
      accuracy,
      attempted: correct + wrong,
      correct,
      wrong,
      timeTakenSeconds: timeTaken,
      difficultyBreakdown: diffBreakdown,
      questions: session.questions, // Store full questions
      responses: session.responses  // Store user responses
  };
};

/**
 * Saves the result to local storage.
 */
export const saveTestResult = (result: TestResult) => {
    try {
        const existingRaw = localStorage.getItem(STORAGE_KEY_RESULTS);
        const existing: TestResult[] = existingRaw ? JSON.parse(existingRaw) : [];
        existing.unshift(result);
        localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(existing.slice(0, 100))); // Keep last 100
    } catch (e) {
        console.error("Failed to save result", e);
    }
};

export const getTestResults = (): TestResult[] => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_RESULTS);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
};

/**
 * Adaptive Difficulty Algorithm
 * Returns the recommended difficulty for the NEXT question batch
 * based on current performance in the active session.
 */
export const calculateNextDifficulty = (
    currentDifficulty: DifficultyLevel,
    recentAccuracy: number // 0 to 100
): DifficultyLevel => {
    
    // Thresholds
    const UPGRADE_THRESHOLD = 80;
    const DOWNGRADE_THRESHOLD = 50;

    if (recentAccuracy >= UPGRADE_THRESHOLD) {
        if (currentDifficulty === DifficultyLevel.EASY) return DifficultyLevel.MEDIUM;
        if (currentDifficulty === DifficultyLevel.MEDIUM) return DifficultyLevel.HARD;
        if (currentDifficulty === DifficultyLevel.HARD) return DifficultyLevel.ULTIMATE;
    } 
    else if (recentAccuracy < DOWNGRADE_THRESHOLD) {
        if (currentDifficulty === DifficultyLevel.ULTIMATE) return DifficultyLevel.HARD;
        if (currentDifficulty === DifficultyLevel.HARD) return DifficultyLevel.MEDIUM;
        if (currentDifficulty === DifficultyLevel.MEDIUM) return DifficultyLevel.EASY;
    }

    return currentDifficulty; // Maintain
};