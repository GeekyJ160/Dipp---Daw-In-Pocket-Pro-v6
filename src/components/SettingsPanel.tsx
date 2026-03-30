import React from 'react';
import { X, CheckCircle, Zap, Mic, MessageSquare, FileText, Music } from 'lucide-react';

import { toast } from 'sonner';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  huggingFaceToken: string;
  setHuggingFaceToken: (token: string) => void;
  testConnection: () => void;
}

export default function SettingsPanel({ isOpen, onClose, huggingFaceToken, setHuggingFaceToken, testConnection }: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="w-[280px] bg-[#1a1625] border-l border-[#2d2640] p-5 relative overflow-y-auto no-scrollbar">
        <div className="flex justify-between items-center mb-5">
          <span className="font-extrabold text-[#ff9933] text-[14px] tracking-tight uppercase">⚙️ Settings</span>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-[18px]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4.5 pb-4.5 border-b border-[#2d2640] space-y-3">
          <div>
            <span className="text-[10px] text-[#ff9933] font-bold tracking-[1px] uppercase block mb-2">HuggingFace Token</span>
            <input
              type="password"
              className="w-full bg-[#14101d] border border-[#2d2640] rounded-lg text-white p-2.5 text-[12px] focus:outline-none"
              placeholder="hf_xxxxxxxxxxxxxxxx"
              value={huggingFaceToken}
              onChange={(e) => setHuggingFaceToken(e.target.value)}
            />
            <div className="text-[9px] text-gray-500 mt-2 leading-relaxed">
              For music generation only.<br />
              Get yours at <span className="text-[#00cccc]">huggingface.co/settings/tokens</span>
            </div>
          </div>
          <button 
            onClick={testConnection}
            className="px-3.5 py-1.5 rounded-full bg-[#14101d] border border-[#2d2640] text-gray-400 text-[10px] hover:text-white transition-all"
          >
            🔌 Test Connection
          </button>

          {huggingFaceToken && (
            <div className="mt-3">
              <span className="text-[10px] text-gray-500 font-bold block mb-1.5 uppercase tracking-[1px]">Model</span>
              <select className="w-full bg-[#14101d] border border-[#2d2640] rounded-lg text-[#00cccc] p-2 text-[12px] focus:outline-none">
                <option value="facebook/musicgen-small">⚡ Small — Fast · Mono</option>
                <option value="facebook/musicgen-stereo-medium" selected>🎧 Stereo Medium — Balanced</option>
                <option value="facebook/musicgen-stereo-large">👑 Stereo Large — Best</option>
                <option value="facebook/musicgen-melody">🎼 Melody — Melodic</option>
              </select>
            </div>
          )}
        </div>

        <div className="bg-[#00cccc]/10 border border-[#00cccc]/20 rounded-xl p-3 mb-3">
          <div className="text-[10px] text-[#00cccc] font-bold mb-1.5 flex items-center gap-1.5">
            <CheckCircle className="w-3 h-3" />
            Always Live (No Token)
          </div>
          <div className="text-[10px] text-[#5eead4] leading-loose space-y-0.5">
            <div className="flex items-center gap-1.5"><Mic className="w-2.5 h-2.5" />🎙️ Chatterbox TTS</div>
            <div className="flex items-center gap-1.5"><MessageSquare className="w-2.5 h-2.5" />💬 Dippy — Claude AI</div>
            <div className="flex items-center gap-1.5"><FileText className="w-2.5 h-2.5" />✍️ Lyrics — Claude AI</div>
            <div className="flex items-center gap-1.5"><Music className="w-2.5 h-2.5" />🥁 Beat Machine</div>
          </div>
        </div>

        <div className="text-[9px] text-gray-500 leading-relaxed border-t border-[#2d2640] pt-3">
          <span className="text-[#ff9933] font-extrabold text-[11px]">DIPP PRO v2.0</span><br />
          🤖 MusicGen · HuggingFace<br />
          🎙️ Chatterbox · ResembleAI<br />
          💬 Dippy · Claude (Anthropic)<br />
          🥁 Beats · Web Audio API
        </div>
      </div>
    </div>
  );
}
