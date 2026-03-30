import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Download, Sparkles, Send, RotateCcw, X, StopCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { GeneratedTrack } from '../types';
import { refinePrompt } from '../services/geminiService';

interface AIGenViewProps {
  generatedTracks: GeneratedTrack[];
  setGeneratedTracks: React.Dispatch<React.SetStateAction<GeneratedTrack[]>>;
  huggingFaceToken: string;
}

export default function AIGenView({ generatedTracks, setGeneratedTracks, huggingFaceToken }: AIGenViewProps) {
  const [prompt, setPrompt] = useState('Atmospheric, soulful lofi beat with warm keys, dusty drum loops, and soft vocal chops. Tempo 80 bpm. Focus on melody.');
  const [dippyInput, setDippyInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTrack, setCurrentTrack] = useState<GeneratedTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerTime, setPlayerTime] = useState('0:00');
  const abortControllerRef = useRef<AbortController | null>(null);

  const presets = [
    { id: 'late-night', label: 'Late Night', text: 'Late Night lofi beat, dark atmospheric, slow tempo 75 bpm, mellow chords, tape hiss, late night vibe' },
    { id: 'cinematic', label: 'Cinematic', text: 'Cinematic orchestral score, epic strings, emotional piano, sweeping brass, intense dramatic mood, film score quality' },
    { id: 'heavy-trap', label: 'Heavy Trap', text: 'Heavy trap beat, hard 808 bass, dark ominous synths, aggressive hi-hats, menacing atmosphere, 140 bpm' },
    { id: 'acoustic', label: 'Acoustic Chill', text: 'Acoustic chill indie folk, warm guitar strumming, gentle percussion, cozy morning vibes, 95 bpm, nostalgic' },
  ];

  const handleRefine = async () => {
    if (!dippyInput.trim()) return;
    const userReq = dippyInput;
    setDippyInput('');
    try {
      const refined = await refinePrompt(prompt, userReq);
      setPrompt(refined || prompt);
    } catch (e) {
      console.error(e);
    }
  };

  const handleGenerate = async () => {
    if (!huggingFaceToken) return;
    setIsGenerating(true);
    setProgress(0);
    
    abortControllerRef.current = new AbortController();

    const interval = setInterval(() => {
      setProgress(prev => Math.min(prev + 1.5, 88));
    }, 600);

    try {
      const response = await fetch('https://api-inference.huggingface.co/models/facebook/musicgen-stereo-medium', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${huggingFaceToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ inputs: prompt, parameters: { duration: 20 } }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) throw new Error('Generation failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const newTrack: GeneratedTrack = {
        id: Date.now(),
        name: prompt.slice(0, 35) + '...',
        url,
        prompt: prompt.slice(0, 60),
      };

      setGeneratedTracks(prev => [newTrack, ...prev]);
      setCurrentTrack(newTrack);
      setIsPlaying(true);
      setProgress(100);
      toast.success('Track generated successfully!');
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        toast.info('Generation cancelled');
      } else {
        toast.error('Generation error: ' + (e as Error).message);
      }
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
      abortControllerRef.current = null;
      setTimeout(() => setProgress(0), 1500);
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  return (
    <div className={`flex-1 flex flex-col bg-[#110f17] overflow-hidden relative transition-all duration-300 ${currentTrack ? 'pb-[88px]' : ''}`}>
      <div className="flex-1 flex flex-row gap-3 p-3 overflow-hidden min-h-0">
        {/* Left Column */}
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto no-scrollbar pb-[120px]">
            <div className="bg-[#1a1625] border border-[#2d2640] rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-black tracking-[2px] uppercase text-[#ff9933]">Prompt Editor</h2>
                <div className="flex gap-2">
                  <button className="p-2 bg-[#14101d] border border-[#2d2640] rounded-lg text-gray-500 hover:text-white transition-colors">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-[#14101d] border border-[#2d2640] rounded-2xl p-4 min-h-[180px] shadow-inner">
                <textarea
                  className="w-full bg-transparent border-none text-gray-300 text-[15px] leading-relaxed resize-none min-h-[150px] focus:outline-none font-medium"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your music..."
                />
              </div>
            </div>

            <div className="bg-[#1a1625] border border-[#2d2640] rounded-2xl p-5">
              <h2 className="text-[11px] font-black tracking-[2px] uppercase text-gray-500 mb-4">Style Presets</h2>
              <div className="grid grid-cols-2 gap-3">
                {presets.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => setPrompt(preset.text)}
                    className={`relative overflow-hidden rounded-xl p-4 text-[13px] font-bold text-white transition-all active:scale-95 group ${
                      preset.id.includes('purple') || preset.id === 'late-night' || preset.id === 'heavy-trap'
                        ? 'bg-gradient-to-br from-[#a855f7] to-[#6366f1]'
                        : 'bg-gradient-to-br from-[#60a5fa] to-[#3b82f6]'
                    }`}
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      {preset.label}
                      <Sparkles className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>

            {generatedTracks.length > 0 && (
              <div className="bg-[#1a1625] border border-[#2d2640] rounded-2xl p-5">
                <span className="text-[11px] text-gray-500 font-black tracking-[2px] uppercase mb-4 block">Recent Generations</span>
                <div className="space-y-3">
                  {generatedTracks.map((track, i) => (
                    <div key={track.id} className={`bg-[#14101d] border border-[#2d2640] rounded-2xl p-3 flex items-center gap-3 transition-all hover:border-[#ff9933]/50 ${currentTrack?.id === track.id ? 'border-[#ff9933] shadow-[0_0_20px_rgba(255,153,51,0.15)]' : ''}`}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 bg-gradient-to-br from-[#f97316] to-[#ea580c] shadow-lg">
                        🎵
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] text-white font-bold truncate uppercase tracking-wide">{track.name}</div>
                        <div className="text-[10px] text-gray-500 truncate mt-0.5 font-medium">{track.prompt}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            setCurrentTrack(track);
                            setIsPlaying(true);
                          }}
                          className="w-9 h-9 rounded-full bg-[#3b82f6] text-white flex items-center justify-center shrink-0 shadow-lg hover:scale-105 transition-transform"
                        >
                          <Play className="w-4 h-4 fill-current" />
                        </button>
                        <a href={track.url} download={`dipp-${track.id}.wav`} className="w-9 h-9 rounded-full bg-[#1e192c] border border-[#2d2640] text-[#00cccc] flex items-center justify-center hover:bg-[#2d2640] transition-colors">
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        {/* History Sidebar */}
        <div className="w-[88px] shrink-0 bg-[#1e192c] rounded-xl p-2 flex flex-col overflow-y-auto no-scrollbar">
          <h3 className="text-[13px] font-semibold text-center border-b border-[#2d2640] pb-2 mb-2.5">History</h3>
          <div className="space-y-3.5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex flex-col items-center gap-1 cursor-pointer group">
                <div className="w-[68px] h-[36px] bg-[#14101d] rounded-lg border border-[#2d2640] overflow-hidden flex items-center justify-center group-hover:border-[#a855f7] transition-colors">
                  <svg viewBox="0 0 60 20" fill="none" stroke="currentColor" strokeWidth="1.5" preserveAspectRatio="none" className="w-[90%] h-[70%] text-[#a855f7]">
                    <path d="M0 10 Q5 4 10 10 T20 10 T30 10 T40 10 T50 10 T60 10" />
                  </svg>
                </div>
                <div className="text-[9px] text-gray-400 text-center leading-tight">Deep House</div>
                <div className="text-[9px] text-gray-500 mt-0.5">▶</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dippy Input Row */}
      <div className="bg-[#1a1625] border border-[#2d2640] rounded-xl p-2.5 flex items-center gap-2.5 mx-3 mb-2 shrink-0">
        <div className="text-[18px]">🤖</div>
        <input
          className="flex-1 bg-transparent border-none text-gray-400 text-[13px] focus:outline-none"
          placeholder="Ask Dippy to refine your prompt..."
          value={dippyInput}
          onChange={(e) => setDippyInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleRefine()}
        />
        <button onClick={handleRefine} className="w-8 h-8 rounded-full bg-[#3b82f6] text-white flex items-center justify-center shrink-0">
          <Send className="w-4 h-4" />
        </button>
      </div>

      {/* Generate Button */}
      <div className="px-3 pb-2">
        {isGenerating && (
          <div className="h-1 bg-[#14101d] rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-[#ff9933] to-[#00cccc] transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        )}
        <button
          onClick={isGenerating ? handleCancel : handleGenerate}
          disabled={!huggingFaceToken}
          className={`w-full p-3.5 rounded-xl text-white font-bold text-[14px] flex items-center justify-center gap-2 transition-all ${
            isGenerating 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-gradient-to-r from-[#a855f7] to-[#3b82f6] hover:brightness-110'
          } disabled:opacity-50`}
        >
          {isGenerating ? (
            <>
              <StopCircle className="w-4 h-4" />
              Stop Generation
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Track (20s)
            </>
          )}
        </button>
      </div>

      {/* Bottom Player */}
      <AnimatePresence>
        {currentTrack && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 bg-[#1a1625] border-t border-[#2d2640] rounded-t-[20px] p-3 z-[100] shadow-[0_-4px_20px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-center gap-3">
              <div className="flex-1 h-11 bg-[#14101d] rounded-lg border border-[#2d2640] overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[#a855f7]/50 to-[#3b82f6]/50 animate-[waveShift_2s_ease-in-out_infinite_alternate]" />
                <svg viewBox="0 0 300 44" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                  <path d="M0 22 L5 10 L10 34 L15 8 L20 30 L25 5 L30 35 L35 12 L40 28 L45 6 L50 32 L55 14 L60 26 L65 8 L70 34 L75 10 L80 28 L85 6 L90 32 L95 12 L100 26 L105 8 L110 34 L115 10 L120 28 L125 6 L130 32 L135 12 L140 26 L145 8 L150 34 L155 10 L160 28 L165 6 L170 32 L175 12 L180 26 L185 8 L190 34 L195 10 L200 28 L205 6 L210 32 L215 12 L220 26 L225 8 L230 34 L235 10 L240 28 L245 6 L250 32 L255 12 L260 26 L265 8 L270 34 L275 10 L280 28 L285 6 L290 32 L295 12 L300 22" stroke="url(#pg)" fill="none" strokeWidth="2" />
                  <defs>
                    <linearGradient id="pg" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="w-[52px] h-[52px] rounded-full p-0.5 bg-gradient-to-br from-[#a855f7] to-[#3b82f6] shrink-0">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-full h-full rounded-full bg-[#1a1625] flex items-center justify-center"
                >
                  {isPlaying ? <Square className="w-5 h-5 fill-white text-white" /> : <Play className="w-5 h-5 fill-white text-white" />}
                </button>
              </div>
              <div className="flex flex-col gap-1">
                <button className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-[#2d2640] text-gray-400 hover:text-white transition-colors">
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setCurrentTrack(null)}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 hover:bg-red-500/20 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-[12px] text-gray-300 mt-1.5">
              Generating: <span className="text-white font-semibold">{currentTrack.name}</span> — <span className="text-white font-semibold">{playerTime}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
