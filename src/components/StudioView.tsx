import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Plus, Music, Upload, Sun, Keyboard, Folder, LayoutGrid, Settings, Bot, Download, RotateCcw, Menu, Mic, Wand2, MessageSquare, Send, ChevronLeft, User, Volume2, Sliders, Sparkles, Mic2, FileText, Home, Search, X, Copy, Edit2, GripVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track, Clip } from '../types';
import { dippyChat } from '../services/geminiService';

const Waveform = ({ color, seed }: { color: string; seed: string }) => {
  const bars = 40;
  // Create a more complex hash for better "randomness"
  const hash = seed.split('').reduce((acc, char, i) => acc + char.charCodeAt(0) * (i + 1), 0);
  
  return (
    <div className="w-full h-full flex items-center justify-around px-1 gap-[1px]">
      {Array.from({ length: bars }).map((_, i) => {
        // More complex deterministic height for a "real" waveform look
        const h1 = Math.sin(i * 0.2 + hash * 0.1);
        const h2 = Math.sin(i * 0.5 + hash * 0.2);
        const h3 = Math.sin(i * 1.1 + hash * 0.3);
        const noise = Math.sin(i * 5 + hash) * 0.1;
        
        const h = Math.abs(h1 * 0.4 + h2 * 0.3 + h3 * 0.2 + noise) + 0.1;
        
        return (
          <div 
            key={i} 
            className="flex-1 rounded-full transition-all duration-500" 
            style={{ 
              height: `${Math.min(95, Math.max(10, h * 120))}%`, 
              backgroundColor: color,
              opacity: 0.6 + (h * 0.4)
            }} 
          />
        );
      })}
    </div>
  );
};

interface StudioViewProps {
  tracks: Track[];
  selectedTrackId: string | null;
  setSelectedTrackId: (id: string | null) => void;
  updateTrack: (id: string, updates: Partial<Track>) => void;
  setTracks: React.Dispatch<React.SetStateAction<Track[]>>;
  playheadPos: number;
  currentTime: string;
  isPlaying: boolean;
}

