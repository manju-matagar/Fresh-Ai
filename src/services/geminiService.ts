import { GoogleGenAI, Type } from "@google/genai";
import { AssessmentResult, LearningStep } from "../types";

const getApiKey = () => {
  // Use import.meta.env for Vite local support, fall back to process.env for AI Studio preview
  const key = (import.meta.env?.VITE_GEMINI_API_KEY) || (process.env.GEMINI_API_KEY);
  
  if (!key || key === "your_key" || key === "your_real_key_here" || key.trim() === "") {
    return null;
  }
  return key;
};

export async function assessSkills(jobDescription: string, resumeText: string): Promise<AssessmentResult> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Missing or invalid GEMINI_API_KEY. If running locally, please add a valid key to your .env file.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Analyze the following Job Description and Resume.
      
      CRITICAL INSTRUCTION: Semantic Skill Extraction & Mapping
      - Professionals often list broad technologies (e.g., "Java", "Python", "React"). 
      - Job descriptions often list specific features or sub-topics (e.g., "Inheritance", "Collections", "Hooks", "List Comprehension").
      - You must perform Hierarchical Analysis: If a candidate lists a broad technology and has significant experience in it, you SHOULD infer they possess the core sub-skills required by the Job Description.
      - For Example: If JD asks for "Inheritance" and the Resume shows 3 years of "Java", count "Inheritance" as a match and label it "Inheritance (Derived from Java)".
      
      TASKS:
      1. Extract required skills from Job Description.
      2. Extract candidate skills from Resume.
      3. For skills required by the JD but not explicitly in the Resume, check if they are inherent to a broader technology the candidate DOES have. If yes, add them to candidateSkills with the note "(Derived)".
      4. Calculate match percentage based on this deep semantic understanding (not just keyword matching).
      5. Identify missing skills that are fundamentally different or not implied.
      6. Assign proficiency levels only if evidence exists.
      7. Provide a summary highlighting these implicit strengths.

      Job Description:
      ${jobDescription}

      Resume:
      ${resumeText}
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchPercentage: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          requiredSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          candidateSkills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING, description: "The skill name, including (Derived) if inferred from parent technology." },
                level: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced", "Not Specified"] }
              },
              required: ["skill", "level"]
            }
          },
          missingSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["matchPercentage", "summary", "requiredSkills", "candidateSkills", "missingSkills"]
      }
    }
  });

  const text = result.text;
  if (!text) {
    throw new Error("AI returned an empty response. This might be due to a safety filter or API issue.");
  }

  try {
    // Attempt to find JSON if the model included conversational filler
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const cleanedJson = jsonMatch ? jsonMatch[0] : text;
    return JSON.parse(cleanedJson);
  } catch (err) {
    console.error("Failed to parse AI assessment response as JSON:", text);
    throw new Error("AI response was not in a valid format. Please try again.");
  }
}

export async function generateLearningPlan(missingSkills: string[]): Promise<LearningStep[]> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Missing or invalid GEMINI_API_KEY. Please check your setup.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Generate a personalized learning plan for the following missing skills.
      For each skill, suggest 2-3 resources (YouTube, Coursera, free platforms) and an estimated time to learn.
      
      Missing Skills: ${missingSkills.join(", ")}
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            skill: { type: Type.STRING },
            estimatedTime: { type: Type.STRING },
            resources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  platform: { type: Type.STRING },
                  url: { type: Type.STRING }
                },
                required: ["name", "platform"]
              }
            }
          },
          required: ["skill", "estimatedTime", "resources"]
        }
      }
    }
  });

  const text = result.text;
  if (!text) {
    throw new Error("AI returned an empty response for the learning plan.");
  }

  try {
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const cleanedJson = jsonMatch ? jsonMatch[0] : text;
    return JSON.parse(cleanedJson);
  } catch (err) {
    console.error("Failed to parse AI learning plan response as JSON:", text);
    throw new Error("AI response was not in a valid JSON array format.");
  }
}
