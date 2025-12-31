import React, { useState } from 'react';
import { generateEducationalImage } from '../services/geminiService';
import { Image as ImageIcon, Download, Share2, Sparkles, Loader2 } from 'lucide-react';

const PosterGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    setLoading(true);
    try {
      // Enhancing prompt for educational poster style
      const enhancedPrompt = `A high-quality, educational infographic poster about: ${prompt}. Clean vector style, visually engaging for students, clear illustrations, vibrant colors, suitable for a classroom wall.`;
      const result = await generateEducationalImage(enhancedPrompt);
      setImageSrc(result);
    } catch (err) {
      console.error(err);
      alert('Failed to generate poster.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      <div className="w-full lg:w-1/3 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <ImageIcon className="text-purple-600" />
          Poster Studio
        </h2>
        <p className="text-slate-600 mb-6 text-sm">Create visual aids for your classroom instantly.</p>
        
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Describe the Poster</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. The Water Cycle with arrows showing evaporation and precipitation..."
              className="w-full h-32 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none resize-none"
            />
          </div>
          
          <button
            type="submit"
            disabled={loading || !prompt}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-medium shadow-lg shadow-purple-200 flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
            {loading ? 'Designing...' : 'Generate Poster'}
          </button>
        </form>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">Tips</h3>
          <div className="space-y-2 text-sm text-slate-600">
            <p className="flex gap-2"><span className="text-purple-500">•</span> Be specific about the visual elements.</p>
            <p className="flex gap-2"><span className="text-purple-500">•</span> Mention the art style (e.g., "Minimalist vector", "Watercolor").</p>
            <p className="flex gap-2"><span className="text-purple-500">•</span> Specify the target audience age group.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden relative flex items-center justify-center">
        {loading ? (
          <div className="text-center">
            <div className="inline-block relative">
               <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-slate-400 mt-4 animate-pulse">Rendering high-resolution artwork...</p>
          </div>
        ) : imageSrc ? (
          <div className="relative w-full h-full p-4 flex items-center justify-center">
             <img src={imageSrc} alt="Generated Poster" className="max-h-full max-w-full object-contain rounded-lg shadow-2xl" />
             <div className="absolute top-6 right-6 flex gap-2">
                <a href={imageSrc} download="masterg-poster.png" className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-lg transition-colors">
                  <Download size={20} />
                </a>
             </div>
          </div>
        ) : (
          <div className="text-center text-slate-600">
            <ImageIcon size={64} className="mx-auto mb-4 opacity-20" />
            <p>Your masterpiece will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PosterGen;