import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { generateTopicNotes } from '../services/geminiService';
import { getSyllabus, updateTopicStatus, saveNote, getNote, getTopicDetails, saveMaterial } from '../services/storageService';
import { ExamType, SyllabusData, SyllabusTopic, NoteData, SyllabusSubject, Book } from '../types';
import { BookOpen, ChevronDown, ChevronRight, CheckCircle, Circle, FileText, Loader2, RefreshCw, Bookmark, AlignLeft, FileType, GraduationCap, Calendar, HelpCircle, ChevronUp, Library, Upload, File, Eye, ExternalLink } from 'lucide-react';

// --- PERFORMANCE: SKELETON LOADERS ---
const SyllabusSkeleton = () => (
    <div className="space-y-4 p-4 animate-pulse">
        {[1, 2, 3].map(i => (
            <div key={i} className="space-y-2">
                <div className="h-10 bg-slate-100 rounded-lg w-full"></div>
                <div className="pl-4 space-y-2">
                    <div className="h-8 bg-slate-50 rounded w-3/4"></div>
                    <div className="h-8 bg-slate-50 rounded w-2/3"></div>
                </div>
            </div>
        ))}
    </div>
);

const ContentSkeleton = () => (
    <div className="p-6 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-100 rounded w-1/2 mb-6"></div>
        <div className="space-y-3">
            <div className="h-4 bg-slate-50 rounded w-full"></div>
            <div className="h-4 bg-slate-50 rounded w-full"></div>
            <div className="h-4 bg-slate-50 rounded w-5/6"></div>
        </div>
        <div className="h-32 bg-slate-50 rounded w-full"></div>
    </div>
);

// --- SUB-COMPONENTS FOR PERFORMANCE ---

