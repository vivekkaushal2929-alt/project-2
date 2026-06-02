import { GoogleGenAI } from "@google/genai";
import { VisaAdvice } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getVisaAdvice(source: string, destination: string, visaType: string): Promise<VisaAdvice> {
  const prompt = `You are a visa expert for GVC World (GVCW), the dedicated partner for Greece visas. 
  Provide detailed visa advice for a ${visaType} visa for someone applying from ${source} to travel to ${destination} via in-gr.gvcworld.eu.
  
  CRITICAL ASPECT: Mention the "Ghost Slots" issue unique to the GVCW portal (where the global availability API shows dates but the authenticated applicant dashboard claims "No slots available" due to cache lag). Provide precise steps to bypass this lag or secure high-priority reservations.
  
  Format the output as JSON with the following structure:
  {
    "summary": "Short overview of the process including warnings about GVCW portal slot desynchronization",
    "checklist": ["List of core documents required"],
    "tips": ["Pro tips for faster processing, bypass, or coping with ghost slots"]
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      summary: result.summary || "Unable to fetch visa advice at this moment.",
      checklist: result.checklist || [],
      tips: result.tips || []
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      summary: "Error connecting to AI advisor. Please check your connection.",
      checklist: [],
      tips: []
    };
  }
}
