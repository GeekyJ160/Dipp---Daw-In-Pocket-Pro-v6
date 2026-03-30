import React, { useState, useEffect, useCallback } from 'react';
import { Play, Square, Trash2, Dices } from 'lucide-react';

export default function BeatsView() {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [pattern, setPattern] = useState<boolean[][]>(
    Array.from({ length: 6 }, () => new Array(16).fill(false))
  );

  const drumNames = ['Kick', 'Snare', 'Hi-Hat', 'Open HH', 'Clap', 'Tom'];
  const drumIcons = ['🥁', '🪘', '🔔', '🎵', '👏', '🎶'];
  const drumColors = ['#ff9933', '#00cccc', '#ff9933', '#00cccc', '#a855f7', '#3b82f6'];

  const audioCtxRef = useRef<AudioContext | null>(null);

  const getAudioCtx = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtxRef.current;
  };

  const playDrum = useCallback((type: number, time: number) => {
    const ctx = getAudioCtx();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (type === 0) { // Kick
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.frequency.setValueAtTime(180, time);
      osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.4);
      gain.gain.setValueAtTime(1, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
      osc.start(time);
      osc.stop(time + 0.4);
    } else if (type === 1) { // Snare
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 800;
      source.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.8, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      source.start(time);
    } else if (type === 2 || type === 3) { // HH
      const dur = type === 3 ? 0.4 : 0.05;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 9000;
      source.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.4, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      source.start(time);
    } else if (type === 4) { // Clap
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2000;
      source.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.9, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      source.start(time);
    } else { // Tom
      const osc = ctx.createOscillator();
      osc.connect(gain);
      osc.frequency.setValueAtTime(220, time);
      osc.frequency.exponentialRampToValueAtTime(80, time + 0.35);
      gain.gain.setValueAtTime(0.8, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
      osc.start(time);
      osc.stop(time + 0.35);
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      setCurrentStep(-1);
      return;
    }

    const ctx = getAudioCtx();
    if (ctx.state === 'suspended') ctx.resume();

    let step = 0;
    const intervalTime = ((60 / bpm) / 4) * 1000;
    
    const interval = setInterval(() => {
      setCurrentStep(step);
      pattern.forEach((row, type) => {
        if (row[step]) playDrum(type, ctx.currentTime);
      });
      step = (step + 1) % 16;
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isPlaying, bpm, pattern, playDrum]);

  const toggleCell = (trackIdx: number, stepIdx: number) => {
    setPattern(prev => {
      const next = prev.map(row => [...row]);
      next[trackIdx][stepIdx] = !next[trackIdx][stepIdx];
      return next;
    });
  };

  const clearPattern = () => {
    setPattern(Array.from({ length: 6 }, () => new Array(16).fill(false)));
  };

  const randomizePattern = () => {
    setPattern(Array.from({ length: 6 }, () => 
      new Array(16).fill(false).map(() => Math.random() > 0.75)
    ));
  };

  const loadPreset = (type: string) => {
    const next = Array.from({ length: 6 }, () => new Array(16).fill(false));
    if (type === 'basic') {
      next[0] = [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false];
      next[1] = [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false];
      next[2] = new Array(16).fill(true);
    } else if (type === 'trap') {
      next[0] = [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false];
      next[1] = [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false];
      next[2] = new Array(16).fill(true);
      next[4] = [false, false, false, false, false, false, false, false, false, false, true, false, false, true, false, false];
    } else if (type === 'house') {
      next[0] = [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false];
      next[1] = [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false];
      next[2] = new Array(16).fill(true);
    }
    setPattern(next);
  };

  return (
    <div className="flex-1 flex flex-col p-3 gap-2.5 overflow-y-auto bg-[#110f17] no-scrollbar">
      <div className="flex items-center justify-between flex-wrap gap-2 shrink-0">
        <div>
          <div className="text-[16px] font-bold text-[#ff9933]">🥁 Beat Machine</div>
          <div className="text-[10px] text-gray-500">16-step · Web Audio</div>
        </div>
        <div className="flex gap-1.5 items-center flex-wrap">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-1.5 rounded-full font-bold text-[11px] text-white transition-all ${
              isPlaying ? 'bg-gradient-to-r from-[#dc2626] to-[#991b1b]' : 'bg-gradient-to-r from-[#16a34a] to-[#15803d]'
            }`}
          >
            {isPlaying ? '⏹ STOP' : '▶ PLAY'}
          </button>
          <button onClick={clearPattern} className="w-8 h-8 rounded-full flex items-center justify-center bg-[#14101d] border border-[#2d2640] text-gray-400 hover:text-white">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={randomizePattern} className="w-8 h-8 rounded-full flex items-center justify-center bg-[#14101d] border border-[#2d2640] text-gray-400 hover:text-white">
            <Dices className="w-4 h-4" />
          </button>
          <input 
            type="range" 
            min="60" 
            max="200" 
            value={bpm} 
            onChange={(e) => setBpm(parseInt(e.target.value))}
            className="w-[70px]"
          />
          <span className="text-[11px] text-[#ff9933] font-bold">{bpm}</span>
        </div>
      </div>

      <div className="bg-[#1a1625] border border-[#2d2640] rounded-xl p-3 shrink-0">
        <div className="flex mb-1 pl-[65px]">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className={`flex-1 text-center text-[7px] font-bold ${currentStep === i ? 'text-[#ff9933]' : 'text-[#333]'}`}>
              {i + 1}
            </div>
          ))}
        </div>
        
        <div className="space-y-1">
          {drumNames.map((name, trackIdx) => (
            <div key={name} className="flex items-center gap-1.5">
              <div className="w-[60px] text-[9px] font-bold text-right shrink-0" style={{ color: drumColors[trackIdx] }}>
                {drumIcons[trackIdx]} {name}
              </div>
              {Array.from({ length: 16 }).map((_, stepIdx) => (
                <button
                  key={stepIdx}
                  onClick={() => toggleCell(trackIdx, stepIdx)}
                  className="flex-1 h-6 rounded-sm transition-all"
                  style={{
                    backgroundColor: pattern[trackIdx][stepIdx] 
                      ? (currentStep === stepIdx ? drumColors[trackIdx] : `${drumColors[trackIdx]}88`)
                      : (currentStep === stepIdx ? '#2a2a2a' : '#14101d'),
                    boxShadow: pattern[trackIdx][stepIdx] && currentStep === stepIdx ? `0 0 6px ${drumColors[trackIdx]}` : 'none',
                    transform: pattern[trackIdx][stepIdx] && currentStep === stepIdx ? 'scaleY(1.1)' : 'scaleY(1)'
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="flex gap-1.5 flex-wrap pt-2 border-t border-white/5 mt-1">
          {['basic', 'trap', 'house'].map(p => (
            <button
              key={p}
              onClick={() => loadPreset(p)}
              className="px-3 py-1 rounded-full bg-[#14101d] border border-[#2d2640] text-gray-400 text-[10px] font-semibold hover:text-[#ff9933] hover:border-[#ff9933] transition-all"
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useRef } from 'react';
