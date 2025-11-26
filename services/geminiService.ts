import { GoogleGenAI, ChatSession } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

// Mutable variable to store the key provided by the user in the UI
let dynamicApiKey: string | undefined = undefined;

export const setDynamicApiKey = (key: string) => {
  dynamicApiKey = key;
};

// Helper to get the AI client instance dynamically.
const getAiClient = () => {
  // Prioritize the dynamically set key (User input), then the environment variable.
  const apiKey = dynamicApiKey || process.env.API_KEY;
  
  if (!apiKey) {
      console.warn("API Key is missing. Calls will fail.");
  }

  return new GoogleGenAI({ apiKey: apiKey || "" });
};

// Model configuration
const MODEL_NAME = "gemini-2.5-flash";

export const createChatSession = (): ChatSession => {
  const ai = getAiClient();
  return ai.chats.create({
    model: MODEL_NAME,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
    },
  });
};

export const sendMessageToChat = async (
  session: ChatSession,
  message: string
): Promise<string> => {
  try {
    const response = await session.sendMessage({ message });
    return response.text || "No response text generated.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Lo siento, hubo un error al procesar tu mensaje. Verifica tu API Key o intenta de nuevo.";
  }
};

/**
 * Simulates a Python environment by asking Gemini to execute the code.
 * This is a "Sandbox via LLM" approach suitable for this tutorial level.
 */
export const simulatePythonExecution = async (code: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `You are a Python 3 interpreter. 
      Strictly execute the following code and return ONLY the Standard Output (stdout).
      
      If the code uses 'input()', simulate the following user inputs in order:
      1. 72 (for hours)
      2. 500 (for GB)
      3. 2.5 (for TB)
      
      If there is a syntax error or runtime error, return the Python error message exactly as the interpreter would.
      Do not add markdown formatting or explanations. Just the output.
      
      CODE:
      ${code}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Execution Error:", error);
    return "Error: Could not connect to the execution environment. Please check your API Key.";
  }
};