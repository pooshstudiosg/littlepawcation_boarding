import { GoogleGenAI, Type } from "@google/genai";
import { Dog } from "../types";

// Note: In a real app, API_KEY should be handled securely.
// For this frontend-only demo, we expect it in process.env or input by user.
const API_KEY = process.env.API_KEY || ''; 

let aiClient: GoogleGenAI | null = null;

export const initializeGenAI = (key: string) => {
  aiClient = new GoogleGenAI({ apiKey: key });
};

export const parseDogProfileFromText = async (text: string): Promise<Partial<Dog> | null> => {
  if (!aiClient) {
    console.error("Gemini AI client not initialized");
    return null;
  }

  try {
    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract dog profile information from the following text. If a field is missing, leave it null or use a reasonable default based on context (e.g., if strictly indoor, vaccinated might be true). Text: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            dob: { type: Type.STRING, description: "YYYY-MM-DD format if possible, or estimate year" },
            breed: { type: Type.STRING },
            weight: { type: Type.NUMBER, description: "Weight in kg" },
            gender: { type: Type.STRING, enum: ["Male", "Female"] },
            isVaccinated: { type: Type.BOOLEAN },
            foodAggression: { type: Type.BOOLEAN },
            mealsPerDay: { type: Type.NUMBER },
            foodAllergies: { type: Type.STRING },
            medications: { type: Type.STRING },
            pottyTraining: { type: Type.STRING, enum: ["Pee Pad", "Grass", "Both"] },
            peeBreaksPerDay: { type: Type.NUMBER },
            notes: { type: Type.STRING },
            rate: { type: Type.NUMBER, description: "Daily rate charge" }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Partial<Dog>;
    }
    return null;
  } catch (error) {
    console.error("Error parsing dog profile:", error);
    return null;
  }
};
