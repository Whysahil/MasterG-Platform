import React, { useState, useRef, useEffect, useCallback } from 'react';
import { generateTextResponse } from '../services/geminiService';
import { saveChatSession, getChatSessions, deleteChatSession, exportChatToText, getRecommendedDifficulty } from '../services/storageService';
import { useSpeech } from '../hooks/useSpeech';
import { ChatMessage, ChatSession, UserMode, DifficultyLevel, Feedback } from '../types';
import { 
    Send, User, Bot, Loader2, Mic, MicOff, Volume2, Square, 
    UserCheck, GraduationCap, ThumbsUp, ThumbsDown, History, 
    PlusCircle, Trash2, Download, Menu, X, MessageCircle, AlertCircle
} from 'lucide-react';

// --- PERFORMANCE: MEMOIZED MESSAGE COMPONENT ---
// This prevents the entire history from re-rendering every time the user types a character.
const MessageBubble = React.memo(({ 
    msg, 
    onSpeak, 
    onFeedbackClick, 
    feedbackInputId, 
    feedbackText, 
    onFeedbackTextChange, 
    onSubmitFeedback 
}: { 
    msg: ChatMessage,
    onSpeak: (text: string) => void,
    onFeedbackClick: (id: string, type: 'up' | 'down') => void,
    feedbackInputId: string | null,
    feedbackText: string,
    onFeedbackTextChange: (text: string) => void,
    onSubmitFeedback: (id: string) => void
}) => {
    return (
        <div className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-green-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            
            <div className="flex flex-col max-w-[85%] md:max-w-[75%]">
                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                }`}>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                </div>
                
                <div className={`flex flex-wrap items-center gap-3 mt-1 px-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <span className="text-[10px] text-slate-400">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    
                    {msg.role === 'model' && (
                        <>
                            <button 
                                onClick={() => onSpeak(msg.text)} 
                                className="text-slate-400 hover:text-indigo-600 transition-colors p-1"
                                title="Read Aloud"
                            >
                                <Volume2 size={14} />
                            </button>
                            
                            <div className="flex gap-1 items-center bg-slate-100 rounded-full px-2 py-0.5 border border-slate-200">
                                <button 
                                    onClick={() => onFeedbackClick(msg.id, 'up')}
                                    className={`p-1 transition-colors ${msg.feedback?.type === 'up' ? 'text-green-600' : 'text-slate-400 hover:text-green-500'}`}
                                >
                                    <ThumbsUp size={12} />
                                </button>
                                <div className="w-px h-3 bg-slate-300"></div>
                                <button 
                                    onClick={() => onFeedbackClick(msg.id, 'down')}
                                    className={`p-1 transition-colors ${msg.feedback?.type === 'down' ? 'text-red-500' : 'text-slate-400 hover:text-red-400'}`}
                                >
                                    <ThumbsDown size={12} />
                                </button>
                            </div>

                            {msg.difficultyUsed && (
                                <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200 uppercase tracking-wide">
                                    {msg.difficultyUsed.split(' ')[0]}
                                </span>
                            )}
                        </>
                    )}
                </div>

                {feedbackInputId === msg.id && (
                    <div className="mt-2 bg-white border border-slate-200 rounded-lg p-2 shadow-sm animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center gap-2">
                            <MessageCircle size={14} className="text-slate-400" />
                            <span className="text-xs font-semibold text-slate-600">Why did you choose this? (Optional)</span>
                        </div>
                        <input 
                            autoFocus
                            value={feedbackText}
                            onChange={(e) => onFeedbackTextChange(e.target.value)}
                            placeholder="e.g., Too complicated, or Very helpful..."
                            className="w-full mt-2 text-xs p-2 border border-slate-200 rounded bg-slate-50 focus:bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                            onKeyDown={(e) => e.key === 'Enter' && onSubmitFeedback(msg.id)}
                        />
                        <div className="flex justify-end mt-2">
                            <button 
                                onClick={() => onSubmitFeedback(msg.id)}
                                className="text-xs bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
});


const Chat: React.FC = () => {
  // Chat State
  const [sessionId, setSessionId] = useState<string>(Date.now().toString());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  // Settings & Intelligence State
  const [mode, setMode] = useState<UserMode>(UserMode.STUDENT);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.MEDIUM);
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<ChatSession[]>([]);
  const [feedbackInputId, setFeedbackInputId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [adaptiveToast, setAdaptiveToast] = useState<string | null>(null);
  
  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Custom Hooks
  const { 
    speak, stopSpeaking, isSpeaking, 
    startListening, stopListening, isListening, 
    transcript 
  } = useSpeech();

  // --- LIFECYCLE & LOADING ---

  useEffect(() => {
    const init = async () => {
        // Only load initial history metadata, actual messages loaded on select
        const sessions = await getChatSessions();
        setHistoryList(sessions);
        
        const recommended = await getRecommendedDifficulty();
        if (recommended && recommended !== difficulty) {
            setDifficulty(recommended);
            setAdaptiveToast(`Difficulty auto-adjusted to ${recommended.split(' ')[0]} based on your feedback.`);
            setTimeout(() => setAdaptiveToast(null), 4000);
        }

        if (sessions.length === 0) {
            setMessages([{
                id: 'init',
                role: 'model',
                text: 'Namaste! I am MasterG. Select your difficulty level and ask me anything.',
                timestamp: new Date()
            }]);
        }
    };
    init();
  }, []); // Only run once on mount

  useEffect(() => {
    if (transcript) {
        setInputValue(prev => {
            const words = prev.split(' ');
            const lastWord = words[words.length - 1];
            if (transcript.startsWith(lastWord)) {
                return prev; 
            }
            return transcript;
        });
    }
  }, [transcript]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, feedbackInputId]);

  useEffect(() => {
    // Debounced save could be added here for further optimization
    if (messages.length > 0) {
        const session: ChatSession = {
            id: sessionId,
            title: messages.find(m => m.role === 'user')?.text.slice(0, 30) + '...' || 'New Chat',
            preview: messages[messages.length - 1].text.slice(0, 50),
            timestamp: new Date(),
            messages: messages,
            language: 'en' 
        };
        saveChatSession(session);
        getChatSessions().then(setHistoryList);
    }
  }, [messages, sessionId]);

  // --- ACTIONS ---

  const handleNewChat = () => {
    setSessionId(Date.now().toString());
    setMessages([{
        id: Date.now().toString(),
        role: 'model',
        text: 'Namaste! New session started. How can I help?',
        timestamp: new Date()
    }]);
    setShowHistory(false);
    setInputValue('');
  };

  const loadChat = (session: ChatSession) => {
    setSessionId(session.id);
    setMessages(session.messages);
    setShowHistory(false);
  };

  const handleDeleteChat = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = await deleteChatSession(id);
    setHistoryList(updated);
    if (sessionId === id) handleNewChat();
  };

  const handleExport = () => {
    const session = historyList.find(s => s.id === sessionId);
    if (!session) return;
    const text = exportChatToText(session);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `masterg-chat-${sessionId}.txt`;
    a.click();
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    if (isListening) stopListening();
    if (isSpeaking) stopSpeaking();

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const context = mode === UserMode.TEACHER 
        ? "User is a Teacher. Provide lesson plans, blackboard summaries, and teaching tips." 
        : "User is a Student. Explain simply, use analogies, and focus on clearing doubts.";

      const responseText = await generateTextResponse(
          userMessage.text, 
          'gemini-3-flash-preview', 
          context, 
          difficulty
      );
      
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText || "I'm sorry, I couldn't process that.",
        timestamp: new Date(),
        difficultyUsed: difficulty
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Offline Mode: Unable to connect to AI engine. Please check your setup.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // --- STABLE CALLBACKS FOR MEMOIZATION ---

  const handleSpeak = useCallback((text: string) => {
      speak(text);
  }, [speak]);

  const handleFeedbackClick = useCallback((msgId: string, type: 'up' | 'down') => {
    setMessages(prev => prev.map(msg => {
        if (msg.id === msgId) {
            return {
                ...msg,
                feedback: { type, timestamp: new Date(), text: msg.feedback?.text } 
            };
        }
        return msg;
    }));

    setFeedbackInputId(msgId);
    setFeedbackText('');

    if (type === 'down') {
        if (difficulty === DifficultyLevel.HARD) {
            setDifficulty(DifficultyLevel.MEDIUM);
            setAdaptiveToast("Difficulty lowered to Medium for better clarity.");
        } else if (difficulty === DifficultyLevel.MEDIUM) {
            setDifficulty(DifficultyLevel.EASY);
            setAdaptiveToast("Difficulty lowered to Easy. I'll use simpler words.");
        }
        setTimeout(() => setAdaptiveToast(null), 4000);
    }
  }, [difficulty]);

  const handleSubmitFeedback = useCallback((msgId: string) => {
    setMessages(prev => prev.map(msg => {
        if (msg.id === msgId && msg.feedback) {
            return {
                ...msg,
                feedback: { ...msg.feedback, text: feedbackText }
            };
        }
        return msg;
    }));
    setFeedbackInputId(null);
  }, [feedbackText]);

  const handleFeedbackTextChange = useCallback((text: string) => {
      setFeedbackText(text);
  }, []);

  const toggleMic = () => {
    if (isListening) {
        stopListening();
    } else {
        startListening('English'); 
    }
  };

  // --- RENDER ---

  return (
    <div className="h-full flex relative bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
      
      {/* Sidebar for History */}
      <div className={`absolute inset-y-0 left-0 z-20 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${showHistory ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:w-0 lg:hidden`}></div>
      
      {showHistory && (
        <div className="absolute inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setShowHistory(false)} />
      )}
      
      <div className={`absolute inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ${showHistory ? 'translate-x-0' : '-translate-x-full'}`}>
         <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><History size={18}/> Recent Chats</h3>
            <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-slate-100 rounded"><X size={18}/></button>
         </div>
         <div className="p-2">
            <button onClick={handleNewChat} className="w-full py-2 bg-indigo-600 text-white rounded-lg flex items-center justify-center gap-2 mb-4 hover:bg-indigo-700">
                <PlusCircle size={16} /> New Chat
            </button>
            <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
                {historyList.map(session => (
                    <div key={session.id} onClick={() => loadChat(session)} className={`p-3 rounded-lg cursor-pointer group flex justify-between items-start ${sessionId === session.id ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-slate-50'}`}>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-slate-700 truncate">{session.title}</p>
                            <p className="text-xs text-slate-400 mt-1">{session.timestamp.toLocaleDateString()}</p>
                        </div>
                        <button onClick={(e) => handleDeleteChat(e, session.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>
         </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {adaptiveToast && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-800 text-white px-4 py-2 rounded-full text-sm shadow-lg animate-in fade-in slide-in-from-top-4 flex items-center gap-2">
                <AlertCircle size={16} className="text-yellow-400" />
                {adaptiveToast}
            </div>
        )}

        {/* Header */}
        <div className="p-3 md:p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-2 z-10">
            <div className="flex items-center gap-3">
                <button onClick={() => setShowHistory(!showHistory)} className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-indigo-600">
                    <Menu size={20} />
                </button>
                <div>
                    <h2 className="font-semibold text-slate-800 flex items-center gap-2 text-sm md:text-base">
                        <Bot className="text-indigo-600" size={18} />
                        <span className="hidden md:inline">MasterG AI Tutor</span>
                        <span className="md:hidden">MasterG</span>
                    </h2>
                    <div className="flex gap-2 text-[10px] md:text-xs">
                        {isSpeaking && <span className="text-green-600 flex items-center animate-pulse"><Volume2 size={10} className="mr-1"/> Speaking</span>}
                    </div>
                </div>
            </div>
            
            <div className="flex items-center gap-2">
                <select 
                    value={difficulty} 
                    onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                    className="p-1.5 md:p-2 bg-white border border-slate-200 rounded-lg text-xs md:text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                    {Object.values(DifficultyLevel).map(d => <option key={d} value={d}>{d}</option>)}
                </select>

                <button onClick={handleExport} className="p-2 text-slate-400 hover:text-indigo-600" title="Export Chat">
                    <Download size={18} />
                </button>
            </div>
        </div>

        {/* Messages List - Using Memoized Components */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
            {messages.map((msg) => (
                <MessageBubble 
                    key={msg.id}
                    msg={msg}
                    onSpeak={handleSpeak}
                    onFeedbackClick={handleFeedbackClick}
                    feedbackInputId={feedbackInputId}
                    feedbackText={feedbackText}
                    onFeedbackTextChange={handleFeedbackTextChange}
                    onSubmitFeedback={handleSubmitFeedback}
                />
            ))}
            
            {isLoading && (
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center">
                    <Bot size={16} />
                </div>
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin text-slate-400" />
                    <span className="text-sm text-slate-500">MasterG is thinking...</span>
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100 z-10">
            {isSpeaking && (
                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-3 py-1 rounded-full flex items-center gap-2 shadow-lg z-10">
                    <Volume2 size={12} className="animate-pulse" /> Reading Aloud... 
                    <button onClick={stopSpeaking} className="ml-2 hover:text-red-300"><Square size={10} fill="currentColor" /></button>
                </div>
            )}
            
            <div className="flex items-center gap-2 relative">
                <button 
                    onClick={toggleMic}
                    className={`p-3 rounded-xl transition-all duration-300 ${
                        isListening 
                        ? 'bg-red-500 text-white shadow-lg shadow-red-200 animate-pulse' 
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title={isListening ? "Stop Recording" : "Start Voice Input"}
                >
                    {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                
                <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                    placeholder={isListening ? "Listening... Speak now" : "Type your question..."}
                    className={`flex-1 resize-none h-12 py-3 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 border transition-all text-sm ${
                        isListening ? 'bg-red-50 border-red-200 placeholder-red-400' : 'bg-slate-100 focus:bg-white border-transparent focus:border-indigo-200'
                    }`}
                />
                
                <button
                    onClick={handleSend}
                    disabled={!inputValue.trim() || isLoading}
                    className="h-12 w-12 flex items-center justify-center bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-md shadow-indigo-200"
                >
                    <Send size={20} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;