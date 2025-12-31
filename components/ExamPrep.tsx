import React, { useState, useEffect } from 'react';
import { generateMockBatch } from '../services/geminiService';
import { calculateScore, saveTestResult, getTestResults } from '../services/examEngine';
import { EXAM_PATTERNS } from '../data/examPatterns';
import { ExamType, ExamQuestion, TestSession, TestResult, DifficultyLevel } from '../types';
import { 
    GraduationCap, Play, Clock, CheckCircle, XCircle, 
    AlertCircle, ChevronLeft, ChevronRight, Flag, LayoutGrid, 
    Award, BarChart3, History, BrainCircuit, Loader2, BookOpen, 
    Check, X, Minus, Book, ChevronDown
} from 'lucide-react';
import { AppView } from '../types';

const ExamPrep: React.FC = () => {
  // Navigation State
  const [view, setView] = useState<'SETUP' | 'TEST' | 'RESULT' | 'LEADERBOARD'>('SETUP');
  
  // Setup State
  const [selectedExam, setSelectedExam] = useState<ExamType>(ExamType.JEE_MAIN);
  const [mode, setMode] = useState<'FULL' | 'SECTIONAL'>('SECTIONAL'); 
  const [questionCount, setQuestionCount] = useState(10);
  const [isPYQMode, setIsPYQMode] = useState(false);
  
  // Test State
  const [session, setSession] = useState<TestSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  
  // Analysis State
  const [lastResult, setLastResult] = useState<TestResult | null>(null);
  const [expandedSolutionId, setExpandedSolutionId] = useState<string | null>(null);

  // --- HELPERS ---

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- ACTIONS ---

  const startTest = async () => {
    setLoading(true);
    const config = EXAM_PATTERNS[selectedExam];
    
    try {
        const questions: ExamQuestion[] = [];
        const qPerSubject = Math.ceil(questionCount / config.subjects.length);
        
        for (const subject of config.subjects) {
            const batch = await generateMockBatch(
                config.name, 
                subject, 
                qPerSubject, 
                DifficultyLevel.MEDIUM,
                isPYQMode
            );
            questions.push(...batch);
        }

        const finalQuestions = questions
            .sort(() => Math.random() - 0.5)
            .slice(0, questionCount)
            .map(q => ({...q, subject: q.subject || config.subjects[0]})); 

        const newSession: TestSession = {
            id: Date.now().toString(),
            examId: selectedExam,
            startTime: Date.now(),
            durationMinutes: config.durationMinutes, 
            questions: finalQuestions,
            responses: {},
            status: 'active',
            currentQuestionIndex: 0,
            markedForReview: []
        };

        setSession(newSession);
        setTimeLeft(config.durationMinutes * 60);
        setView('TEST');
    } catch (e) {
        console.error("Failed to start test", e);
        alert("Failed to generate test. Ensure you have connectivity for the initial setup.");
    } finally {
        setLoading(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (!session) return;
    setSession(prev => prev ? ({
        ...prev,
        responses: { ...prev.responses, [prev.questions[prev.currentQuestionIndex].id]: option }
    }) : null);
  };

  const toggleReview = () => {
    if (!session) return;
    const qId = session.questions[session.currentQuestionIndex].id;
    setSession(prev => {
        if (!prev) return null;
        const isMarked = prev.markedForReview.includes(qId);
        return {
            ...prev,
            markedForReview: isMarked 
                ? prev.markedForReview.filter(id => id !== qId)
                : [...prev.markedForReview, qId]
        };
    });
  };

  const navigate = (delta: number) => {
    if (!session) return;
    const newIndex = session.currentQuestionIndex + delta;
    if (newIndex >= 0 && newIndex < session.questions.length) {
        setSession(prev => prev ? ({ ...prev, currentQuestionIndex: newIndex }) : null);
    }
  };

  const jumpToQuestion = (index: number) => {
     setSession(prev => prev ? ({ ...prev, currentQuestionIndex: index }) : null);
  };

  const submitTest = () => {
      if (!session) return;
      const result = calculateScore(session);
      saveTestResult(result);
      setLastResult(result);
      setView('RESULT');
      setSession(null);
  };

  // --- EFFECTS ---

  useEffect(() => {
      let timer: any;
      if (view === 'TEST' && timeLeft > 0) {
          timer = setInterval(() => {
              setTimeLeft(prev => {
                  if (prev <= 1) {
                      submitTest();
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
      }
      return () => clearInterval(timer);
  }, [view, timeLeft]);

  // --- VIEWS ---

  if (view === 'SETUP') {
      return (
          <div className="h-full bg-slate-50 p-4 lg:p-8 overflow-y-auto">
              <div className="max-w-4xl mx-auto">
                  <header className="mb-8">
                      <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                          <GraduationCap className="text-red-600" size={32} />
                          Competitive Exam Engine
                      </h1>
                      <p className="text-slate-600 mt-2">Mock tests for Top 20 Indian Government Exams. Offline-Ready.</p>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 space-y-6">
                          {/* Exam Selector */}
                          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                  <BookOpen size={18} /> Select Exam Target
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {Object.values(EXAM_PATTERNS).map((ex) => (
                                      <button
                                          key={ex.id}
                                          onClick={() => setSelectedExam(ex.id)}
                                          className={`p-3 rounded-lg border text-left transition-all ${
                                              selectedExam === ex.id 
                                              ? 'border-red-500 bg-red-50 ring-1 ring-red-500' 
                                              : 'border-slate-200 hover:border-red-200'
                                          }`}
                                      >
                                          <div className="font-bold text-slate-800 text-sm">{ex.name}</div>
                                          <div className="text-xs text-slate-500">{ex.category}</div>
                                      </button>
                                  ))}
                              </div>
                          </div>

                          {/* Configuration */}
                          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                               <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                  <LayoutGrid size={18} /> Test Configuration
                              </h3>
                              <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                      <div>
                                          <label className="block text-xs font-medium text-slate-500 mb-1">Questions</label>
                                          <select 
                                            value={questionCount} 
                                            onChange={(e) => setQuestionCount(Number(e.target.value))}
                                            className="w-full p-2 border rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-red-500/20"
                                          >
                                              <option value={5}>5 (Quick)</option>
                                              <option value={10}>10 (Mini)</option>
                                              <option value={30}>30 (Sectional)</option>
                                              <option value={90}>90 (Full Mock)</option>
                                          </select>
                                      </div>
                                      <div>
                                          <label className="block text-xs font-medium text-slate-500 mb-1">Mode</label>
                                          <select 
                                            value={mode} 
                                            onChange={(e) => setMode(e.target.value as any)}
                                            className="w-full p-2 border rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-red-500/20"
                                          >
                                              <option value="SECTIONAL">Practice</option>
                                              <option value="FULL">Exam Mode</option>
                                          </select>
                                      </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                                      <div className="flex-1">
                                          <div className="font-semibold text-amber-900 text-sm">PYQ Mode (2020-2025)</div>
                                          <div className="text-xs text-amber-700">Practice purely with previous year questions</div>
                                      </div>
                                      <button 
                                        onClick={() => setIsPYQMode(!isPYQMode)}
                                        className={`w-12 h-6 rounded-full transition-colors relative ${isPYQMode ? 'bg-amber-500' : 'bg-slate-300'}`}
                                      >
                                          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isPYQMode ? 'left-7' : 'left-1'}`}></div>
                                      </button>
                                  </div>
                              </div>
                          </div>
                      </div>

                      <div className="space-y-6">
                           <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <BrainCircuit size={100} />
                                </div>
                                <h3 className="text-lg font-bold mb-2">Ready to Start?</h3>
                                <p className="text-slate-300 text-sm mb-6">
                                    {questionCount} questions for {EXAM_PATTERNS[selectedExam].name}.
                                    {isPYQMode && " (PYQ Mode Enabled)"}
                                </p>
                                <button 
                                    onClick={startTest}
                                    disabled={loading}
                                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-900/50"
                                >
                                    {loading ? <Loader2 className="animate-spin" /> : <Play size={20} />}
                                    Start Test
                                </button>
                           </div>

                           <button 
                                onClick={() => setView('LEADERBOARD')}
                                className="w-full p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors font-medium text-slate-700"
                           >
                               <History size={18} /> View Past Results
                           </button>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  if (view === 'TEST' && session) {
      const q = session.questions[session.currentQuestionIndex];
      const selected = session.responses[q.id];
      const isMarked = session.markedForReview.includes(q.id);

      return (
          <div className="h-full flex flex-col bg-slate-50">
              {/* Header */}
              <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between shadow-md flex-shrink-0">
                  <div className="flex items-center gap-4">
                      <div className="font-bold text-lg">{EXAM_PATTERNS[session.examId].name}</div>
                      <div className="hidden md:flex gap-2 text-xs bg-slate-800 px-2 py-1 rounded">
                          <span className="text-slate-400">Subject:</span>
                          <span className="text-white">{q.subject}</span>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <div className={`flex items-center gap-2 font-mono text-xl font-bold ${timeLeft < 300 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                          <Clock size={20} />
                          {formatTime(timeLeft)}
                      </div>
                      <button 
                        onClick={submitTest}
                        className="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded text-sm font-bold transition-colors"
                      >
                          Submit
                      </button>
                  </div>
              </div>

              <div className="flex-1 flex overflow-hidden">
                  {/* Question Area */}
                  <div className="flex-1 overflow-y-auto p-6 md:p-8">
                      <div className="max-w-3xl mx-auto bg-white min-h-[400px] p-8 rounded-2xl shadow-sm border border-slate-200">
                          <div className="flex justify-between items-start mb-6">
                             <span className="text-slate-500 font-bold text-lg">Q.{session.currentQuestionIndex + 1}</span>
                             <div className="flex gap-2">
                                {q.isPYQ && <span className="text-xs font-bold px-2 py-1 bg-amber-100 text-amber-700 rounded border border-amber-200">PYQ {q.pyqYear}</span>}
                                <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded text-slate-600 border border-slate-200 uppercase">{q.difficulty}</span>
                             </div>
                          </div>
                          
                          <div className="text-xl text-slate-900 font-serif leading-relaxed mb-8">
                              {q.text}
                          </div>

                          <div className="space-y-3">
                              {q.options.map((opt, idx) => (
                                  <button
                                      key={idx}
                                      onClick={() => handleAnswer(opt)}
                                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 group ${
                                          selected === opt 
                                          ? 'border-indigo-600 bg-indigo-50' 
                                          : 'border-slate-100 hover:border-slate-300'
                                      }`}
                                  >
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${
                                          selected === opt ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                                      }`}>
                                          {String.fromCharCode(65 + idx)}
                                      </div>
                                      <span className="text-slate-700 font-medium">{opt}</span>
                                  </button>
                              ))}
                          </div>
                      </div>

                      <div className="max-w-3xl mx-auto mt-6 flex justify-between items-center">
                          <button 
                            onClick={() => navigate(-1)} 
                            disabled={session.currentQuestionIndex === 0}
                            className="px-6 py-3 bg-white border border-slate-200 rounded-lg font-medium text-slate-600 disabled:opacity-50 hover:bg-slate-50 flex items-center gap-2"
                          >
                              <ChevronLeft size={18} /> Previous
                          </button>
                          
                          <button
                            onClick={toggleReview}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${
                                isMarked ? 'bg-amber-100 text-amber-700' : 'text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                              <Flag size={16} fill={isMarked ? "currentColor" : "none"} />
                              {isMarked ? 'Marked for Review' : 'Mark for Review'}
                          </button>

                          <button 
                            onClick={() => navigate(1)}
                            disabled={session.currentQuestionIndex === session.questions.length - 1}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-200"
                          >
                              Next <ChevronRight size={18} />
                          </button>
                      </div>
                  </div>

                  {/* Question Palette (Sidebar) */}
                  <div className="w-72 bg-white border-l border-slate-200 hidden lg:flex flex-col">
                      <div className="p-4 border-b border-slate-100 font-bold text-slate-700">Question Palette</div>
                      <div className="p-4 flex-1 overflow-y-auto">
                          <div className="grid grid-cols-4 gap-2">
                              {session.questions.map((ques, idx) => {
                                  const isAnswered = !!session.responses[ques.id];
                                  const isReview = session.markedForReview.includes(ques.id);
                                  const isCurrent = session.currentQuestionIndex === idx;
                                  
                                  let bg = 'bg-slate-100 text-slate-600 border-slate-200'; // Not visited/answered
                                  if (isAnswered) bg = 'bg-green-500 text-white border-green-600';
                                  if (isReview) bg = 'bg-amber-400 text-white border-amber-500';
                                  if (isReview && isAnswered) bg = 'bg-purple-500 text-white border-purple-600';
                                  if (isCurrent) bg += ' ring-2 ring-offset-2 ring-indigo-500';

                                  return (
                                      <button
                                          key={ques.id}
                                          onClick={() => jumpToQuestion(idx)}
                                          className={`aspect-square rounded flex items-center justify-center text-sm font-bold border ${bg}`}
                                      >
                                          {idx + 1}
                                      </button>
                                  );
                              })}
                          </div>
                      </div>
                      <div className="p-4 border-t border-slate-100 bg-slate-50">
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500">
                              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded"></div> Answered</div>
                              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-slate-200 rounded"></div> Not Answered</div>
                              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-amber-400 rounded"></div> Review</div>
                              <div className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded"></div> Ans+Review</div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  if (view === 'RESULT' && lastResult) {
      return (
          <div className="h-full bg-slate-50 flex flex-col overflow-hidden">
              <div className="bg-slate-900 text-white p-6 shrink-0 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2"><Award className="text-yellow-400"/> Test Analysis</h2>
                    <p className="text-slate-400 text-sm">Score: {lastResult.score} / {lastResult.totalMarks}</p>
                  </div>
                  <button onClick={() => setView('SETUP')} className="px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700">
                    Exit Analysis
                  </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 lg:p-8 bg-slate-100">
                  <div className="max-w-4xl mx-auto space-y-4">
                      {lastResult.questions.map((q, idx) => {
                          const userAns = lastResult.responses[q.id];
                          const isCorrect = userAns === q.correctAnswer;
                          const isAttempted = !!userAns;
                          const isOpen = expandedSolutionId === q.id;

                          return (
                              <div key={q.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden ${isAttempted ? (isCorrect ? 'border-green-200' : 'border-red-200') : 'border-slate-200'}`}>
                                  <div 
                                    className="p-4 flex items-start gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={() => setExpandedSolutionId(isOpen ? null : q.id)}
                                  >
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shrink-0 ${isAttempted ? (isCorrect ? 'bg-green-500' : 'bg-red-500') : 'bg-slate-300'}`}>
                                          {isAttempted ? (isCorrect ? <Check size={16} /> : <X size={16} />) : <Minus size={16} />}
                                      </div>
                                      <div className="flex-1">
                                          <div className="flex justify-between items-start">
                                              <span className="font-bold text-slate-700 text-sm mb-1">Question {idx + 1}</span>
                                              <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-500 rounded">{q.subject}</span>
                                          </div>
                                          <p className="text-slate-800 text-sm line-clamp-2">{q.text}</p>
                                      </div>
                                      <div className="text-slate-400">
                                          {isOpen ? <ChevronDown /> : <ChevronRight />}
                                      </div>
                                  </div>

                                  {isOpen && (
                                      <div className="p-6 bg-slate-50 border-t border-slate-100">
                                          <div className="mb-4 text-base font-medium text-slate-900">{q.text}</div>
                                          
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                                              {q.options.map((opt, i) => {
                                                  const isOptCorrect = opt === q.correctAnswer;
                                                  const isOptSelected = userAns === opt;
                                                  
                                                  let style = "border-slate-200 bg-white";
                                                  if (isOptCorrect) style = "border-green-500 bg-green-50 text-green-700 font-bold";
                                                  else if (isOptSelected) style = "border-red-500 bg-red-50 text-red-700";

                                                  return (
                                                      <div key={i} className={`p-3 rounded-lg border ${style} text-sm flex items-center gap-2`}>
                                                          {isOptCorrect && <CheckCircle size={14} className="text-green-600"/>}
                                                          {isOptSelected && !isOptCorrect && <XCircle size={14} className="text-red-600"/>}
                                                          {opt}
                                                      </div>
                                                  );
                                              })}
                                          </div>

                                          <div className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm">
                                              <h4 className="font-bold text-indigo-900 text-sm mb-2 flex items-center gap-2">
                                                  <BookOpen size={16} /> Detailed Solution
                                              </h4>
                                              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{q.solution}</p>
                                              
                                              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end gap-3">
                                                  {/* Future: Link to specific syllabus topic */}
                                                  <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                                                      <Book size={14} /> Revise Topic in Syllabus
                                                  </button>
                                              </div>
                                          </div>
                                      </div>
                                  )}
                              </div>
                          );
                      })}
                  </div>
              </div>
          </div>
      );
  }

  if (view === 'LEADERBOARD') {
      const results = getTestResults();
      return (
          <div className="h-full bg-slate-50 p-8 overflow-y-auto">
              <div className="max-w-4xl mx-auto">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        <History className="text-slate-600" />
                        Performance History
                    </h2>
                    <button onClick={() => setView('SETUP')} className="text-indigo-600 font-medium hover:underline">
                        Back to Exam
                    </button>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                      <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-200">
                              <tr>
                                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">Exam</th>
                                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">Score</th>
                                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">Accuracy</th>
                                  <th className="p-4 text-xs font-bold text-slate-500 uppercase">Verdict</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                              {results.map((r, i) => (
                                  <tr key={i} className="hover:bg-slate-50">
                                      <td className="p-4 text-sm text-slate-600">{new Date(r.date).toLocaleDateString()}</td>
                                      <td className="p-4 text-sm font-medium text-slate-800">{EXAM_PATTERNS[r.examId]?.name || r.examId}</td>
                                      <td className="p-4 text-sm font-bold text-indigo-600">{r.score.toFixed(1)} <span className="text-slate-400 font-normal">/ {r.totalMarks}</span></td>
                                      <td className="p-4 text-sm text-slate-600">{r.accuracy.toFixed(0)}%</td>
                                      <td className="p-4">
                                          <span className={`text-xs px-2 py-1 rounded font-bold ${
                                              r.accuracy > 80 ? 'bg-green-100 text-green-700' : 
                                              r.accuracy > 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                                          }`}>
                                              {r.accuracy > 80 ? 'Excellent' : r.accuracy > 50 ? 'Average' : 'Needs Imp.'}
                                          </span>
                                      </td>
                                  </tr>
                              ))}
                              {results.length === 0 && (
                                  <tr>
                                      <td colSpan={5} className="p-8 text-center text-slate-400">No exams taken yet.</td>
                                  </tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      );
  }

  return <div>Loading...</div>;
};

export default ExamPrep;