import "server-only";

import { GoogleGenAI } from "@google/genai";

let client: GoogleGenAI | null = null;

// Gemini client. Server route handlers only: GEMINI_API_KEY must never reach the browser.
export function getGemini() {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("Missing GEMINI_API_KEY");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

// Override with GEMINI_MODEL if Google retires this one.
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