// 1. Topic Item Component (Memoized)
const TopicItem = React.memo(({ 
    topic, 
    isSelected, 
    onSelect, 
    onToggleStatus, 
    subjectName 
}: { 
    topic: SyllabusTopic, 
    isSelected: boolean, 
    onSelect: (topic: SyllabusTopic) => void, 
    onToggleStatus: (subjectName: string, topic: SyllabusTopic) => void,
    subjectName: string
}) => {
    return (
        <div 
            className={`group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50 border border-indigo-100' : 'hover:bg-slate-50'}`}
            onClick={() => onSelect(topic)}
        >
            <button 
                onClick={(e) => { e.stopPropagation(); onToggleStatus(subjectName, topic); }}
                className={`flex-shrink-0 transition-colors ${
                    topic.status === 'completed' ? 'text-green-500' : 
                    topic.status === 'in-progress' ? 'text-amber-500' : 'text-slate-300 hover:text-slate-400'
                }`}
                title={topic.status}
            >
                {topic.status === 'completed' ? <CheckCircle size={18} /> : 
                 topic.status === 'in-progress' ? <Circle size={18} fill="currentColor" className="text-amber-100" stroke="currentColor" /> :
                 <Circle size={18} />}
            </button>
            <span className={`text-sm flex-1 truncate ${topic.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                {topic.name} {topic.isImportant && <span className="text-[10px] text-red-500 font-bold ml-1">IMP</span>}
            </span>
        </div>
    );
});

// 2. Subject Item Component (Memoized)
const SubjectItem = React.memo(({
    subject,
    expanded,
    onToggleExpand,
    selectedTopicId,
    onSelectTopic,
    onToggleStatus
}: {
    subject: SyllabusSubject,
    expanded: boolean,
    onToggleExpand: (name: string) => void,
    selectedTopicId: string | undefined,
    onSelectTopic: (topic: SyllabusTopic) => void,
    onToggleStatus: (subjectName: string, topic: SyllabusTopic) => void
}) => {
    return (
        <div className="mb-2">
            <button 
                onClick={() => onToggleExpand(subject.name)}
                className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
            >
                <span className="font-semibold text-slate-700">{subject.name}</span>
                {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            
            {expanded && (
                <div className="mt-1 ml-2 pl-2 border-l-2 border-slate-200 space-y-1">
                    {subject.topics.map(topic => (
                        <TopicItem 
                            key={topic.id}
                            topic={topic}
                            isSelected={selectedTopicId === topic.id}
                            onSelect={onSelectTopic}
                            onToggleStatus={onToggleStatus}
                            subjectName={subject.name}
                        />
                    ))}
                </div>
            )}
        </div>
    );
});

// --- MAIN COMPONENT ---

const LMR: React.FC = () => {
  // State
  const [selectedExam, setSelectedExam] = useState<ExamType>(ExamType.JEE_MAIN);
  const [syllabus, setSyllabus] = useState<SyllabusData | null>(null);
  const [isLoadingSyllabus, setIsLoadingSyllabus] = useState(true);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  
  // Topic Selection State
  const [selectedTopic, setSelectedTopic] = useState<SyllabusTopic | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Content View State
  const [activeTab, setActiveTab] = useState<'syllabus' | 'short' | 'detailed' | 'pyq' | 'books'>('syllabus');
  const [currentNote, setCurrentNote] = useState<NoteData | null>(null);
  const [loadingNote, setLoadingNote] = useState(false);
  
  // Solution expansion state for PYQs
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // File Upload State
  const [uploadingFile, setUploadingFile] = useState(false);

  // Async Load Syllabus
  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
        setIsLoadingSyllabus(true);
        // Using requestAnimationFrame to unblock initial render
        requestAnimationFrame(async () => {
            const data = await getSyllabus(selectedExam);
            if (isMounted) {
                setSyllabus(data);
                if (data.subjects.length > 0 && !expandedSubject) {
                    setExpandedSubject(data.subjects[0].name);
                }
                setIsLoadingSyllabus(false);
            }
        });
    };
    
    loadData();
    
    // Reset selection on exam change
    setSelectedTopic(null);
    setCurrentNote(null);
    setActiveTab('syllabus');
    return () => { isMounted = false; };
  }, [selectedExam]);

  // Async Load User Notes (Personalized) or Fallback
  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
        if (selectedTopic && !loadingDetails) {
            // Check for user-generated note in DB first
            const stored = await getNote(selectedTopic.id);
            
            if (isMounted) {
                if (stored) {
                    setCurrentNote(stored);
                } else if (selectedTopic.content) {
                    // Fallback to static/generated content
                    setCurrentNote({
                        short: selectedTopic.content.short,
                        detailed: selectedTopic.content.detailed,
                        lastUpdated: Date.now()
                    });
                } else {
                    setCurrentNote(null);
                }
            }
        }
    };
    loadContent();
    return () => { isMounted = false; };
  }, [selectedTopic, loadingDetails]);

  const handleToggleStatus = useCallback(async (subjectName: string, topic: SyllabusTopic) => {
    const nextStatus = topic.status === 'completed' ? 'not-started' : topic.status === 'not-started' ? 'in-progress' : 'completed';
    
    // Optimistic Update
    setSelectedTopic(prev => prev && prev.id === topic.id ? { ...prev, status: nextStatus } : prev);
    
    // Background Update
    const updated = await updateTopicStatus(selectedExam, subjectName, topic.id, nextStatus);
    setSyllabus(updated);
  }, [selectedExam]);

  const handleSelectTopic = useCallback(async (topic: SyllabusTopic) => {
      // 1. Instant UI Feedback (Lightweight)
      // Reset details to show skeleton while fetching
      setSelectedTopic(topic);
      setExpandedSolutions({}); 
      setLoadingDetails(true);

      // 2. Fetch Heavy Data (PYQs, Static Notes) On-Demand
      try {
          const fullTopic = await getTopicDetails(selectedExam, topic.id);
          if (fullTopic) {
              setSelectedTopic(fullTopic); // Update with full content
          }
      } catch (e) {
          console.error("Failed to load topic details", e);
      } finally {
          setLoadingDetails(false);
      }
  }, [selectedExam]);

  const handleToggleExpand = useCallback((name: string) => {
      setExpandedSubject(prev => prev === name ? null : name);
  }, []);

  const toggleSolution = (id: string) => {
      setExpandedSolutions(prev => ({
          ...prev,
          [id]: !prev[id]
      }));
  };

  const handleGenerateNote = async () => {
    if (!selectedTopic || !syllabus) return;
    setLoadingNote(true);
    try {
        const subject = syllabus.subjects.find(s => s.topics.some(t => t.id === selectedTopic.id))?.name || "General";
        const notes = await generateTopicNotes(selectedTopic.name, selectedExam, subject);
        const noteData: NoteData = { ...notes, lastUpdated: Date.now() };
        await saveNote(selectedTopic.id, noteData);
        setCurrentNote(noteData);
        
        if (selectedTopic.status === 'not-started') {
            const updated = await updateTopicStatus(selectedExam, subject, selectedTopic.id, 'in-progress');
            setSyllabus(updated);
            setSelectedTopic(prev => prev ? { ...prev, status: 'in-progress' } : null);
        }
        
        setActiveTab('short');
    } catch (e) {
        console.error(e);
        alert("Failed to generate notes. Check connection.");
    } finally {
        setLoadingNote(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!selectedTopic || !e.target.files?.length) return;
      
      const file = e.target.files[0];
      setUploadingFile(true);
      
      try {
          const reader = new FileReader();
          reader.onload = async (event) => {
              if (event.target?.result) {
                  const base64 = event.target.result as string;
                  const newBook: Book = {
                      id: `user_upload_${Date.now()}`,
                      title: file.name,
                      author: "Me",
                      type: "User Upload",
                      data: base64,
                      fileName: file.name
                  };
                  
                  await saveMaterial(selectedTopic.id, newBook);
                  
                  // Reload topic to show new material
                  handleSelectTopic(selectedTopic);
              }
              setUploadingFile(false);
          };
          reader.readAsDataURL(file);
      } catch (err) {
          console.error("File upload failed", err);
          setUploadingFile(false);
      }
  };

  const handleOpenMaterial = (book: Book) => {
      if (book.url) {
          window.open(book.url, '_blank');
      } else if (book.data) {
          // Open Data URI in new tab
          const win = window.open();
          if (win) {
              win.document.write(`<iframe src="${book.data}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
          }
      } else {
          alert(`This is a recommended book: "${book.title}". Please buy it or find it in your local library.`);
      }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 overflow-hidden">
      
      {/* Sidebar: Syllabus Tree */}
      <div className="w-full lg:w-80 flex-shrink-0 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
                <BookOpen className="text-indigo-600" size={20} /> Syllabus Tracker
            </h2>
            <select 
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value as ExamType)}
                className="w-full p-2 text-sm border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
                {Object.values(ExamType).map(e => <option key={e} value={e}>{e}</option>)}
            </select>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
            {isLoadingSyllabus ? (
                <SyllabusSkeleton />
            ) : syllabus?.subjects.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-sm">
                    No syllabus data available for this exam yet.
                </div>
            ) : (
                syllabus?.subjects.map(subject => (
                    <SubjectItem 
                        key={subject.name}
                        subject={subject}
                        expanded={expandedSubject === subject.name}
                        onToggleExpand={handleToggleExpand}
                        selectedTopicId={selectedTopic?.id}
                        onSelectTopic={handleSelectTopic}
                        onToggleStatus={handleToggleStatus}
                    />
                ))
            )}
        </div>
      </div>

      {/* Main Content: Tabs & Reader */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
        {selectedTopic ? (
            <>
                <div className="p-6 border-b border-slate-100 bg-slate-50/30">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 mb-1">{selectedTopic.name}</h1>
                            <div className="flex gap-2 text-xs">
                                 <button 
                                    onClick={() => handleToggleStatus(syllabus?.subjects.find(s => s.topics.some(t => t.id === selectedTopic.id))?.name || "", selectedTopic)}
                                    className={`px-3 py-1 rounded-full font-medium transition-colors ${
                                        selectedTopic.status === 'completed' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 
                                        selectedTopic.status === 'in-progress' ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 
                                        'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                    }`}
                                 >
                                    {selectedTopic.status === 'completed' ? 'Completed' : selectedTopic.status === 'in-progress' ? 'In Progress' : 'Not Started'}
                                 </button>
                                 {selectedTopic.isImportant && <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full font-bold">Important</span>}
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit overflow-x-auto max-w-full">
                        <button
                            onClick={() => setActiveTab('syllabus')}
                            className={`px-3 md:px-4 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                activeTab === 'syllabus' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <div className="flex items-center gap-2"><AlignLeft size={16}/> Syllabus</div>
                        </button>
                        <button
                            onClick={() => setActiveTab('books')}
                            className={`px-3 md:px-4 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                activeTab === 'books' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <div className="flex items-center gap-2"><Library size={16}/> Books</div>
                        </button>
                        <button
                            onClick={() => setActiveTab('short')}
                            className={`px-3 md:px-4 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                activeTab === 'short' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <div className="flex items-center gap-2"><Bookmark size={16}/> Short Notes</div>
                        </button>
                        <button
                            onClick={() => setActiveTab('detailed')}
                            className={`px-3 md:px-4 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                activeTab === 'detailed' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <div className="flex items-center gap-2"><FileText size={16}/> Detailed</div>
                        </button>
                         <button
                            onClick={() => setActiveTab('pyq')}
                            className={`px-3 md:px-4 py-2 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                activeTab === 'pyq' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            <div className="flex items-center gap-2"><GraduationCap size={16}/> PYQs</div>
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 relative bg-white">
                    {loadingDetails || loadingNote ? (
                         <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-10">
                            {loadingDetails ? (
                                <ContentSkeleton />
                            ) : (
                                <>
                                    <Loader2 className="animate-spin text-indigo-600 mb-2" size={32} />
                                    <p className="text-slate-500">Generating comprehensive notes...</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto">
                            {/* SYLLABUS TAB */}
                            {activeTab === 'syllabus' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Topic Breakdown</h3>
                                    {selectedTopic.description ? (
                                        <p className="text-slate-700 leading-relaxed text-base whitespace-pre-line">
                                            {selectedTopic.description}
                                        </p>
                                    ) : (
                                        <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-sm flex flex-col items-center justify-center text-center">
                                            <BookOpen size={32} className="mb-2 opacity-50"/>
                                            <p>No detailed syllabus description available offline for this topic.</p>
                                            <p className="text-xs mt-2">Use the "Short Notes" tab to generate a summary.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* BOOKS & MATERIALS TAB */}
                            {activeTab === 'books' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-bold text-slate-800">Study Material</h3>
                                        <label className={`cursor-pointer px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow hover:bg-indigo-700 transition-colors ${uploadingFile ? 'opacity-50 pointer-events-none' : ''}`}>
                                            {uploadingFile ? <Loader2 className="animate-spin" size={16}/> : <Upload size={16} />}
                                            {uploadingFile ? 'Uploading...' : 'Import PDF/Note'}
                                            <input type="file" accept=".pdf,.txt,.png,.jpg,.jpeg" className="hidden" onChange={handleFileUpload} />
                                        </label>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Standard Books (Metadata & URL) */}
                                        {selectedTopic.books?.filter(b => b.type !== 'User Upload').map((book, idx) => (
                                            <div key={idx} className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex items-start gap-3">
                                                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                                                    <BookOpen size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-slate-800 text-sm">{book.title}</h4>
                                                    <p className="text-xs text-slate-500">{book.author} • {book.type}</p>
                                                    <button onClick={() => handleOpenMaterial(book)} className="mt-2 text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
                                                        {book.url ? <ExternalLink size={12}/> : <Library size={12} />}
                                                        {book.url ? "View Online" : "Find in Library"}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {/* User Uploads (With content) */}
                                        {selectedTopic.books?.filter(b => b.type === 'User Upload').map((book, idx) => (
                                            <div key={idx} className="p-4 border border-indigo-200 bg-indigo-50/50 rounded-xl flex items-start gap-3 relative group">
                                                <div className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold">
                                                    <File size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-slate-800 text-sm">{book.title}</h4>
                                                    <p className="text-xs text-slate-500">{book.type} • Offline Available</p>
                                                    <button onClick={() => handleOpenMaterial(book)} className="mt-2 flex items-center gap-1 text-xs px-3 py-1 bg-white border border-slate-200 rounded-full text-indigo-700 font-medium hover:bg-indigo-50">
                                                        <Eye size={12} /> Read Now
                                                    </button>
                                                </div>
                                            </div>
                                        ))}

                                        {(!selectedTopic.books || selectedTopic.books.length === 0) && (
                                            <div className="col-span-full p-8 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                                                <Library size={32} className="mx-auto mb-2 opacity-50"/>
                                                <p>No books linked to this topic yet.</p>
                                            </div>
                                        )}
                                    </div>
                                    <p className="mt-4 text-xs text-slate-400 flex items-center gap-1">
                                        <CheckCircle size={12} /> Your imported materials are stored securely offline on this device.
                                    </p>
                                </div>
                            )}

                            {/* SHORT NOTES TAB */}
                            {activeTab === 'short' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {currentNote ? (
                                        <div className="prose prose-slate max-w-none prose-headings:text-indigo-900 prose-p:text-slate-700">
                                            <div className="bg-amber-50 p-4 border-l-4 border-amber-400 rounded-r-lg mb-6">
                                                <h4 className="font-bold text-amber-900 m-0 flex items-center gap-2"><Bookmark size={16}/> Quick Revision</h4>
                                                <p className="text-amber-800 text-sm m-0 mt-1">Key formulas and definitions for last-minute review.</p>
                                            </div>
                                            <div className="whitespace-pre-wrap">{currentNote.short}</div>
                                        </div>
                                    ) : (
                                        <EmptyState 
                                            icon={<FileType size={48} />} 
                                            title="No Short Notes Found" 
                                            desc="Generate quick revision notes to summarize this topic." 
                                            action={handleGenerateNote}
                                        />
                                    )}
                                </div>
                            )}

                            {/* DETAILED NOTES TAB */}
                            {activeTab === 'detailed' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {currentNote ? (
                                        <div className="prose prose-slate max-w-none prose-headings:text-indigo-900 prose-p:text-slate-700">
                                            <div className="bg-indigo-50 p-4 border-l-4 border-indigo-500 rounded-r-lg mb-6">
                                                <h4 className="font-bold text-indigo-900 m-0 flex items-center gap-2"><FileText size={16}/> In-Depth Study</h4>
                                                <p className="text-indigo-800 text-sm m-0 mt-1">Comprehensive explanations, derivations, and examples.</p>
                                            </div>
                                            <div className="whitespace-pre-wrap">{currentNote.detailed}</div>
                                        </div>
                                    ) : (
                                        <EmptyState 
                                            icon={<BookOpen size={48} />} 
                                            title="Detailed Notes Missing" 
                                            desc="Generate comprehensive study material to master this topic." 
                                            action={handleGenerateNote}
                                        />
                                    )}
                                </div>
                            )}
                            
                            {/* PYQ TAB (Previous Year Questions) */}
                            {activeTab === 'pyq' && (
                                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {selectedTopic.pyqs && selectedTopic.pyqs.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="bg-slate-900 text-white p-4 rounded-xl mb-6">
                                                <h4 className="font-bold flex items-center gap-2"><Calendar size={18} /> Previous Year Questions</h4>
                                                <p className="text-slate-400 text-sm">Offline archive of past 10 years for {selectedTopic.name}</p>
                                            </div>
                                            
                                            {selectedTopic.pyqs.map((q, idx) => (
                                                <div key={q.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                                        <span className="font-bold text-indigo-700 text-sm flex items-center gap-2">
                                                            <span className="bg-indigo-100 px-2 py-0.5 rounded text-xs">{q.year}</span>
                                                        </span>
                                                        <span className="text-xs text-slate-500 font-mono">ID: {q.id.split('_').pop()}</span>
                                                    </div>
                                                    <div className="p-5">
                                                        <p className="text-slate-800 font-medium leading-relaxed mb-4">{q.question}</p>
                                                        
                                                        <button 
                                                            onClick={() => toggleSolution(q.id)}
                                                            className={`text-sm font-semibold flex items-center gap-2 transition-colors ${expandedSolutions[q.id] ? 'text-slate-600' : 'text-indigo-600'}`}
                                                        >
                                                            {expandedSolutions[q.id] ? <ChevronUp size={16} /> : <HelpCircle size={16} />}
                                                            {expandedSolutions[q.id] ? 'Hide Solution' : 'View Solution'}
                                                        </button>
                                                        
                                                        {expandedSolutions[q.id] && (
                                                            <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-lg animate-in slide-in-from-top-2">
                                                                <div className="font-bold text-green-800 text-sm mb-1">Correct Answer: {q.answer}</div>
                                                                <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{q.explanation}</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                                            <div className="text-slate-300 mb-4"><GraduationCap size={48} /></div>
                                            <h3 className="text-lg font-medium text-slate-600 mb-2">No Offline PYQs Found</h3>
                                            <p className="text-slate-400 max-w-xs mb-6 text-sm">Previous year questions for this specific topic haven't been downloaded yet.</p>
                                            <button className="px-6 py-2.5 bg-slate-200 text-slate-500 rounded-lg font-medium cursor-not-allowed flex items-center gap-2">
                                                Download Pack (Requires Internet)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                {/* Footer Action for Generation */}
                {(activeTab === 'short' || activeTab === 'detailed') && currentNote && (
                     <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                        <button onClick={handleGenerateNote} className="text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-2 transition-colors">
                            <RefreshCw size={14} /> Regenerate / Update Notes
                        </button>
                     </div>
                )}
            </>
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-50">
                <BookOpen size={64} className="text-slate-300 mb-6" />
                <h3 className="text-xl font-bold text-slate-800 mb-2">Select a Topic to Begin</h3>
                <p className="text-slate-500 max-w-md">Choose a subject and topic from the syllabus tree on the left to view syllabus details, revision notes, and track your progress.</p>
            </div>
        )}
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ icon: React.ReactNode, title: string, desc: string, action: () => void }> = ({ icon, title, desc, action }) => (
    <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
        <div className="text-slate-300 mb-4">{icon}</div>
        <h3 className="text-lg font-medium text-slate-600 mb-2">{title}</h3>
        <p className="text-slate-400 max-w-xs mb-6 text-sm">{desc}</p>
        <button 
            onClick={action}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
        >
            <RefreshCw size={16} /> Generate with AI
        </button>
    </div>
);

export default LMR;
