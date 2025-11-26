import React, { useState, useEffect, useRef } from 'react';
import { ChatSession } from '@google/genai';
import { 
  BookOpen, 
  Play, 
  Code2, 
  Cpu,
  Key,
  ShieldCheck,
  Terminal,
  LogOut,
  ChevronRight,
  Sparkles,
  Lock
} from 'lucide-react';
import { STAGES } from './constants';
import { Message, SimulationStatus } from './types';
import { createChatSession, sendMessageToChat, simulatePythonExecution, setDynamicApiKey } from './services/geminiService';
import { CodeEditor } from './components/CodeEditor';
import { Console } from './components/Console';
import { ChatInterface } from './components/ChatInterface';

const STORAGE_KEY = 'cloudcost_gemini_key';

const App: React.FC = () => {
  // Auth State
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  
  // App State
  const [currentStageId, setCurrentStageId] = useState<number>(1);
  const [code, setCode] = useState<string>(STAGES[0].initialCode);
  const [consoleOutput, setConsoleOutput] = useState<string>('Ready to execute...');
  const [simStatus, setSimStatus] = useState<SimulationStatus>(SimulationStatus.IDLE);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  
  // Refs
  const chatSessionRef = useRef<ChatSession | null>(null);

  const currentStage = STAGES.find(s => s.id === currentStageId) || STAGES[0];

  // 1. Check for stored Key on Mount
  useEffect(() => {
    const storedKey = localStorage.getItem(STORAGE_KEY);
    
    // Check if env var exists (for local dev convenience)
    if (process.env.API_KEY) {
      setHasApiKey(true);
      startNewChat();
      return;
    }

    // Check localStorage
    if (storedKey) {
      setDynamicApiKey(storedKey);
      setHasApiKey(true);
      startNewChat();
    }
  }, []);

  const handleApiKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = apiKeyInput.trim();
    if (key.length > 5) { // Basic validation
      localStorage.setItem(STORAGE_KEY, key);
      setDynamicApiKey(key);
      setHasApiKey(true);
      startNewChat();
    }
  };

  const handleDisconnect = () => {
    // Reset state 
    setHasApiKey(false);
    setChatMessages([]);
    chatSessionRef.current = null;
    setApiKeyInput('');
    
    // Clear storage
    localStorage.removeItem(STORAGE_KEY);
  };

  const startNewChat = () => {
    try {
      chatSessionRef.current = createChatSession();
      setChatMessages([]);
    } catch (e) {
      console.error("Failed to start chat session", e);
    }
  };

  const handleStageChange = (id: number) => {
    setCurrentStageId(id);
    const newStage = STAGES.find(s => s.id === id);
    if (newStage) {
      setCode(newStage.initialCode);
      setConsoleOutput('Ready to execute...');
      setSimStatus(SimulationStatus.IDLE);
    }
  };

  const handleRunCode = async () => {
    setSimStatus(SimulationStatus.RUNNING);
    setConsoleOutput('Executing remotely...');
    
    // Simulate latency for realism
    const result = await simulatePythonExecution(code);
    
    setConsoleOutput(result);
    setSimStatus(SimulationStatus.SUCCESS);
  };

  const handleSendMessage = async (text: string) => {
    if (!chatSessionRef.current) return;

    // Add user message immediately
    const userMsg: Message = { role: 'user', text, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMsg]);
    setIsAiTyping(true);

    // Get AI response
    // Include current code context in the prompt invisibly
    const contextPrompt = `[Context Update - Current Student Code]:\n\`\`\`python\n${code}\n\`\`\`\n\nStudent Question: ${text}`;
    
    const responseText = await sendMessageToChat(chatSessionRef.current, contextPrompt);

    const aiMsg: Message = { role: 'model', text: responseText, timestamp: new Date() };
    setChatMessages(prev => [...prev, aiMsg]);
    setIsAiTyping(false);
  };

  // --------------------------------------------------------------------------
  // RENDER: LANDING / LOGIN SCREEN
  // --------------------------------------------------------------------------
  if (!hasApiKey) {
    return (
      <div className="flex h-screen bg-[#050505] items-center justify-center text-white p-4 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
          <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-blue-900 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-purple-900 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-md w-full bg-[#121212] border border-gray-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center text-center z-10 animate-in fade-in zoom-in duration-500">
          
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-900/50 transform rotate-3">
            <Cpu size={32} className="text-white" />
          </div>
          
          <h1 className="text-3xl font-bold mb-2 tracking-tight">CloudCost</h1>
          <p className="text-blue-400 font-medium mb-8">Python Academy</p>
          
          <form onSubmit={handleApiKeySubmit} className="w-full space-y-4">
             <div className="text-left">
                <label className="text-xs text-gray-400 font-semibold uppercase mb-1.5 block ml-1 flex items-center gap-1">
                  <Key size={12} /> Gemini API Key
                </label>
                <div className="relative group">
                  <input 
                    type="password" 
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-[#1a1a1a] border border-gray-700 rounded-xl px-4 py-3.5 pl-10 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-gray-600 text-white"
                    autoFocus
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <Lock size={16} />
                  </div>
                </div>
                <p className="text-[10px] text-gray-500 mt-2 ml-1 flex items-center gap-1">
                  <ShieldCheck size={10} /> Tu clave se guarda localmente en tu navegador.
                </p>
             </div>

             <button
                type="submit"
                disabled={apiKeyInput.length < 10}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2 group"
              >
                Comenzar <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-800 w-full">
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors bg-gray-800/50 hover:bg-gray-800 px-3 py-1.5 rounded-full"
            >
              <Sparkles size={12} className="text-yellow-400" />
              <span>Obtener API Key gratuita de Google</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // RENDER: MAIN APP
  // --------------------------------------------------------------------------
  return (
    <div className="flex h-screen bg-[#121212] text-white font-sans overflow-hidden">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#0a0a0a] border-r border-gray-800 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-800 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/30">
            <Cpu size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight tracking-tight">CloudCost</h1>
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Python Academy</span>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6">
          <div className="px-6 mb-3 text-[10px] font-bold text-gray-600 uppercase tracking-widest">
            Módulos de Aprendizaje
          </div>
          <ul>
            {STAGES.map((stage) => (
              <li key={stage.id}>
                <button
                  onClick={() => handleStageChange(stage.id)}
                  className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-all relative ${
                    currentStageId === stage.id
                      ? 'text-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {/* Active Indicator Line */}
                  {currentStageId === stage.id && (
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                  )}

                  <div className={`
                    w-6 h-6 rounded flex items-center justify-center text-xs font-bold transition-all
                    ${currentStageId === stage.id ? 'bg-blue-600/20 text-blue-400' : 'bg-gray-800 text-gray-600'}
                  `}>
                    {stage.id}
                  </div>
                  <span className="text-sm font-medium truncate">{stage.title.split(':')[1]}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-800 bg-[#080808]">
          <div className="flex items-center gap-2 mb-4 px-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs text-gray-400">Sistema en línea</span>
          </div>
          <button 
            onClick={handleDisconnect}
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-red-400 hover:bg-red-900/10 p-2 rounded-lg transition-all w-full group"
            title="Cerrar sesión"
          >
            <LogOut size={14} />
            <span>Desconectar API Key</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Header / Instructions */}
        <header className="bg-[#1e1e1e] border-b border-gray-700 p-6 shadow-md z-10">
          <div className="flex justify-between items-start">
            <div className="max-w-3xl">
              <h2 className="text-2xl font-bold text-gray-100 flex items-center gap-2">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-900/30 text-blue-400 text-sm border border-blue-900/50 md:hidden">
                  {currentStage.id}
                </span>
                <span className="hidden md:inline">{currentStage.title}</span>
                <span className="md:hidden text-lg truncate">{currentStage.title.split(':')[1]}</span>
              </h2>
              <p className="mt-2 text-gray-300 leading-relaxed text-sm md:text-base border-l-2 border-gray-600 pl-4">
                {currentStage.task}
              </p>
            </div>
            <div className="hidden lg:flex flex-col gap-2">
              <div className="flex items-center gap-2 text-yellow-400 bg-yellow-900/10 px-4 py-2 rounded-lg text-xs border border-yellow-700/30 shadow-sm">
                <BookOpen size={14} />
                <span>Tip: {currentStage.hints[0]}</span>
              </div>
            </div>
          </div>
          {/* Mobile Nav Trigger (Simplified as stages dots for now) */}
          <div className="flex gap-2 mt-4 md:hidden overflow-x-auto pb-2 scrollbar-hide">
             {STAGES.map(s => (
               <button 
                key={s.id}
                onClick={() => handleStageChange(s.id)}
                className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-all ${
                  currentStageId === s.id ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50' : 'bg-gray-800 border-gray-700 text-gray-400'
                }`}
               >
                 {s.id}
               </button>
             ))}
          </div>
        </header>

        {/* Workspace: Split into Editor and Console */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#121212]">
          
          {/* Left Column: Code & Console */}
          <div className="flex-1 flex flex-col p-4 gap-4 min-w-0 h-1/2 lg:h-auto">
            
            {/* Toolbar */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-gray-400 text-sm px-2">
                <Code2 size={16} className="text-blue-500" />
                <span className="font-mono text-xs hidden sm:inline text-gray-500">source /</span>
                <span className="font-mono text-gray-300 font-bold">main.py</span>
              </div>
              <button
                onClick={handleRunCode}
                disabled={simStatus === SimulationStatus.RUNNING}
                className={`
                  flex items-center gap-2 px-5 py-2 rounded-lg font-semibold text-sm transition-all transform active:scale-95
                  ${simStatus === SimulationStatus.RUNNING 
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
                    : 'bg-green-600 hover:bg-green-500 text-white shadow-lg hover:shadow-green-500/20 border border-green-500'}
                `}
              >
                {simStatus === SimulationStatus.RUNNING ? (
                  <>Running...</>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" />
                    Run Code
                  </>
                )}
              </button>
            </div>

            {/* Editor Area */}
            <div className="flex-1 min-h-0 shadow-2xl rounded-lg overflow-hidden border border-gray-800">
              <CodeEditor code={code} onChange={setCode} />
            </div>

            {/* Console Area */}
            <div className="h-32 md:h-48 flex-shrink-0 shadow-xl rounded-lg overflow-hidden border border-gray-800">
              <Console output={consoleOutput} status={simStatus} />
            </div>
          </div>

          {/* Right Column: AI Tutor */}
          <div className="lg:w-96 border-t lg:border-t-0 lg:border-l border-gray-800 h-1/2 lg:h-auto flex flex-col bg-[#0f0f0f]">
            <ChatInterface 
              messages={chatMessages} 
              onSendMessage={handleSendMessage}
              isTyping={isAiTyping}
              onClear={startNewChat}
            />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;