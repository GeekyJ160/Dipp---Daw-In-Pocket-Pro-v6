import React from 'react';
import { motion } from 'motion/react';
import { Mic2, Sliders, Settings, Activity, Music, Volume2, X } from 'lucide-react';
import { Track } from '../types';

interface ProPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tracks: Track[];
  isRecording: boolean;
}

export default function ProPanel({ isOpen, onClose, activeTab, setActiveTab, tracks, isRecording }: ProPanelProps) {
  const tabs = ['I/O', 'MIDI', 'FX', 'VST', 'RECORD'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-4xl h-[600px] bg-[#1a1625] border border-[#2d2640] rounded-[32px] overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#2d2640] bg-[#14101d]/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff9933] to-[#ea580c] flex items-center justify-center shadow-lg">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-[18px] font-black tracking-[2px] uppercase text-white">PRO PANEL</h2>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Advanced Studio Configuration</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#2d2640] bg-[#14101d]/30">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-[11px] font-black tracking-[2px] transition-all relative ${activeTab === tab ? 'text-[#ff9933]' : 'text-gray-500 hover:text-gray-300'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff9933] shadow-[0_0_10px_#ff9933]"
                />
              )}
            </button>
          ))}
        </div>
        
        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto no-scrollbar bg-[#0d0b14]">
          {activeTab === 'I/O' && (
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-6">
                <h3 className="text-[13px] font-black tracking-[2px] uppercase text-[#ff9933] mb-4">Input Routing</h3>
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-[#1a1625] border border-[#2d2640] p-4 rounded-2xl flex items-center justify-between group hover:border-[#ff9933]/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#14101d] flex items-center justify-center text-gray-500 group-hover:text-[#ff9933] transition-colors">
                        <Mic2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[12px] font-bold text-white">Input Channel {i}</div>
                        <div className="text-[10px] text-gray-500 font-medium">Focusrite Scarlett 2i2</div>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-[#14101d] rounded-full p-1 relative">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-[#ff9933] rounded-full shadow-[0_0_8px_#ff9933]" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-6">
                <h3 className="text-[13px] font-black tracking-[2px] uppercase text-[#00cccc] mb-4">Output Routing</h3>
                {[1, 2].map(i => (
                  <div key={i} className="bg-[#1a1625] border border-[#2d2640] p-4 rounded-2xl flex items-center justify-between group hover:border-[#00cccc]/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#14101d] flex items-center justify-center text-gray-500 group-hover:text-[#00cccc] transition-colors">
                        <Volume2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[12px] font-bold text-white">Output {i === 1 ? 'L' : 'R'}</div>
                        <div className="text-[10px] text-gray-500 font-medium">Studio Monitors</div>
                      </div>
                    </div>
                    <div className="w-12 h-6 bg-[#14101d] rounded-full p-1 relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-[#00cccc] rounded-full shadow-[0_0_8px_#00cccc]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'FX' && (
            <div className="grid grid-cols-3 gap-6">
              {['Reverb', 'Delay', 'Compressor', 'EQ', 'Limiter', 'Chorus'].map(fx => (
                <div key={fx} className="bg-[#1a1625] border border-[#2d2640] p-5 rounded-3xl flex flex-col gap-4 group hover:border-[#a855f7]/50 transition-all hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#14101d] flex items-center justify-center text-[#a855f7]">
                      <Sliders className="w-5 h-5" />
                    </div>
                    <div className="w-8 h-4 bg-[#14101d] rounded-full p-0.5 relative">
                      <div className="absolute left-0.5 top-0.5 w-3 h-3 bg-[#a855f7] rounded-full" />
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-black tracking-[1px] text-white uppercase">{fx}</div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">DIPP Native FX</div>
                  </div>
                  <div className="space-y-3 mt-2">
                    <div className="h-1 bg-[#14101d] rounded-full overflow-hidden">
                      <div className="h-full bg-[#a855f7] w-[65%]" />
                    </div>
                    <div className="h-1 bg-[#14101d] rounded-full overflow-hidden">
                      <div className="h-full bg-[#a855f7] w-[40%]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'RECORD' && (
            <div className="flex flex-col items-center justify-center h-full gap-8">
              <div className={`w-48 h-48 rounded-full border-4 ${isRecording ? 'border-[#ff4444]/40' : 'border-[#ff4444]/20'} flex items-center justify-center relative transition-all duration-500`}>
                {isRecording && (
                  <div className="absolute inset-0 rounded-full border-4 border-[#ff4444] border-t-transparent animate-spin" />
                )}
                <div className={`w-32 h-32 rounded-full ${isRecording ? 'bg-[#ff4444]/20' : 'bg-[#ff4444]/10'} flex flex-col items-center justify-center gap-2 transition-all duration-500`}>
                  <Activity className={`w-8 h-8 ${isRecording ? 'text-[#ff4444] animate-pulse' : 'text-[#ff4444]/40'}`} />
                  <span className="text-[18px] font-black text-white">{isRecording ? '00:42' : '00:00'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12 w-full max-w-md">
                <div className="space-y-4">
                  <div className="text-[11px] font-black tracking-[2px] uppercase text-gray-500 text-center">Peak Level</div>
                  <div className="h-48 w-full bg-[#14101d] rounded-2xl p-2 flex flex-col justify-end gap-1">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-2 rounded-sm ${i < 3 ? 'bg-red-500' : i < 6 ? 'bg-yellow-500' : 'bg-green-500'} transition-all duration-150`}
                        style={{ 
                          opacity: isRecording ? (Math.random() > i/12 ? 1 : 0.2) : 0.1 
                        }} 
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-[11px] font-black tracking-[2px] uppercase text-gray-500 text-center">RMS Level</div>
                  <div className="h-48 w-full bg-[#14101d] rounded-2xl p-2 flex flex-col justify-end gap-1">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-2 rounded-sm ${i < 3 ? 'bg-red-500' : i < 6 ? 'bg-yellow-500' : 'bg-green-500'} transition-all duration-150`}
                        style={{ 
                          opacity: isRecording ? (Math.random() > (i+2)/12 ? 0.8 : 0.1) : 0.1 
                        }} 
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {['MIDI', 'VST'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-[#1a1625] border border-[#2d2640] flex items-center justify-center text-gray-600">
                <Music className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-[18px] font-black tracking-[2px] text-white uppercase">{activeTab} Library</h3>
                <p className="text-gray-500 text-[13px] max-w-xs mx-auto mt-2">Connect your external hardware or browse your local library to load {activeTab} assets.</p>
              </div>
              <button className="px-8 py-3 bg-[#ff9933] text-black font-black text-[11px] tracking-[2px] uppercase rounded-full hover:scale-105 transition-transform">
                Scan Library
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
