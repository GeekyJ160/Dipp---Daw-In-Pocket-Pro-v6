import React from 'react';
import { Menu, Settings, Play, Square, RotateCcw, Circle } from 'lucide-react';
import { View } from '../types';

interface HeaderProps {
  currentView: View;
  setView: (view: View) => void;
  toggleSettings: () => void;
  isPlaying: boolean;
  togglePlay: () => void;
  stopTransport: () => void;
  isRecording: boolean;
  toggleRecord: () => void;
  bpm: number;
  setBpm: (bpm: number) => void;
  currentTime: string;
  openProPanel: (tab: 'I/O' | 'MIDI' | 'FX' | 'VST' | 'RECORD') => void;
}

export default function Header({ 
  currentView, 
  setView, 
  toggleSettings,
  isPlaying,
  togglePlay,
  stopTransport,
  isRecording,
  toggleRecord,
  bpm,
  setBpm,
  currentTime,
  openProPanel
}: HeaderProps) {
  const tabs: { id: View; label: string }[] = [
    { id: 'studio', label: 'Studio' },
    { id: 'ai-gen', label: 'AI Gen' },
    { id: 'beats', label: 'Beats' },
    { id: 'vocals', label: 'Vocals' },
    { id: 'dippy', label: 'Dippy' },
  ];

  return (
    <header className="h-[54px] bg-[#080B12] border-b border-white/10 px-3.5 flex items-center gap-2.5 shrink-0 z-50 relative">
      {/* Logo */}
      <div className="flex items-center gap-1.5 mr-1">
        <div className="flex items-end gap-[2px]">
          <div className="w-1 h-2.5 bg-[#f87171] rounded-sm" />
          <div className="w-1 h-4 bg-[#c084fc] rounded-sm" />
          <div className="w-1 h-5.5 bg-[#3b82f6] rounded-sm" />
          <div className="w-1 h-3 bg-[#2dd4bf] rounded-sm" />
        </div>
        <div className="flex items-baseline gap-0.5">
          <span className="text-base font-black tracking-wider">DIPP</span>
          <span className="text-[9px] text-[#ff9933] font-bold">PRO</span>
        </div>
      </div>

      {/* Transport */}
      <div className="flex gap-1.5 items-center mx-1.5">
        <button 
          onClick={stopTransport}
          className="w-[34px] h-[34px] rounded-lg bg-[#1a1a28] border border-[#2d2640] text-gray-400 flex items-center justify-center hover:bg-[#252535] hover:text-white transition-all"
          title="Rewind to start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={togglePlay}
          className={`w-[34px] h-[34px] rounded-lg border border-[#2d2640] flex items-center justify-center transition-all ${
            isPlaying ? 'bg-green-500/15 border-green-500 text-green-500' : 'bg-[#1a1a28] text-gray-400 hover:bg-[#252535] hover:text-white'
          }`}
          title="Play / Pause"
        >
          {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>
        <button 
          onClick={stopTransport}
          className="w-[34px] h-[34px] rounded-lg bg-[#1a1a28] border border-[#2d2640] text-gray-400 flex items-center justify-center hover:bg-[#252535] hover:text-white transition-all"
          title="Stop"
        >
          <Square className="w-3 h-3 fill-current" />
        </button>
        <button 
          onClick={toggleRecord}
          className={`w-[34px] h-[34px] rounded-lg border border-[#2d2640] flex items-center justify-center transition-all ${
            isRecording ? 'bg-red-500/20 border-red-500 text-red-500 recording-pulse' : 'bg-[#1a1a28] text-red-500/60 hover:bg-[#252535] hover:text-red-500'
          }`}
          title="Record"
        >
          <Circle className="w-2.5 h-2.5 fill-current" />
        </button>
      </div>

      {/* BPM + Timer */}
      <div className="flex items-center gap-1 bg-[#1a1a28] border border-[#2d2640] rounded-lg px-2.5 h-[34px]">
        <input 
          type="number" 
          className="bg-transparent border-none text-sm font-bold text-[#ff9933] w-9 text-center focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          value={bpm}
          onChange={(e) => setBpm(parseInt(e.target.value) || 120)}
        />
        <span className="text-[9px] text-gray-500 font-bold">BPM</span>
      </div>
      <div className="text-[13px] font-bold text-white bg-[#0a0a14] border border-[#2d2640] rounded-md px-2.5 py-1 font-mono min-w-[58px] text-center">
        {currentTime}
      </div>

      <div className="flex-1" />

      {/* Nav tabs */}
      <div className="flex gap-0.5 bg-white/5 rounded-full p-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setView(tab.id)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border border-transparent ${
              currentView === tab.id
                ? 'bg-[#ff9933]/20 text-[#ff9933] border-[#ff9933]/30'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <button 
        onClick={() => openProPanel('I/O')}
        className="px-2.5 py-1.5 rounded-lg bg-[#ff9933]/15 border border-[#ff9933]/30 text-[#ff9933] text-[11px] font-bold hover:bg-[#ff9933]/25 transition-all whitespace-nowrap ml-1"
      >
        🎛️ I/O & FX
      </button>

      <button 
        onClick={toggleSettings}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors ml-1"
      >
        <Settings className="w-4 h-4" />
      </button>
    </header>
  );
}
