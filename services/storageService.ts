import { ChatSession, DifficultyLevel, SyllabusData, ExamType, NoteData, SyllabusTopic, SyllabusSubject, TestResult, Book } from "../types";
import { dbGet, dbSet, STORES_ENUM } from "./offlineDb";
import { generateTopicNotes, generateEducationalContent } from "./geminiService";

// --- MEMORY CACHE (L1 Cache) ---
const memoryCache: {
    syllabus: Record<string, SyllabusData>;
    notes: Record<string, NoteData>;
} = {
    syllabus: {},
    notes: {}
};

// --- CHAT FUNCTIONS ---

export const saveChatSession = async (session: ChatSession) => {
  const existing = await getChatSessions();
  const index = existing.findIndex(s => s.id === session.id);
  if (index >= 0) existing[index] = session;
  else existing.unshift(session);
  const trimmed = existing.slice(0, 50);
  await dbSet(STORES_ENUM.CHATS, 'history', trimmed);
};

export const getChatSessions = async (): Promise<ChatSession[]> => {
  const raw = await dbGet<any[]>(STORES_ENUM.CHATS, 'history');
  if (!raw) return [];
  
  return raw.map((s: any) => ({
    ...s,
    timestamp: new Date(s.timestamp),
    messages: s.messages.map((m: any) => ({
      ...m,
      timestamp: new Date(m.timestamp),
      feedback: m.feedback ? { ...m.feedback, timestamp: new Date(m.feedback.timestamp) } : undefined
    }))
  }));
};

export const deleteChatSession = async (id: string) => {
  const existing = await getChatSessions();
  const filtered = existing.filter(s => s.id !== id);
  await dbSet(STORES_ENUM.CHATS, 'history', filtered);
  return filtered;
};

export const exportChatToText = (session: ChatSession): string => {
  let output = `MasterG Chat Export\nDate: ${session.timestamp.toLocaleDateString()}\nTopic: ${session.title}\n\n`;
  session.messages.forEach(msg => {
    output += `[${msg.role.toUpperCase()} - ${msg.timestamp.toLocaleTimeString()}]:\n${msg.text}\n\n`;
  });
  return output;
};

// --- SYLLABUS & CONTENT RESOLVER ---

const generateFallbackPYQs = (topicName: string) => [
    {
        id: `pyq_fb_${topicName}_23`,
        year: "2023",
        question: `(Sample Offline) In the context of ${topicName}, which of the following statements is true?`,
        answer: "Statement B",
        explanation: "Statement B correctly applies the fundamental theorem of this topic. (Offline Placeholder)"
    },
    {
        id: `pyq_fb_${topicName}_22`,
        year: "2022",
        question: `(Sample Offline) Calculate the value of X given standard conditions for ${topicName}.`,
        answer: "42 Units",
        explanation: "Using the standard formula, substitution yields 42."
    }
];

export const getSyllabus = async (examId: ExamType): Promise<SyllabusData> => {
  if (memoryCache.syllabus[examId]) return memoryCache.syllabus[examId];

  // Lazy load static structure
  const { SYLLABUS_DB } = await import("../data/syllabusData");
  const staticSyllabus = SYLLABUS_DB[examId];
  
  if (!staticSyllabus) return { examId, subjects: [] };

  const storedSyllabus = await dbGet<SyllabusData>(STORES_ENUM.SYLLABUS, examId);

  // Merge User Status (Stripping heavy content)
  const mergedSubjects: SyllabusSubject[] = staticSyllabus.subjects?.map(staticSub => {
    const storedSub = storedSyllabus?.subjects.find(s => s.name === staticSub.name);
    
    const mergedTopics: SyllabusTopic[] = staticSub.topics.map(staticTopic => {
      const storedTopic = storedSub?.topics.find(t => t.id === staticTopic.id);
      return {
        ...staticTopic,
        status: storedTopic ? storedTopic.status : staticTopic.status, 
        content: undefined, // Strip content
        pyqs: undefined,
        books: undefined
      };
    });

    return { ...staticSub, topics: mergedTopics };
  }) || [];

  const result = { ...staticSyllabus, subjects: mergedSubjects } as SyllabusData;
  memoryCache.syllabus[examId] = result;
  return result;
};

