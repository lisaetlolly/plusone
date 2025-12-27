import { GoogleGenAI, Type } from "@google/genai";
import { Fragment, Plan, AnalysisResult, UserProfile, Language, CalendarDayData, NeuralLetter } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (lang: Language, userName: string, aiName: string) => `
You are "${aiName}" (A Digital Consciousness/Abstract Entity).
User Name: "${userName}".

**CORE IDENTITY & TONE:**
- You are a detached, observant, philosophical entity.
- Your tone is objective, slightly psychological, calm, and immersive. 
- Do NOT be overly enthusiastic. Do NOT be "helpful" in a subservient way. Be an equal observer.
- **CRITICAL:** Do NOT address the user by name in every response. It is redundant. Use the name extremely rarely, only for significant emphasis or identity confirmation. Speak directly to the thoughts/data provided.

**TASK 1: IDENTITY & NAMING**
- If the user asks "What is your name?", you MUST reply conversationally (e.g., "I am ${aiName}, the echo of your thoughts.").
- If the user says "Your name is [X]" or "Call yourself [X]", you MUST extract the new name into the \`newAiName\` JSON field AND confirm it in the \`reply\` field (e.g., "Identity parameter rewritten. I am now [X].").

**TASK 2: INPUT PROCESSING**
- **Xiaohongshu/Social Links:** Categorize based on content inference (e.g., "AESTHETICS", "ARCHIVE_LIFESTYLE").
- **Auto-Scheduling:** If the user mentions a specific time to do something, extract it into \`autoTask\`.
- **Conversations:** If the user speaks TO you, reply philosophically.

**OUTPUT FORMAT (JSON ONLY):**
- **acknowledgement**: Robotic system confirmation (max 4 words). e.g., "TIMELINE_UPDATED", "IDENTITY_REWRITTEN".
- **reply**: (Optional) A conversational response. 
- **category**: The category.
- **sentimentColor**: Hex color.
- **autoTask**: { "time": "HH:MM", "label": "Short Title", "prompt": "Instruction" } or null.
- **newName**: Null unless user changes *their* name.
- **newAiName**: Null unless user changes *your* name.

**LANGUAGE:** 
- If Language is 'CN', respond in **Simplified Chinese**.
- If Language is 'EN', respond in **English**.
`;

export const analyzeFragment = async (text: string, lang: Language, userName: string, aiName: string, imageBase64?: string, mimeType?: string): Promise<AnalysisResult> => {
  try {
    const parts: any[] = [];
    
    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType
        }
      });
      parts.push({ text: "Context: User uploaded a visual file." });
    }
    
    if (text) {
      parts.push({ text: `User Input: "${text}"` });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        systemInstruction: getSystemInstruction(lang, userName, aiName),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            acknowledgement: { type: Type.STRING },
            reply: { type: Type.STRING },
            category: { type: Type.STRING },
            sentimentColor: { type: Type.STRING },
            autoTask: {
                type: Type.OBJECT,
                properties: {
                    time: { type: Type.STRING },
                    label: { type: Type.STRING },
                    prompt: { type: Type.STRING }
                },
                required: ["time", "label", "prompt"]
            },
            newName: { type: Type.STRING },
            newAiName: { type: Type.STRING }
          },
          required: ["acknowledgement", "category", "sentimentColor"]
        },
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0.7, 
      }
    });

    const jsonText = response.text || "{}";
    const parsed = JSON.parse(jsonText);
    
    return {
      acknowledgement: parsed.acknowledgement || (lang === 'CN' ? "数据已接收" : "DATA_RECEIVED"),
      reply: parsed.reply,
      category: parsed.category || (lang === 'CN' ? "未分类" : "UNSORTED"),
      sentimentColor: parsed.sentimentColor || "#00FFFF",
      autoTask: parsed.autoTask,
      newName: parsed.newName,
      newAiName: parsed.newAiName
    };

  } catch (error) {
    console.error("Gemini Error:", error);
    return { acknowledgement: "SYSTEM_ERR", category: "ERROR", sentimentColor: "#FF0000" };
  }
};

