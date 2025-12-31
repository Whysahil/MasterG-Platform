
import React, { useRef, useState, useEffect } from 'react';
import { analyzeImage } from '../services/geminiService';
import { Eraser, Pencil, Sparkles, Trash2, Download } from 'lucide-react';

const Whiteboard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Handle High DPI Screens (Retina) for crisp lines on mobile
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.parentElement?.getBoundingClientRect();
      
      if (rect) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.scale(dpr, dpr); // Scale down for CSS pixels
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, rect.width, rect.height);
        }
        
        // Ensure CSS size matches logical size
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      }
    }
  }, []);

  // --- MOUSE EVENTS ---
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? 20 : lineWidth;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // --- TOUCH EVENTS (MOBILE/TABLET) ---
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault(); // Prevent scrolling
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.beginPath();
    ctx.moveTo(touch.clientX - rect.left, touch.clientY - rect.top);
    setIsDrawing(true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? 20 : lineWidth;
    ctx.lineTo(touch.clientX - rect.left, touch.clientY - rect.top);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect(); // Use rect for logical size
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);
    setAnalysis(null);
  };

  const analyzeCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsLoading(true);
    try {
      const base64 = canvas.toDataURL('image/png');
      const result = await analyzeImage(base64, "Analyze this whiteboard drawing. If it's a math problem, solve it. If it's a diagram, explain it. If it's text, summarize it. Keep it educational and encouraging.");
      setAnalysis(result || "Could not analyze.");
    } catch (error) {
      console.error(error);
      setAnalysis("Error analyzing whiteboard.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm overflow-hidden touch-none">
      {/* Toolbar - Responsive Layout */}
      <div className="p-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white z-10">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
                onClick={() => setTool('pen')}
                className={`p-2 rounded-md transition-all ${tool === 'pen' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
            >
                <Pencil size={18} />
            </button>
            <button
                onClick={() => setTool('eraser')}
                className={`p-2 rounded-md transition-all ${tool === 'eraser' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-indigo-600'}`}
            >
                <Eraser size={18} />
            </button>
          </div>
          
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-9 h-9 rounded-lg cursor-pointer border-2 border-slate-100 p-0.5"
            disabled={tool === 'eraser'}
          />
          <input
            type="range"
            min="1"
            max="20"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
            className="w-20 md:w-32 accent-indigo-600"
            disabled={tool === 'eraser'}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={clearCanvas}
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Clear Board"
          >
            <Trash2 size={20} />
          </button>
          <button
            onClick={analyzeCanvas}
            disabled={isLoading}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg flex items-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-md active:scale-95"
          >
            <Sparkles size={18} className={isLoading ? "animate-spin" : ""} />
            <span className="font-medium text-sm hidden sm:inline">{isLoading ? 'Thinking...' : 'AI Analyze'}</span>
            <span className="font-medium text-sm sm:hidden">{isLoading ? '...' : 'AI'}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-slate-50 cursor-crosshair overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={stopDrawing}
          className="w-full h-full touch-none"
        />
        
        {analysis && (
          <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-xl border border-indigo-100 animate-in slide-in-from-bottom-5 z-20">
            <h3 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-500" />
              AI Insight
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed max-h-40 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-indigo-200">
              {analysis}
            </p>
            <button 
              onClick={() => setAnalysis(null)}
              className="mt-3 w-full py-2 text-xs font-medium text-slate-500 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Whiteboard;