/**
 * GLOBAL CONTENT RESOLVER
 * Fetches content, merging Static DB, User Notes, User Uploads, and Fallback Generators.
 */
export const getTopicDetails = async (examId: ExamType, topicId: string): Promise<SyllabusTopic | null> => {
    const { SYLLABUS_DB } = await import("../data/syllabusData");
    const syllabus = SYLLABUS_DB[examId];
    if(!syllabus) return null;

    let foundTopic: SyllabusTopic | null = null;
    let subjectName = "";
    
    for (const sub of syllabus.subjects) {
        const t = sub.topics.find(top => top.id === topicId);
        if (t) {
            foundTopic = t;
            subjectName = sub.name;
            break;
        }
    }

    if (!foundTopic) return null;

    const storedSyllabus = await dbGet<SyllabusData>(STORES_ENUM.SYLLABUS, examId);
    const storedSub = storedSyllabus?.subjects.find(s => s.name === subjectName);
    const storedTopic = storedSub?.topics.find(t => t.id === topicId);
    
    // Resolve Content: Static -> Offline Generator
    let resolvedContent = foundTopic.content;
    if (!resolvedContent) {
        // Use the centralized offline generator
        resolvedContent = await generateTopicNotes(foundTopic.name, examId, subjectName);
    }
    
    const resolvedPYQs = foundTopic.pyqs || generateFallbackPYQs(foundTopic.name);
    
    // Resolve Materials (Static Books + User Uploads)
    const userMaterials = await dbGet<Book[]>(STORES_ENUM.MATERIALS, topicId) || [];
    const resolvedBooks = [...(foundTopic.books || []), ...userMaterials];

    return {
        ...foundTopic,
        status: storedTopic ? storedTopic.status : foundTopic.status,
        content: resolvedContent,
        pyqs: resolvedPYQs,
        books: resolvedBooks
    };
};

export const updateTopicStatus = async (examId: ExamType, subjectName: string, topicId: string, status: 'not-started' | 'in-progress' | 'completed') => {
  let storedData = await dbGet<SyllabusData>(STORES_ENUM.SYLLABUS, examId);
  
  if (!storedData) {
      const { SYLLABUS_DB } = await import("../data/syllabusData");
      const staticData = SYLLABUS_DB[examId];
      if (staticData) {
          storedData = {
              examId,
              subjects: staticData.subjects.map(s => ({
                  name: s.name,
                  topics: s.topics.map(t => ({ id: t.id, name: t.name, status: 'not-started' }))
              }))
          };
      } else {
          return { examId, subjects: [] };
      }
  }

  if (storedData) {
      const subject = storedData.subjects.find(s => s.name === subjectName);
      if (subject) {
          const topic = subject.topics.find(t => t.id === topicId);
          if (topic) {
              topic.status = status;
          }
      }
      await dbSet(STORES_ENUM.SYLLABUS, examId, storedData);
  }

  const updatedSyllabus = await getSyllabus(examId);
  return updatedSyllabus;
};

export const getNote = async (topicId: string): Promise<NoteData | null> => {
  if (memoryCache.notes[topicId]) return memoryCache.notes[topicId];
  const note = await dbGet<NoteData>(STORES_ENUM.NOTES, topicId);
  if (note) memoryCache.notes[topicId] = note;
  return note;
};

export const saveNote = async (topicId: string, data: NoteData) => {
  memoryCache.notes[topicId] = data;
  await dbSet(STORES_ENUM.NOTES, topicId, data);
};

export const saveMaterial = async (topicId: string, material: Book) => {
    const existing = await dbGet<Book[]>(STORES_ENUM.MATERIALS, topicId) || [];
    existing.push(material);
    await dbSet(STORES_ENUM.MATERIALS, topicId, existing);
};

export const getRecommendedDifficulty = async (): Promise<DifficultyLevel | null> => {
  const sessions = await getChatSessions();
  // ... existing logic ...
  return null;
};
