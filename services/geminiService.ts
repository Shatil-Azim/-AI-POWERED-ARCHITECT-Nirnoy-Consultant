import { GoogleGenAI } from "@google/genai";
import { ProjectParams, CalculationResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDesignConsultation = async (
  params: ProjectParams,
  metrics: CalculationResult
): Promise<string> => {
  const model = "gemini-2.5-flash";

  const roadsDesc = params.roads.map(r => `${r.direction} (${r.width}ft)`).join(', ');
  
  const prompt = `
    Act as a senior Principal Architect and Building Code Consultant in Bangladesh (IAB Member) adhering to BNBC 2020.
    
    **Project Snapshot:**
    - Location: ${params.areaZone}, ${params.city}
    - Plot Size: ${params.landAreaKatha} Katha (${metrics.landAreaSqFt.toFixed(0)} sq ft)
    - Connected Roads: ${roadsDesc}
    - Type: ${params.projectType}
    - FAR: ${metrics.far} | MGC: ${metrics.maxGroundCoveragePercent}%
    - Target Height: G+${params.proposedStories} Stories
    
    **Your Task:**
    Provide a high-level strategic brief in Markdown. Do NOT provide generic introductions. Go straight to value.
    
    **1. Strategic Space Planning (The "Uncommon" Advice):**
    - Suggest a layout strategy specifically for this plot orientation and road configuration to maximize air flow and reduce heat gain in Dhaka's climate.
    - Propose a unit distribution (e.g., "Two 1500sft units vs One 3000sft luxury unit") based on the ${params.areaZone} market demographic.
    - Suggest placement of the core (lift/stairs) to optimize the buildable area.

    **2. Tax & Utility Optimization:**
    - List 3 specific BNBC or Govt incentives to reduce holding tax or utility bills (e.g., Solar panel requirements for grid feedback, Rainwater harvesting rebates, Green building certification perks).

    **3. Value Engineering:**
    - Suggest one material choice or structural decision that could save cost without compromising the ${params.proposedStories}-story structure (e.g., Hollow blocks vs Red bricks).

    **4. Compliance Warnings:**
    - Identify the single biggest risk for this specific plot size and road width combination in the permit process.

    Tone: Executive, knowledgeable, direct.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    return response.text || "Unable to generate consultation at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to the Design Consultant AI. Please check your connection.";
  }
};