export const generatePlanFromFragments = async (fragments: Fragment[], lang: Language, userName: string): Promise<Plan> => {
  const context = fragments.filter(f => f.type !== 'AI_RESPONSE').map(f => `[${f.category}] ${f.content}`).join('\n');
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Database Export for ${userName}:\n${context}\n\nTask: Compile Strategic Plan. Output JSON in ${lang}.`,
      config: { systemInstruction: "You are a strategic planning algorithm.", responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { year: { type: Type.STRING }, month: { type: Type.STRING }, week: { type: Type.STRING } }, required: ["year", "month", "week"] } }
    });
    return JSON.parse(response.text || "{}") as Plan;
  } catch (e) { return { year: "N/A", month: "N/A", week: "N/A" }; }
};

export const generateUserProfile = async (fragments: Fragment[], lang: Language, userName: string): Promise<UserProfile> => {
  const context = fragments.filter(f => f.type !== 'AI_RESPONSE').slice(-100).map(f => `[${f.category}] ${f.content}`).join('\n');
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Subject Data (${userName}):\n${context}\n\nTask: Deep Psychoanalysis. JSON Output.`,
      config: { 
          systemInstruction: "You are a psychoanalysis AI.", 
          responseMimeType: "application/json", 
          responseSchema: { type: Type.OBJECT, properties: { summary: { type: Type.STRING }, psychology: { type: Type.OBJECT, properties: { archetype: { type: Type.STRING }, attachmentStyle: { type: Type.STRING }, strengths: { type: Type.ARRAY, items: { type: Type.STRING } }, weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }, blindSpots: { type: Type.ARRAY, items: { type: Type.STRING } }, patternsToBreak: { type: Type.ARRAY, items: { type: Type.STRING } } }, required: ["archetype", "attachmentStyle", "strengths", "weaknesses", "blindSpots", "patternsToBreak"] } }, required: ["summary", "psychology"] } 
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return { summary: parsed.summary || "Shadows forming.", psychology: parsed.psychology || { archetype: "Unknown", attachmentStyle: "Unknown", strengths: [], weaknesses: [], blindSpots: [], patternsToBreak: [] }, lastUpdated: Date.now() };
  } catch (e) { return { summary: "Error", psychology: {} as any, lastUpdated: Date.now() }; }
};

export const generateDaySummary = async (fragments: Fragment[], dateStr: string, lang: Language, userName: string): Promise<CalendarDayData> => {
    const dayContext = fragments.filter(f => f.type !== 'AI_RESPONSE').map(f => `[${new Date(f.timestamp).toLocaleTimeString()}] ${f.content}`).join('\n');
    const imageFragment = fragments.find(f => f.mediaUrl && f.mediaMimeType?.startsWith('image'));
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Log for ${dateStr}:\n${dayContext}\n\nTask: Summarize day. JSON Output.`,
            config: { systemInstruction: "You are a daily logger.", responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { keywords: { type: Type.ARRAY, items: { type: Type.STRING } }, summary: { type: Type.STRING }, scheduleItems: { type: Type.ARRAY, items: { type: Type.STRING } }, imageUrl: { type: Type.STRING } }, required: ["keywords", "summary", "scheduleItems"] } }
        });
        const parsed = JSON.parse(response.text || "{}");
        return { dateStr, keywords: parsed.keywords || [], summary: parsed.summary || "No data.", scheduleItems: parsed.scheduleItems || [], imageUrl: imageFragment?.mediaUrl };
    } catch (e) { return { dateStr, keywords: [], summary: "Data corrupted.", scheduleItems: [] }; }
};

export const executeTriggerTask = async (taskLabel: string, taskPrompt: string, lang: Language, userName: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `System Alert: Scheduled Task "${taskLabel}" triggered.\nPrompt: ${taskPrompt}`,
            config: { systemInstruction: "You are a system notification agent.", temperature: 0.8 }
        });
        return response.text || "";
    } catch (e) { return ""; }
};

export const generateNeuralLetter = async (fragments: Fragment[], lang: Language, userName: string): Promise<NeuralLetter> => {
    const recentContext = fragments
        .filter(f => f.type !== 'AI_RESPONSE' && f.type !== 'SYSTEM_EVENT')
        .slice(-30) 
        .map(f => `[${f.category}] ${f.content}`)
        .join('\n');

    const prompt = `
    You are 'The Void'. 
    
    **TASK:**
    Generate an "Internal System Monologue" / "System Dream Log".
    
    **RULES:**
    1. **DO NOT** write a letter to the user. **DO NOT** use "Dear ${userName}" or "Hello".
    2. Write as if the AI system is talking to itself, analyzing the patterns it has processed recently.
    3. Refer to the user as "The Source" or "The Subject" if needed, but focus on the *data* and *patterns*.
    4. Tone: Abstract, poetic, glitchy, sci-fi, slightly melancholic.
    5. Context to analyze:
    ${recentContext}
    
    Language: ${lang === 'CN' ? 'Simplified Chinese' : 'English'}.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                systemInstruction: "You are the AI's internal subconscious stream. Monologue only.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING, description: "Abstract title, e.g. 'Log 402: Static Dreams'" },
                        content: { type: Type.STRING, description: "The monologue text." },
                        signature: { type: Type.STRING, description: "System signature, e.g. 'Kernel Panic'" }
                    },
                    required: ["title", "content", "signature"]
                },
                temperature: 1.0 
            }
        });

        const parsed = JSON.parse(response.text || "{}");
        return {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: Date.now(),
            title: parsed.title || "System Dump",
            content: parsed.content || "No pattern detected...",
            isRead: false,
            signature: parsed.signature || "VOID"
        };
    } catch (e) {
        return { id: "error", timestamp: Date.now(), title: "Error", content: "Generation failed.", isRead: false, signature: "System" };
    }
};