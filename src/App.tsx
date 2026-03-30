/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, Track, GeneratedTrack } from './types';
import Header from './components/Header';
import StudioView from './components/StudioView';
import AIGenView from './components/AIGenView';
import BeatsView from './components/BeatsView';
import VocalsView from './components/VocalsView';
import DippyView from './components/DippyView';
import SettingsPanel from './components/SettingsPanel';
import ProPanel from './components/ProPanel';

import { Toaster, toast } from 'sonner';

const INITIAL_TRACKS: Track[] = [
  { 
    id: '1', name: 'Drums', type: 'drums', color: '#ff9933', volume: 80, pan: 35, reverb: 30, delay: 10, compression: 60, eq: 40, isMuted: false, isSolo: false,
    clips: [
      { id: 'c1', name: 'Kick Loop', start: 0, duration: 4.4 },
      { id: 'c5', name: 'Snare Fill', start: 4.4, duration: 2.2 },
      { id: 'c6', name: 'Kick Loop B', start: 6.6, duration: 2.2 }
    ]
  },
  { 
    id: '2', name: 'Bass', type: 'bass', color: '#00cccc', volume: 75, pan: -35, reverb: 20, delay: 5, compression: 50, eq: 30, isMuted: false, isSolo: false,
    clips: [
      { id: 'c2', name: 'Sub Bass', start: 2.8, duration: 3.2 },
      { id: 'c7', name: 'Bass Drop', start: 6.0, duration: 3.0 }
    ]
  },
  { 
    id: '3', name: 'Synth', type: 'synth', color: '#a855f7', volume: 70, pan: 10, reverb: 40, delay: 15, compression: 40, eq: 50, isMuted: false, isSolo: false,
    clips: [
      { id: 'c3', name: 'Arp Melody', start: 0, duration: 8.8 },
      { id: 'c8', name: 'Synth Pad', start: 8.8, duration: 4.4 }
    ]
  },
  { 
    id: '4', name: 'Vocals', type: 'vocals', color: '#22c55e', volume: 65, pan: 0, reverb: 50, delay: 20, compression: 30, eq: 60, isMuted: false, isSolo: false,
    clips: [
      { id: 'c4', name: 'Lead Vocal', start: 2.8, duration: 6.0 },
      { id: 'c9', name: 'Ad-lib', start: 9.0, duration: 2.0 }
    ]
  }
];

export default function App() {
  const [view, setView] = useState<View>('studio');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProPanelOpen, setIsProPanelOpen] = useState(false);
  const [proTab, setProTab] = useState<'I/O' | 'MIDI' | 'FX' | 'VST' | 'RECORD'>('I/O');
  const [huggingFaceToken, setHuggingFaceToken] = useState('');
  const [tracks, setTracks] = useState<Track[]>(INITIAL_TRACKS);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>('1');
  const [generatedTracks, setGeneratedTracks] = useState<GeneratedTrack[]>([]);
  
  // Transport State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [playheadPos, setPlayheadPos] = useState(0);
  const [currentTime, setCurrentTime] = useState('0:00.0');
  
  const playStartRef = useRef<number>(0);
  const playSecondsRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  const updateTrack = (id: string, updates: Partial<Track>) => {
    setTracks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const togglePlay = () => {
    if (isPlaying) {
      pauseTransport();
    } else {
      startTransport();
    }
  };

  const startTransport = () => {
    setIsPlaying(true);
    playStartRef.current = performance.now() - playSecondsRef.current * 1000;
    animatePlayhead();
  };

  const pauseTransport = () => {
    setIsPlaying(false);
    playSecondsRef.current = (performance.now() - playStartRef.current) / 1000;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };

  const stopTransport = () => {
    pauseTransport();
    playSecondsRef.current = 0;
    setPlayheadPos(0);
    setCurrentTime('0:00.0');
  };

  const animatePlayhead = () => {
    const elapsed = (performance.now() - playStartRef.current) / 1000;
    playSecondsRef.current = elapsed;
    
    const m = Math.floor(elapsed / 60);
    const s = Math.floor(elapsed % 60);
    const t = Math.floor((elapsed * 10) % 10);
    setCurrentTime(`${m}:${s < 10 ? '0' + s : s}.${t}`);
    
    const loopSec = 30;
    setPlayheadPos((elapsed % loopSec) / loopSec * 100);
    
    rafRef.current = requestAnimationFrame(animatePlayhead);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const openProPanel = (tab: 'I/O' | 'MIDI' | 'FX' | 'VST' | 'RECORD') => {
    setProTab(tab);
    setIsProPanelOpen(true);
  };

  const testConnection = async () => {
    if (!huggingFaceToken) return;
    try {
      const r = await fetch('https://huggingface.co/api/whoami', {
        headers: { Authorization: `Bearer ${huggingFaceToken}` }
      });
      if (r.ok) {
        toast.success('Connected to HuggingFace!');
      } else {
        toast.error('Invalid token');
      }
    } catch (e) {
      toast.error('Connection failed');
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#080B12] font-sans text-white">
      <Header 
        currentView={view} 
        setView={setView} 
        toggleSettings={() => setIsSettingsOpen(!isSettingsOpen)} 
        isPlaying={isPlaying}
        togglePlay={togglePlay}
        stopTransport={stopTransport}
        isRecording={isRecording}
        toggleRecord={() => setIsRecording(!isRecording)}
        bpm={bpm}
        setBpm={setBpm}
        currentTime={currentTime}
        openProPanel={openProPanel}
      />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        {view === 'studio' && (
          <StudioView 
            tracks={tracks} 
            selectedTrackId={selectedTrackId}
            setSelectedTrackId={setSelectedTrackId}
            updateTrack={updateTrack}
            setTracks={setTracks}
            playheadPos={playheadPos}
            currentTime={currentTime}
            isPlaying={isPlaying}
          />
        )}
        {view === 'ai-gen' && (
          <AIGenView 
            generatedTracks={generatedTracks}
            setGeneratedTracks={setGeneratedTracks}
            huggingFaceToken={huggingFaceToken}
          />
        )}
        {view === 'beats' && <BeatsView bpm={bpm} setBpm={setBpm} />}
        {view === 'vocals' && <VocalsView />}
        {view === 'dippy' && <DippyView />}
      </main>

      <SettingsPanel 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        huggingFaceToken={huggingFaceToken}
        setHuggingFaceToken={setHuggingFaceToken}
        testConnection={testConnection}
      />

      <ProPanel 
        isOpen={isProPanelOpen}
        onClose={() => setIsProPanelOpen(false)}
        activeTab={proTab}
        setActiveTab={setProTab}
        tracks={tracks}
        isRecording={isRecording}
      />
      <Toaster position="top-right" richColors theme="dark" />
    </div>
  );
}
