import { GoogleGenAI } from "@google/genai";
import { Shipment } from "../types";

// Fix: Strictly following the Google GenAI SDK initialization guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getShipmentInsight = async (shipment: Shipment): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a professional, concise summary for a shipping customer about their package ${shipment.trackingNumber}. 
      Current status: ${shipment.status}. 
      Route: ${shipment.origin} to ${shipment.destination}.
      Recent events: ${shipment.events.map(e => `${e.timestamp}: ${e.description}`).join('; ')}.
      Tone: Helpful and reassuring. Keep it under 60 words.`,
    });
    // Fix: Accessing the text property directly (not a method) as per guidelines
    return response.text || "Tracking information is being updated. Please check back shortly.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI insights currently unavailable. Please refer to the timeline below.";
  }
};