export default function StudioView({ 
  tracks, 
  selectedTrackId, 
  setSelectedTrackId, 
  updateTrack, 
  setTracks,
  playheadPos,
  currentTime,
  isPlaying
}: StudioViewProps) {
  const [dippyMsg, setDippyMsg] = useState('Try adding a harmony to the vocals with the magic wand.');
  const [isDippyOpen, setIsDippyOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [isMagicActive, setIsMagicActive] = useState(false);
  const [isAddTrackOpen, setIsAddTrackOpen] = useState(false);
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackColor, setNewTrackColor] = useState('#ff9933');
  const [activeKey, setActiveKey] = useState<number | null>(null);
  
  // Clip Editing State
  const [selectedClip, setSelectedClip] = useState<{ trackId: string, clipId: string } | null>(null);
  const [dragState, setDragState] = useState<{
    type: 'move' | 'resize-right' | 'resize-left';
    trackId: string;
    clipId: string;
    initialX: number;
    initialStart: number;
    initialDuration: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const BEATS_TOTAL = 32;

  const handleClipMouseDown = (e: React.MouseEvent, trackId: string, clip: Clip, type: 'move' | 'resize-right' | 'resize-left') => {
    e.stopPropagation();
    
    let targetClipId = clip.id;
    let initialStart = clip.start;

    // Alt + Drag to duplicate
    if (type === 'move' && e.altKey) {
      const newId = `c${Date.now()}`;
      targetClipId = newId;
      setTracks(prev => prev.map(t => {
        if (t.id !== trackId) return t;
        return {
          ...t,
          clips: [...t.clips, { ...clip, id: newId, name: `${clip.name} (Copy)` }]
        };
      }));
    }

    setSelectedClip({ trackId, clipId: targetClipId });
    
    setDragState({
      type,
      trackId,
      clipId: targetClipId,
      initialX: e.clientX,
      initialStart: initialStart,
      initialDuration: clip.duration
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedClip) return;
      
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteClip(selectedClip.trackId, selectedClip.clipId);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        duplicateClip(selectedClip.trackId, selectedClip.clipId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedClip, tracks]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragState || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const deltaX = e.clientX - dragState.initialX;
      const beatsDelta = (deltaX / rect.width) * BEATS_TOTAL;

      setTracks(prev => prev.map(track => {
        if (track.id !== dragState.trackId) return track;
        
        return {
          ...track,
          clips: track.clips.map(clip => {
            if (clip.id !== dragState.clipId) return clip;

            if (dragState.type === 'move') {
              const newStart = Math.max(0, Math.min(BEATS_TOTAL - clip.duration, dragState.initialStart + beatsDelta));
              // Snap to 0.25 beats
              const snappedStart = Math.round(newStart * 4) / 4;
              return { ...clip, start: snappedStart };
            } else if (dragState.type === 'resize-right') {
              const newDuration = Math.max(0.25, dragState.initialDuration + beatsDelta);
              const snappedDuration = Math.round(newDuration * 4) / 4;
              return { ...clip, duration: snappedDuration };
            } else if (dragState.type === 'resize-left') {
              const newStart = Math.max(0, Math.min(dragState.initialStart + dragState.initialDuration - 0.25, dragState.initialStart + beatsDelta));
              const snappedStart = Math.round(newStart * 4) / 4;
              const newDuration = dragState.initialDuration - (snappedStart - dragState.initialStart);
              return { ...clip, start: snappedStart, duration: newDuration };
            }
            return clip;
          })
        };
      }));
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    if (dragState) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, setTracks]);

  const duplicateClip = (trackId: string, clipId: string) => {
    const newId = `c${Date.now()}`;
    setTracks(prev => prev.map(track => {
      if (track.id !== trackId) return track;
      const clip = track.clips.find(c => c.id === clipId);
      if (!clip) return track;

      const newClip: Clip = {
        ...clip,
        id: newId,
        start: clip.start + clip.duration,
        name: `${clip.name} (Copy)`
      };

      return {
        ...track,
        clips: [...track.clips, newClip]
      };
    }));
    setSelectedClip({ trackId, clipId: newId });
  };

  const renameClip = (trackId: string, clipId: string) => {
    const track = tracks.find(t => t.id === trackId);
    const clip = track?.clips.find(c => c.id === clipId);
    if (!clip) return;
    
    const newName = prompt('Enter new clip name:', clip.name);
    if (newName !== null) {
      setTracks(prev => prev.map(t => {
        if (t.id !== trackId) return t;
        return {
          ...t,
          clips: t.clips.map(c => c.id === clipId ? { ...c, name: newName || c.name } : c)
        };
      }));
    }
  };

  const deleteClip = (trackId: string, clipId: string) => {
    setTracks(prev => prev.map(track => {
      if (track.id !== trackId) return track;
      return {
        ...track,
        clips: track.clips.filter(c => c.id !== clipId)
      };
    }));
    setSelectedClip(null);
  };

  const handleDippyReply = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setDippyMsg('Dippy is thinking...');
    try {
      const reply = await dippyChat([{ role: 'user', content: userMsg }]);
      setDippyMsg(reply || '🎛️ Great idea! Try it out.');
    } catch (e) {
      setDippyMsg('Connection dropped — retry! 📡');
    }
  };

  const triggerMagic = () => {
    const tips = [
      'Adding a harmony layer to the vocals would lift this chorus.',
      'Try a subtle reverb tail on the drums for space.',
      'The bass and kick could use sidechain compression here.',
      'This melody wants a counter-melody in the synth track.',
      'Automate the filter cutoff on the synth for movement.',
      'A vocal chop sample here would add texture.',
    ];
    setDippyMsg(tips[Math.floor(Math.random() * tips.length)]);
    setIsDippyOpen(true);
    setIsMagicActive(true);
    setTimeout(() => setIsMagicActive(false), 600);
  };

  const toggleMute = (id: string) => {
    const track = tracks.find(t => t.id === id);
    if (track) updateTrack(id, { isMuted: !track.isMuted });
  };

  const toggleSolo = (id: string) => {
    const track = tracks.find(t => t.id === id);
    if (!track) return;

    const newSoloState = !track.isSolo;
    
    setTracks(prev => {
      const updated = prev.map(t => {
        if (t.id === id) {
          return { ...t, isSolo: newSoloState, isMuted: false };
        }
        // If we are soloing this one, others should be muted (unless they are also soloed, but we only allow one solo for now or multiple?)
        // Standard DAW allows multiple solos. If multiple solos, only non-soloed are muted.
        return t;
      });

      const anySolo = updated.some(t => t.isSolo);
      return updated.map(t => {
        if (anySolo) {
          return { ...t, isMuted: !t.isSolo };
        } else {
          return { ...t, isMuted: false };
        }
      });
    });
  };

  const removeTrack = (id: string) => {
    if (tracks.length <= 1) return;
    setTracks(prev => prev.filter(t => t.id !== id));
    if (selectedTrackId === id) {
      setSelectedTrackId(tracks.find(t => t.id !== id)?.id || null);
    }
  };

  const handleAddTrack = () => {
    const id = (tracks.length + 1).toString();
    const newTrack: Track = {
      id,
      name: newTrackName || `Track ${id}`,
      type: 'synth',
      color: newTrackColor,
      volume: 75,
      pan: 0,
      reverb: 0,
      delay: 0,
      compression: 0,
      eq: 0,
      isMuted: false,
      isSolo: false,
      clips: [{ id: `c${Date.now()}`, name: newTrackName || `Track ${id}`, start: 0, duration: 4.4 }]
    };
    setTracks(prev => [...prev, newTrack]);
    setSelectedTrackId(id);
    setIsAddTrackOpen(false);
    setNewTrackName('');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative bg-[#0b0c16]">
      <div className="flex-1 flex overflow-hidden relative">
          {/* Track Sidebar */}
          <div className="w-[120px] shrink-0 bg-[#0f131f] border-r border-white/5 flex flex-col z-10 overflow-hidden">
            <div className="p-2.5 border-b border-white/5 flex items-center justify-between bg-[#141625]">
              <span className="text-[10px] font-black text-gray-500 tracking-[1.5px] uppercase">TRACKS</span>
              <button 
                onClick={() => setIsAddTrackOpen(true)}
                className="w-6 h-6 rounded-lg bg-[#ff9933]/10 border border-[#ff9933]/30 text-[#ff9933] flex items-center justify-center hover:bg-[#ff9933]/20 transition-all shadow-[0_0_10px_rgba(255,153,51,0.1)]"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {tracks.map(track => (
                <div
                  key={track.id}
                  onClick={() => setSelectedTrackId(track.id)}
                  className={`h-[72px] flex flex-col justify-between p-2.5 border-b border-white/5 border-l-[3px] transition-all cursor-pointer ${
                    selectedTrackId === track.id ? 'bg-[#ff9933]/10' : 'hover:bg-white/[0.03]'
                  }`}
                  style={{ borderLeftColor: track.color }}
                >
                  <div className="text-[11px] font-black text-gray-200 truncate uppercase tracking-tight">
                    {track.name}
                  </div>
                  <div className="flex-1 flex items-center">
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden relative">
                      <div className="h-full bg-white/20 w-[60%]" />
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleMute(track.id); }}
                      className={`w-6 h-5 rounded-[4px] flex items-center justify-center text-[9px] font-black transition-all ${track.isMuted ? 'bg-red-500 text-white shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'bg-white/10 text-gray-500'}`}
                    >
                      M
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleSolo(track.id); }}
                      className={`w-6 h-5 rounded-[4px] flex items-center justify-center text-[9px] font-black transition-all ${track.isSolo ? 'bg-cyan-400 text-black shadow-[0_0_8px_rgba(34,211,238,0.4)]' : 'bg-white/10 text-gray-500'}`}
                    >
                      S
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeTrack(track.id); }}
                      className="w-6 h-5 rounded-[4px] flex items-center justify-center text-[9px] font-bold bg-white/5 text-gray-600 hover:text-red-400 transition-all ml-auto"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {/* Master Sidebar Section */}
            <div className="mt-auto border-t border-white/10 bg-[#0d0e18] p-2.5 h-[84px] flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-[#ff9933] tracking-[2px] uppercase">MASTER</span>
                <div className="flex gap-1">
                  <div className="w-1.5 h-4 bg-green-500/40 rounded-full" />
                  <div className="w-1.5 h-4 bg-green-500/40 rounded-full" />
                </div>
              </div>
              <div className="flex-1 flex items-center">
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden relative">
                  <div className="h-full bg-gradient-to-r from-[#ff9933] to-[#ea580c] w-[75%] shadow-[0_0_10px_rgba(255,153,51,0.3)]" />
                </div>
              </div>
              <div className="flex items-center justify-between text-[8px] font-bold text-gray-500">
                <span>-INF</span>
                <span>0.0 dB</span>
              </div>
            </div>
          </div>

        {/* Timeline Main */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          {/* Ruler */}
          <div className="h-[22px] bg-[#0d0e18] border-b border-white/10 relative shrink-0 overflow-hidden">
            <div className="absolute inset-0 flex">
              {Array.from({ length: 32 }).map((_, i) => (
                <div key={i} className="flex-1 border-l border-white/5 flex flex-col justify-end pb-0.5 pl-1">
                  {i % 4 === 0 ? (
                    <>
                      <div className="w-[1px] h-2.5 bg-gray-500/50" />
                      <span className="text-[8px] text-gray-500 font-bold">{Math.floor(i / 4) + 1}</span>
                    </>
                  ) : (
                    <div className="w-[1px] h-1.5 bg-gray-500/30" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Tracks Area */}
          <div 
            ref={containerRef}
            className="flex-1 relative overflow-y-auto no-scrollbar"
            onClick={() => setSelectedClip(null)}
          >
            {/* Grid Lines */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03]" 
                style={{ 
                  backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                  backgroundSize: `${100 / BEATS_TOTAL}% 72px`
                }} 
              />
              <div className="absolute inset-0 flex">
                {Array.from({ length: BEATS_TOTAL }).map((_, i) => (
                  <div key={i} className={`flex-1 border-l ${i % 4 === 0 ? 'border-white/10' : 'border-white/5'}`} />
                ))}
              </div>
            </div>

            {/* Tracks */}
            <div className="flex flex-col relative z-5">
              {tracks.map(track => (
                <div 
                  key={track.id} 
                  className={`h-[72px] border-b border-white/5 relative z-5 transition-all duration-300 ${
                    track.isMuted ? 'opacity-30 grayscale-[0.5]' : 'opacity-100'
                  } ${selectedTrackId === track.id ? 'bg-[#ff9933]/[0.03]' : ''}`}
                >
                  {track.clips.map(clip => {
                    const isSelected = selectedClip?.clipId === clip.id;
                    return (
                      <div
                        key={clip.id}
                        onMouseDown={(e) => handleClipMouseDown(e, track.id, clip, 'move')}
                        className={`absolute top-1.5 bottom-1.5 rounded-md overflow-hidden border-[1.5px] flex flex-col cursor-move hover:brightness-110 transition-all ${
                          isSelected ? 'ring-2 ring-white/50 z-10' : ''
                        }`}
                        style={{
                          left: `${(clip.start / BEATS_TOTAL) * 100}%`,
                          width: `${(clip.duration / BEATS_TOTAL) * 100}%`,
                          backgroundColor: `${track.color}22`,
                          borderColor: track.color
                        }}
                      >
                        <div className="px-1.5 py-0.5 text-[9px] font-bold border-b border-white/10 shrink-0 flex items-center justify-between" style={{ backgroundColor: `${track.color}33`, color: '#fed7aa' }}>
                          <div className="flex items-center gap-1 min-w-0">
                            <GripVertical className="w-2.5 h-2.5 opacity-40 shrink-0" />
                            <span className="truncate">{clip.name}</span>
                          </div>
                          {isSelected && (
                            <div className="flex gap-1.5 ml-2">
                              <button 
                                onClick={(e) => { e.stopPropagation(); renameClip(track.id, clip.id); }}
                                className="hover:text-white transition-colors"
                                title="Rename"
                              >
                                <Edit2 className="w-2.5 h-2.5" />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); duplicateClip(track.id, clip.id); }}
                                className="hover:text-white transition-colors"
                                title="Duplicate (Ctrl+D)"
                              >
                                <Copy className="w-2.5 h-2.5" />
                              </button>
                              <button 
                                onClick={(e) => { e.stopPropagation(); deleteClip(track.id, clip.id); }}
                                className="hover:text-red-400 transition-colors"
                                title="Delete"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 overflow-hidden p-1 pointer-events-none">
                          <Waveform color={track.color} seed={clip.id} />
                        </div>
                        
                        {/* Resize Handles */}
                        <div 
                          className="absolute left-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-white/20"
                          onMouseDown={(e) => handleClipMouseDown(e, track.id, clip, 'resize-left')}
                        />
                        <div 
                          className="absolute right-0 top-0 bottom-0 w-1.5 cursor-ew-resize hover:bg-white/20"
                          onMouseDown={(e) => handleClipMouseDown(e, track.id, clip, 'resize-right')}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
              {/* Master Timeline Row */}
              <div className="h-[84px] border-t border-white/10 bg-[#0d0e18]/50 relative z-5">
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                  <span className="text-[40px] font-black tracking-[20px] text-white">MASTER</span>
                </div>
              </div>
            </div>

            {/* Playhead */}
            <div 
              className="absolute top-0 bottom-0 w-[1.5px] bg-white z-20 pointer-events-none shadow-[0_0_4px_rgba(255,255,255,0.6)]"
              style={{ left: `${playheadPos}%` }}
            >
              <div className="absolute top-[-1px] left-[-8px] w-[17px] h-[17px] bg-white [clip-path:polygon(0_0,100%_0,100%_70%,50%_100%,0_70%)]" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] font-bold px-1.5 py-0.5 rounded-b-md whitespace-nowrap">
                {currentTime.split('.')[0]}
              </div>
            </div>
          </div>
        </div>

        {/* Mixer Panel */}
        <div className="w-[88px] bg-[#1c1f2e] border-l border-white/10 flex flex-col shrink-0 overflow-y-auto no-scrollbar">
          <div className="p-2 border-b border-white/10 text-[9px] text-cyan-400 font-bold tracking-widest text-center">MIXER</div>
          <div className="flex-1 flex flex-col">
            {tracks.map(track => (
              <div key={track.id} className="p-1.5 border-b border-white/5 flex flex-col items-center gap-1">
                <div className="text-[8px] font-bold truncate w-full text-center" style={{ color: track.color }}>
                  {track.name.slice(0, 3).toUpperCase()}
                </div>
                <div className="fm-knob">
                  <div 
                    className="needle" 
                    style={{ 
                      backgroundColor: track.color, 
                      transform: `translateX(-50%) translateY(-100%) rotate(${(track.volume - 50) * 1.8}deg)` 
                    }} 
                  />
                </div>
                <div className="flex gap-0.5 h-11 w-full items-end">
                  <div className="relative flex-1 h-full bg-[#0d0e18] rounded-[3px] overflow-hidden">
                    <div 
                      className="absolute bottom-0 w-full transition-all duration-150" 
                      style={{ height: `${track.volume}%`, backgroundColor: track.color }} 
                    />
                    <div 
                      className="absolute w-3 h-3 bg-gray-200 rounded-full left-1/2 -translate-x-1/2 shadow-md z-10" 
                      style={{ bottom: `calc(${track.volume}% - 6px)` }} 
                    />
                  </div>
                  <div className="fm-meter">
                    <div className="w-full bg-red-500/40 h-[12%]" />
                    <div className="w-full bg-yellow-500/60 h-[20%]" />
                    <div 
                      className={`w-full bg-green-500 transition-all duration-75 ${isPlaying && !track.isMuted ? 'animate-[meterPulse_0.5s_infinite]' : ''}`} 
                      style={{ height: track.isMuted ? '5%' : '40%' }} 
                    />
                  </div>
                  <div className="fm-meter">
                    <div className="w-full bg-red-500/40 h-[12%]" />
                    <div className="w-full bg-yellow-500/60 h-[20%]" />
                    <div 
                      className={`w-full bg-green-500 transition-all duration-75 ${isPlaying && !track.isMuted ? 'animate-[meterPulse_0.6s_infinite]' : ''}`} 
                      style={{ height: track.isMuted ? '5%' : '38%' }} 
                    />
                  </div>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={track.volume} 
                  onChange={(e) => updateTrack(track.id, { volume: parseInt(e.target.value) })}
                  className="w-full mt-1"
                />
              </div>
            ))}
          </div>
          {/* Master Channel */}
          <div className="p-1.5 border-t border-white/10 mt-auto bg-[#1a1b26]">
            <div className="text-[8px] font-bold text-white text-center mb-1">MASTER</div>
            <div className="fm-knob mx-auto mb-1">
              <div className="needle bg-cyan-400" style={{ transform: 'translateX(-50%) translateY(-100%) rotate(0deg)' }} />
            </div>
            <div className="flex gap-0.5 h-11 w-full items-end">
              <div className="relative flex-1 h-full bg-[#0d0e18] rounded-[3px] overflow-hidden">
                <div className="absolute bottom-0 w-full bg-cyan-400 h-[75%]" />
                <div className="absolute w-3 h-3 bg-gray-200 rounded-full left-1/2 -translate-x-1/2 shadow-md z-10 bottom-[calc(75%-6px)]" />
              </div>
              <div className="fm-meter">
                <div className="w-full bg-red-500/40 h-[12%]" />
                <div className="w-full bg-yellow-500/60 h-[20%]" />
                <div 
                  className={`w-full bg-green-500 transition-all duration-75 ${isPlaying ? 'animate-[meterPulse_0.4s_infinite]' : ''}`} 
                  style={{ height: '55%' }} 
                />
              </div>
              <div className="fm-meter">
                <div className="w-full bg-red-500/40 h-[12%]" />
                <div className="w-full bg-yellow-500/60 h-[20%]" />
                <div 
                  className={`w-full bg-green-500 transition-all duration-75 ${isPlaying ? 'animate-[meterPulse_0.45s_infinite]' : ''}`} 
                  style={{ height: '55%' }} 
                />
              </div>
            </div>
            <input type="range" min="0" max="100" defaultValue="75" className="w-full mt-1" />
          </div>
        </div>
      </div>

      {/* Magic Wand */}
      <div className="absolute bottom-[136px] left-1/2 -translate-x-1/2 z-30">
        <button 
          onClick={triggerMagic}
          className={`w-[72px] h-[72px] rounded-full bg-[#1a1a24] border-[3px] border-transparent bg-clip-padding relative flex flex-col items-center justify-center text-[11px] font-bold text-white transition-all ${isMagicActive ? 'magic-glow-active scale-110' : 'magic-glow'}`}
        >
          <div className="absolute inset-[-3px] rounded-full bg-gradient-to-br from-[#ff9933] to-[#00cccc] -z-10" />
          <span>Magic</span>
          <span>Wand</span>
        </button>
      </div>

      {/* Piano Footer */}
      <div className="h-[120px] shrink-0 bg-[#0a0a0a] border-t-2 border-cyan-400/30 relative z-20 shadow-[0_-6px_24px_rgba(0,0,0,0.7)]">
        <div className="flex relative h-full w-full px-1 pt-0 pb-0 gap-[1px]">
          {Array.from({ length: 14 }).map((_, i) => (
            <div 
              key={i} 
              onMouseDown={() => setActiveKey(i)}
              onMouseUp={() => setActiveKey(null)}
              onMouseLeave={() => setActiveKey(null)}
              className={`flex-1 bg-gradient-to-b from-[#f5f5f5] via-[#e8e8e8] to-[#d0d0d0] border-r border-[#999] rounded-b-md relative z-1 cursor-pointer transition-all shadow-[inset_0_-3px_6px_rgba(0,0,0,0.15),1px_0_0_rgba(255,255,255,0.5)] ${
                activeKey === i ? 'brightness-75 translate-y-0.5' : 'hover:brightness-105'
              }`} 
            />
          ))}
          {/* Black Keys */}
          {[4.5, 11.5, 25.5, 32.5, 40, 54, 61, 75.5, 82.5, 90].map((pos, i) => (
            <div 
              key={i} 
              onMouseDown={() => setActiveKey(i + 100)}
              onMouseUp={() => setActiveKey(null)}
              onMouseLeave={() => setActiveKey(null)}
              className={`absolute w-[5.5%] h-[62%] bg-gradient-to-b from-[#2a2a2a] via-[#111] to-black rounded-b-sm z-10 cursor-pointer shadow-[2px_3px_6px_rgba(0,0,0,0.8)] transition-all border border-black border-t-0 ${
                activeKey === i + 100 ? 'brightness-150 scale-y-95' : 'hover:brightness-125'
              }`}
              style={{ left: `${pos}%` }}
            />
          ))}
        </div>
        
        {/* Dippy Chat Bubble Overlay */}
        <AnimatePresence>
          {isDippyOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-[126px] left-2.5 right-2.5 z-40 bg-[#1e2233] rounded-2xl p-3 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex gap-3 items-start"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff9933] to-[#00cccc] flex items-center justify-center shrink-0 text-base">
                🤖
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gray-300 leading-relaxed">
                  <span id="db-msg">{dippyMsg}</span>
                </div>
                <input 
                  className="bg-transparent border-none text-gray-400 text-[11px] w-full mt-1 focus:outline-none placeholder:text-gray-600"
                  placeholder="Reply to Dippy..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleDippyReply()}
                />
              </div>
              <div className="flex gap-2 items-center shrink-0">
                <button onClick={handleDippyReply} className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Send className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setIsDippyOpen(false)} className="text-[10px] text-gray-500 hover:text-white bg-white/5 px-1.5 py-1 rounded">
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add Track Modal */}
      <AnimatePresence>
        {isAddTrackOpen && (
          <div className="fixed inset-0 bg-black/70 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1a1625] border border-[#2d2640] rounded-2xl p-5 w-full max-w-[280px] shadow-2xl"
            >
              <h3 className="text-[15px] font-bold mb-4 text-white">Add New Track</h3>
              <input 
                className="w-full bg-[#14101d] border border-[#2d2640] rounded-lg text-white px-3 py-2 text-sm mb-2.5 focus:border-orange-500 transition-colors"
                placeholder="Track name (e.g. Lead Guitar)"
                value={newTrackName}
                onChange={(e) => setNewTrackName(e.target.value)}
                autoFocus
              />
              <select 
                className="w-full bg-[#14101d] border border-[#2d2640] rounded-lg text-cyan-400 px-3 py-2 text-sm mb-4 appearance-none"
                value={newTrackColor}
                onChange={(e) => setNewTrackColor(e.target.value)}
              >
                <option value="#ff9933">🟠 Orange</option>
                <option value="#00cccc">🔵 Cyan</option>
                <option value="#a855f7">🟣 Purple</option>
                <option value="#22c55e">🟢 Green</option>
                <option value="#3b82f6">🔷 Blue</option>
                <option value="#f43f5e">🔴 Red</option>
              </select>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsAddTrackOpen(false)}
                  className="flex-1 py-2.5 rounded-lg bg-white/5 text-gray-400 text-sm font-medium hover:bg-white/10 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddTrack}
                  className="flex-1 py-2.5 rounded-lg bg-gradient-to-br from-[#ff9933] to-[#f97316] text-white text-sm font-bold hover:brightness-110 transition-all"
                >
                  Add Track
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
