import React, { useState } from 'react';
import { translateContent } from '../services/geminiService';
import { SUPPORTED_LANGUAGES } from '../types';
import { Globe, ArrowRight, Copy, Check, Loader2 } from 'lucide-react';

const Stitch: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [targetLang, setTargetLang] = useState('Hindi');
  const [outputText, setOutputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText) return;
    setLoading(true);
    try {
      const result = await translateContent(inputText, targetLang);
      setOutputText(result || '');
    } catch (err) {
      console.error(err);
      alert('Translation failed.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Globe className="text-blue-600" />
            Stitch Content Adapter
          </h2>
          <p className="text-sm text-slate-500 mt-1">Translate and localize educational material across 22+ languages.</p>
        </div>
        
        <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-600">Target Language:</span>
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
            >
              {SUPPORTED_LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {/* Input */}
        <div className="p-6 flex flex-col">
          <label className="text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">Source Content</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your English content here..."
            className="flex-1 w-full bg-slate-50 p-4 rounded-xl border-0 focus:ring-2 focus:ring-blue-500/20 resize-none outline-none text-slate-700 leading-relaxed"
          />
        </div>

        {/* Output */}
        <div className="p-6 flex flex-col bg-blue-50/30 relative">
          <div className="flex items-center justify-between mb-2">
             <label className="text-sm font-semibold text-blue-600 uppercase tracking-wider">Localized Output</label>
             {outputText && (
               <button onClick={copyToClipboard} className="text-slate-400 hover:text-blue-600 transition-colors">
                 {copied ? <Check size={18} /> : <Copy size={18} />}
               </button>
             )}
          </div>
          
          <div className="flex-1 w-full bg-white p-4 rounded-xl border border-blue-100 text-slate-800 leading-relaxed overflow-y-auto shadow-sm relative">
            {loading ? (
               <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                  <Loader2 className="animate-spin text-blue-500" size={32} />
               </div>
            ) : outputText ? (
                <div style={{ whiteSpace: 'pre-wrap' }}>{outputText}</div>
            ) : (
                <span className="text-slate-400 italic">Translation will appear here...</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
        <button
          onClick={handleTranslate}
          disabled={loading || !inputText}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-md flex items-center gap-2 disabled:opacity-50 transition-all"
        >
          {loading ? 'Translating...' : 'Translate & Adapt'} 
          {!loading && <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
};

export default Stitch;