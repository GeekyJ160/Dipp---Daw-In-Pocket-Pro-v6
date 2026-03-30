import React, { useState } from 'react';
import { Mic, Play, Square, Download, RotateCcw } from 'lucide-react';
import { VocalPreset } from '../types';

export default function VocalsView() {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [generatedVocals, setGeneratedVocals] = useState<any[]>([]);
  const [currentVp, setCurrentVp] = useState<VocalPreset>({ name: 'Warm', exag: 0.4, temp: 0.7, cfg: 0.5 });

  const presets: VocalPreset[] = [
    { name: 'Warm', exag: 0.4, temp: 0.7, cfg: 0.5 },
    { name: 'Energetic', exag: 0.8, temp: 0.9, cfg: 0.6 },
    { name: 'Chill R&B', exag: 0.5, temp: 0.75, cfg: 0.5 },
    { name: 'Robot', exag: 1.4, temp: 1.2, cfg: 0.4 },
    { name: 'Hyperpop', exag: 1.8, temp: 1.5, cfg: 0.3 },
    { name: 'Natural', exag: 0.35, temp: 0.6, cfg: 0.55 },
  ];

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setIsGenerating(true);
    setError('');
    try {
      const BASE = 'https://resembleai-chatterbox.hf.space/gradio_api/call/generate_tts_audio';
      const sr = await fetch(BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: [text, null, currentVp.exag, currentVp.cfg, 0, currentVp.temp, false] }),
      });
      if (!sr.ok) throw new Error('TTS start failed: ' + sr.status);
      const { event_id } = await sr.json();
      
      const pr = await fetch(`${BASE}/${event_id}`);
      if (!pr.ok) throw new Error('TTS poll failed');
      
      const reader = pr.body?.getReader();
      const decoder = new TextDecoder();
      let audioUrl = null;
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const pp = JSON.parse(line.slice(6));
                if (pp.msg === 'process_completed') {
                  const a = pp.output?.data?.[0];
                  audioUrl = a?.url || (typeof a === 'string' ? a : null);
                }
              } catch (x) {}
            }
          }
          buffer = lines[lines.length - 1];
          if (audioUrl) break;
        }
      }

      if (!audioUrl) throw new Error('No audio returned');
      
      setGeneratedVocals(prev => [{
        id: Date.now(),
        text: text.slice(0, 60),
        url: audioUrl,
        preset: currentVp.name,
        time: new Date().toLocaleTimeString()
      }, ...prev]);
    } catch (e) {
      setError('TTS error: ' + (e as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-3 gap-2.5 overflow-y-auto bg-[#110f17] no-scrollbar">
      <div className="bg-[#1a1625] border border-[#2d2640] rounded-xl p-3.5 shrink-0">
        <span className="text-[9px] text-gray-500 font-bold tracking-[1.2px] uppercase mb-2.5 block">🎙️ VOCAL GENERATOR — Chatterbox TTS</span>
        <textarea
          className="w-full bg-[#14101d] border border-[#2d2640] rounded-lg text-gray-300 p-3 text-[13px] leading-relaxed resize-none mb-3 min-h-[80px] focus:outline-none"
          placeholder="Type lyrics to hear spoken..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <span className="text-[9px] text-gray-500 font-bold tracking-[1.2px] uppercase mb-2.5 block">VOICE STYLE</span>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {presets.map(p => (
            <button
              key={p.name}
              onClick={() => setCurrentVp(p)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                currentVp.name === p.name ? 'bg-[#a855f7]/15 border-[#a855f7] text-[#a855f7]' : 'bg-[#14101d] border-[#2d2640] text-gray-500 hover:text-[#a855f7]'
              } border`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-3">
          {[
            { l: 'Expressiveness', k: 'exag', mn: 0.25, mx: 2 },
            { l: 'Temperature', k: 'temp', mn: 0.05, mx: 2 },
            { l: 'CFG/Pace', k: 'cfg', mn: 0.2, mx: 1 }
          ].map(s => (
            <div key={s.k}>
              <div className="flex justify-between text-[9px] text-gray-500 font-bold mb-1 uppercase">
                <span>{s.l}</span>
                <span className="text-[#00cccc]">{(currentVp as any)[s.k].toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={s.mn}
                max={s.mx}
                step="0.05"
                value={(currentVp as any)[s.k]}
                onChange={(e) => setCurrentVp(prev => ({ ...prev, [s.k]: parseFloat(e.target.value) }))}
              />
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-[#f8504a]/10 border border-[#f8504a]/40 rounded-lg p-2 mb-2.5 text-[11px] text-[#fca5a5]">
            {error}
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full p-3 rounded-xl border-none bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white font-bold text-[14px] disabled:opacity-50"
        >
          {isGenerating ? '🎙️ Generating...' : '🎙️ Generate Vocal Preview'}
        </button>
        <div className="text-[9px] text-gray-500 text-center mt-1.5">Free · No token · ~15s</div>
      </div>

      <div className="space-y-2">
        {generatedVocals.map(v => (
          <div key={v.id} className="bg-[#14101d] border border-[#a855f7]/30 rounded-lg p-2.5 flex items-center gap-2.5">
            <button className="w-[30px] h-[30px] rounded-full bg-[#a855f7]/30 text-white flex items-center justify-center shrink-0">
              <Play className="w-3 h-3 fill-current" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] text-white font-semibold truncate">"{v.text}"</div>
              <div className="text-[9px] text-gray-500 mt-0.5">{v.time} · {v.preset}</div>
            </div>
            <a href={v.url} download={`dipp-vocal-${v.id}.wav`} className="p-1.5 bg-[#14101d] border border-[#2d2640] rounded-md text-[#00cccc] text-[9px]">
              <Download className="w-3 h-3" />
            </a>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-[#1a1625] border border-[#2d2640] rounded-xl p-3.5">
          <div className="font-bold text-[12px] text-[#fbbf24] mb-2.5">💿 Mastering</div>
          <div className="flex flex-wrap gap-1.5">
            {['Streaming', 'Radio', 'Club', 'Vinyl', 'Lo-Fi', 'Podcast'].map(m => (
              <button key={m} className="px-2.5 py-1 rounded-full bg-[#14101d] border border-[#2d2640] text-gray-500 text-[10px] hover:border-[#00cccc] hover:text-[#00cccc] transition-all">
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-[#1a1625] border border-[#2d2640] rounded-xl p-3.5">
          <div className="font-bold text-[12px] text-[#a78bfa] mb-2.5">💪 Voice Trainer</div>
          <div className="space-y-1.5">
            {[
              { n: 'Warm-Up Scales', d: '5 min' },
              { n: 'Breathing', d: '3 min' },
              { n: 'Vibrato', d: '4 min' }
            ].map(e => (
              <div key={e.n} className="flex items-center gap-1.5 border-b border-white/5 pb-1 last:border-none last:pb-0">
                <div className="flex-1">
                  <div className="text-[11px] text-white font-semibold">{e.n}</div>
                  <div className="text-[9px] text-gray-500">{e.d}</div>
                </div>
                <button className="px-2 py-0.5 bg-[#1e40af] rounded-full text-white text-[9px] font-semibold">Start</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
