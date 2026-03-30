import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateLyrics(topic: string, vibe: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate song lyrics about "${topic}" with a "${vibe}" vibe. Format with [Verse 1], [Chorus], etc.`,
    config: {
      systemInstruction: "You are a professional songwriter. Write catchy, emotive lyrics.",
    },
  });
  return response.text;
}

export async function craftPrompt(vibe: string, model: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a detailed music production prompt for a track with this vibe: "${vibe}". The AI model being used is "${model}". Include Genre, Mood, BPM, Instruments, and Keywords.`,
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text || "{}");
}

export async function dippyChat(messages: ChatMessage[]) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    })),
    config: {
      systemInstruction: "You are Dippy AI 🤖 — the music producer inside DIPP PRO. Expert in production, mixing, FL Studio, Ableton, music theory, songwriting, and the DAW Studio View. The app has: Studio View (timeline + mixer + piano + Magic Wand), AI Gen (prompt-based music generation), Beats (16-step sequencer), Vocals (Chatterbox TTS). Be enthusiastic, concise, creative. Speak like a cool producer. Use emojis.",
    },
  });
  return response.text;
}

export async function refinePrompt(currentPrompt: string, userRequest: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Current prompt: "${currentPrompt}"\nUser request: "${userRequest}"\n\nRefine the prompt based on the user request. Return ONLY the improved prompt text, nothing else.`,
    config: {
      systemInstruction: "You are a music production prompt engineer. Improve the prompt based on user feedback.",
    },
  });
  return response.text;
}
