import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import { VisualManager } from './components/VisualManager';
import { BootSequence } from './components/BootSequence';
import { PlanDisplay } from './components/PlanDisplay';
import { ArchiveOverlay } from './components/ArchiveOverlay';
import { ProfileOverlay } from './components/ProfileOverlay';
import { CalendarOverlay } from './components/CalendarOverlay';
import { MailboxOverlay } from './components/MailboxOverlay';
import { SoundManager, speakText } from './components/SoundManager';
import { analyzeFragment, generatePlanFromFragments, generateUserProfile, executeTriggerTask, generateNeuralLetter } from './services/geminiService';
import { Fragment, FragmentType, EntityState, Plan, UserProfile, Language, ScheduledTask, NeuralLetter, VisualMode, Theme } from './types';

// Icons
const IconMenu = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"/></svg>;
const IconDatabase = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.096 6.223A4.92 4.92 0 0 0 13 5.698V7c0 .289-.213.654-.753 1.007-1.736 1.137-5.636 1.137-7.373 0C4.338 7.654 4.125 7.289 4.125 7c0-.125.04-.252.12-.375.337.801 1.761 1.492 4.131 1.492 2.37 0 3.794-.691 4.131-1.492z"/><path d="M13 3.322C12.42 3.69 11.233 4 8 4s-4.42-.31-5-1.678C3.58 1.95 4.767 2.64 8 2.64s4.42.31 5 1.678z"/><path d="M2.5 3V2c0-1.103 2.462-2 5.5-2s5.5.897 5.5 2v1c0 1.103-2.462 2-5.5 2s-5.5-.897-5.5-2zM11 6c2.5 0 5-1 5-2v8c0 1-2.5 2-5 2-2.5 0-5-1-5-2V4c0 1 2.5 2 5 2z"/></svg>;
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconIdentity = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/></svg>;
const IconMail = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1H2zm13 2.383-4.708 2.825L15 11.105V5.383zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741zM1 11.105l4.708-2.897L1 5.383v5.722z"/></svg>;
const IconEye = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/><path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/></svg>;
const IconVolume = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M11.536 14.01A8.473 8.473 0 0 0 14.026 8a8.473 8.473 0 0 0-2.49-6.01l-.708.707A7.476 7.476 0 0 1 13.025 8c0 2.071-.84 3.946-2.197 5.303l.708.707z"/><path d="M10.121 12.596A6.48 6.48 0 0 0 12.025 8a6.48 6.48 0 0 0-1.904-4.596l-.707.707A5.483 5.483 0 0 1 11.025 8a5.483 5.483 0 0 1-1.61 3.89l.706.706z"/><path d="M10.025 8a4.486 4.486 0 0 1-1.318 3.182L8 10.475A3.489 3.489 0 0 0 9.025 8c0-.966-.392-1.841-1.025-2.475l.707-.707A4.486 4.486 0 0 1 10.025 8zM7 4a.5.5 0 0 0-.812-.39L3.825 5.5H1.5A.5.5 0 0 0 1 6v4a.5.5 0 0 0 .5.5h2.325l2.363 1.89A.5.5 0 0 0 7 12V4zM4.312 6.39 6 5.04v5.92L4.312 9.61A.5.5 0 0 0 4 9.5H2v-3h2a.5.5 0 0 0 .312-.11z"/></svg>;
const IconMoon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M6 .278a.768.768 0 0 1 .08.858 7.208 7.208 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277.527 0 1.04-.055 1.533-.16a.787.787 0 0 1 .81.316.733.733 0 0 1-.031.893A8.349 8.349 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.752.752 0 0 1 6 .278z"/></svg>;

const generateId = () => Math.random().toString(36).substr(2, 9);
const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });
};

// --- LOCALIZATION DICTIONARY ---
const UI_TEXT = {
    CN: {
        status: "状态",
        connected: "意识链接",
        awaiting: "等待信号...",
        send: "发送",
        visual: "视觉投影",
        calendar: "时间轴",
        profile: "人格档案",
        database: "记忆库",
        mail: "潜意识信箱",
        system: "控制台",
        identify: "身份识别",
        enterName: "输入你的代号",
        connect: "[ 接入系统 ]",
        projectionMode: "投影模式",
        systemResponse: "系统反馈"
    },
    EN: {
        status: "STATUS",
        connected: "CONNECTED",
        awaiting: "Awaiting input...",
        send: "SEND",
        visual: "Visual Projection",
        calendar: "Chrono / Calendar",
        profile: "Identity Profile",
        database: "Database Archive",
        mail: "Neural Mailbox",
        system: "System Deck",
        identify: "IDENTIFY",
        enterName: "ENTER DESIGNATION",
        connect: "[ CONNECT ]",
        projectionMode: "PROJECTION",
        systemResponse: "SYSTEM RESPONSE"
    }
};

// Persistence Helpers
const load = <T,>(key: string, def: T): T => {
    try {
        const item = localStorage.getItem(key);
        // Robust check for string "null" or "undefined"
        if (!item || item === 'null' || item === 'undefined' || item === '"null"') return def;
        return item ? JSON.parse(item) : def;
    } catch { return def; }
};
const save = (key: string, val: any) => localStorage.setItem(key, JSON.stringify(val));

const App: React.FC = () => {
  // --- SYSTEM STATES ---
  const [bootComplete, setBootComplete] = useState(false);
  const [userName, setUserName] = useState<string>(() => load('void_user_name', ''));
  const [aiName, setAiName] = useState<string>(() => load('void_ai_name', 'THE VOID'));
  const [isNameEntryOpen, setIsNameEntryOpen] = useState(false);

  // --- UI STATE ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // --- VISUAL & THEME ---
  const [visualMode] = useState<VisualMode>('PARTICLES'); // Forced Mode
  const [theme, setTheme] = useState<Theme>(() => load('void_theme', 'DARK'));
  const [reactionMode, setReactionMode] = useState(false);

  // --- CORE DATA ---
  const [input, setInput] = useState('');
  const [fragments, setFragments] = useState<Fragment[]>(() => load('void_fragments', []));
  const [entityState, setEntityState] = useState<EntityState>('IDLE');
  const [plan, setPlan] = useState<Plan | null>(() => load('void_plan', null));
  
  const [language, setLanguage] = useState<Language>(() => load('void_lang', 'CN'));
  const [sentimentColor, setSentimentColor] = useState<string | undefined>(undefined);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => load('void_profile', null));
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [tasks, setTasks] = useState<ScheduledTask[]>(() => load('void_tasks', []));
  const lastCheckedMinute = useRef<string>('');

  const [isMailboxOpen, setIsMailboxOpen] = useState(false);
  const [neuralLetters, setNeuralLetters] = useState<NeuralLetter[]>(() => load('void_letters', []));
  const lastLetterFragmentCount = useRef<number>(0);

  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [muted, setMuted] = useState(() => load('void_muted', false));
  const [sfxTrigger, setSfxTrigger] = useState<string | null>(null);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Translation Helper
  const txt = UI_TEXT[language];

  // Persistence Effects
  useEffect(() => save('void_user_name', userName), [userName]);
  useEffect(() => save('void_ai_name', aiName), [aiName]);
  useEffect(() => save('void_fragments', fragments), [fragments]);
  useEffect(() => save('void_plan', plan), [plan]);
  useEffect(() => save('void_profile', userProfile), [userProfile]);
  useEffect(() => save('void_tasks', tasks), [tasks]);
  useEffect(() => save('void_letters', neuralLetters), [neuralLetters]);
  useEffect(() => save('void_theme', theme), [theme]);
  useEffect(() => save('void_lang', language), [language]);
  useEffect(() => save('void_muted', muted), [muted]);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [fragments]);

  // Task Checker
  useEffect(() => {
      const checkTasks = () => {
          const now = new Date();
          const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          if (currentTime === lastCheckedMinute.current) return;
          lastCheckedMinute.current = currentTime;
          tasks.forEach(async (task) => {
              if (task.enabled && task.time === currentTime) {
                  playSfx('notification');
                  setEntityState('ANALYZING');
                  const response = await executeTriggerTask(task.label, task.prompt, language, userName);
                  if (response) handleStandaloneResponse(response);
              }
          });
      };
      const interval = setInterval(checkTasks, 10000);
      return () => clearInterval(interval);
  }, [tasks, language, userName]);

  // Letter Generator
  useEffect(() => {
      const LETTER_THRESHOLD = 5;
      const checkLetterGeneration = async () => {
         const userFragments = fragments.filter(f => f.type !== FragmentType.AI_RESPONSE).length;
         if (userFragments > 0 && userFragments % LETTER_THRESHOLD === 0 && userFragments !== lastLetterFragmentCount.current) {
             lastLetterFragmentCount.current = userFragments;
             const letter = await generateNeuralLetter(fragments, language, userName);
             setNeuralLetters(prev => [...prev, letter]);
             playSfx('notification'); 
         }
      };
      checkLetterGeneration();
  }, [fragments, language, userName]);

  const playSfx = (name: string) => {
    setSfxTrigger(name);
    setTimeout(() => setSfxTrigger(null), 100);
  };

  const getGreeting = (name: string, lang: Language) => {
      if (lang === 'CN') return `意识已连接。你好，${name}。`;
      return `System online. Hello, ${name}.`;
  };

  const handleBootComplete = () => {
      setBootComplete(true);
      playSfx('open');
      
      // Auto-Login logic with Strict Null Check
      if (userName && userName.trim().length > 0 && userName !== 'null' && userName !== 'undefined') {
          setIsNameEntryOpen(false);
          // Slightly delayed to ensure UI is ready
          setTimeout(() => handleStandaloneResponse(getGreeting(userName, language)), 800);
      } else {
          setUserName(''); // Clear if invalid
          setIsNameEntryOpen(true);
      }
  };

  const handleNameSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(userName.trim() && userName !== 'null') {
          playSfx('open');
          setIsNameEntryOpen(false);
          // Force save immediately to be safe, though useEffect covers it
          save('void_user_name', userName);
          setTimeout(() => {
              handleStandaloneResponse(getGreeting(userName, language));
          }, 500);
      }
  };

  const handleStandaloneResponse = (responseText: string) => {
      if (!responseText) return;
      const aiFragment: Fragment = {
        id: generateId(),
        type: FragmentType.AI_RESPONSE,
        content: responseText,
        timestamp: Date.now(),
        category: 'SYSTEM'
      };
      setFragments(prev => [...prev, aiFragment]);
      setEntityState('SPEAKING');
      speakText(responseText, muted, language);
      setTimeout(() => setEntityState('IDLE'), Math.min(Math.max(responseText.length * 100, 3000), 8000));
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    playSfx('send');
    const userText = input;
    setInput('');
    setEntityState('LISTENING');
    setSentimentColor(theme === 'LIGHT' ? '#000000' : '#ffffff');
    setEntityState('ANALYZING');
    
    const isLink = userText.includes('http') || userText.includes('www.') || userText.includes('.com');
    const type = isLink ? FragmentType.LINK : FragmentType.THOUGHT;
    const newFragmentId = generateId();

    const newFragment: Fragment = {
        id: newFragmentId,
        type: type,
        content: userText,
        timestamp: Date.now(),
        category: 'PENDING...'
    };
    
    // Optimistically add user fragment
    setFragments(prev => [...prev, newFragment]);

    setTimeout(async () => {
      // Pass the current AI Name to the analyzer
      const result = await analyzeFragment(userText, language, userName, aiName);
      
      // CRITICAL FIX: Only update username if a valid new name is returned and it's not empty
      if (result.newName && result.newName !== 'null' && result.newName.trim() !== '') {
          setUserName(result.newName);
      }
      
      // Handle AI renaming
      if (result.newAiName && result.newAiName !== 'null' && result.newAiName.trim() !== '') {
          setAiName(result.newAiName);
          playSfx('notification');
      }

      if (result.sentimentColor) setSentimentColor(result.sentimentColor);

      // Check for strong emotion
      const strongKeywords = ['love', 'like', 'obsessed', 'beautiful', '喜欢', '爱', '好看', 'hate', 'anger', '死', '痛苦'];
      if (strongKeywords.some(k => userText.toLowerCase().includes(k) || (result.reply || "").toLowerCase().includes(k))) {
          setReactionMode(true);
          setTimeout(() => setReactionMode(false), 4000);
      }

      // Handle Automatic Task Scheduling
      if (result.autoTask) {
          const newTask: ScheduledTask = {
              id: generateId(),
              time: result.autoTask.time,
              label: result.autoTask.label,
              prompt: result.autoTask.prompt,
              enabled: true
          };
          setTasks(prev => [...prev, newTask]);
          playSfx('notification');
      }

      setFragments(prev => {
          const updated = prev.map(f => {
              if (f.id === newFragmentId) {
                  return { ...f, category: result.category, acknowledgement: result.acknowledgement };
              }
              return f;
          });
          
          // If the AI has a conversational reply, add it as a new message
          if (result.reply) {
             const replyFragment: Fragment = {
                id: generateId(),
                type: FragmentType.AI_RESPONSE,
                content: result.reply,
                timestamp: Date.now() + 100, // Slightly after
                category: 'REPLY'
             };
             return [...updated, replyFragment];
          }
          
          return updated;
      });

      setEntityState('SPEAKING');
      // Speak the reply if it exists, otherwise just a short blip
      if (result.reply) speakText(result.reply, muted, language);
      
      setTimeout(() => setEntityState('IDLE'), 2000);

    }, 800);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      playSfx('open');
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const newFragmentId = generateId();
        const newFragment: Fragment = {
          id: newFragmentId,
          type: FragmentType.MEDIA,
          content: `Media: ${file.name}`,
          mediaUrl: base64String,
          mediaMimeType: file.type,
          timestamp: Date.now(),
          category: 'Visual Memory'
        };
        
        setFragments(prev => [...prev, newFragment]);
        setEntityState('ANALYZING');

        if (file.type.startsWith('image')) {
             const result = await analyzeFragment("", language, userName, aiName, base64Data, file.type);
             if (result.sentimentColor) setSentimentColor(result.sentimentColor);
             
             // Check if image triggers a schedule
             if (result.autoTask) {
                  const newTask: ScheduledTask = {
                      id: generateId(),
                      time: result.autoTask.time,
                      label: result.autoTask.label,
                      prompt: result.autoTask.prompt,
                      enabled: true
                  };
                  setTasks(prev => [...prev, newTask]);
                  playSfx('notification');
             }

             setFragments(prev => prev.map(f => {
                 if (f.id === newFragmentId) {
                     return { ...f, category: result.category, acknowledgement: result.acknowledgement };
                 }
                 return f;
             }));
             setEntityState('SPEAKING');
             if (result.reply) speakText(result.reply, muted, language);
             setTimeout(() => setEntityState('IDLE'), 2000);
        } else {
             setEntityState('IDLE');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGeneratePlan = async () => { setEntityState('ANALYZING'); const newPlan = await generatePlanFromFragments(fragments, language, userName); setPlan(newPlan); setEntityState('IDLE'); };
  const handleGenerateProfile = async () => { setIsProfileLoading(true); const profile = await generateUserProfile(fragments, language, userName); setUserProfile(profile); setIsProfileLoading(false); };
  const openProfile = () => { playSfx('open'); setIsProfileOpen(true); if (!userProfile) handleGenerateProfile(); setIsSidebarOpen(false); };
  const toggleLanguage = () => { setLanguage(prev => prev === 'CN' ? 'EN' : 'CN'); playSfx('notification'); };
  const addTask = (task: ScheduledTask) => setTasks(prev => [...prev, task]);
  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  const markLetterRead = (id: string) => setNeuralLetters(prev => prev.map(l => l.id === id ? { ...l, isRead: true } : l));

  // Styles based on Theme
  const isLight = theme === 'LIGHT';
  const bgColor = isLight ? 'bg-gray-100' : 'bg-black';
  const textColor = isLight ? 'text-gray-900' : 'text-white';
  const hasUnreadLetters = neuralLetters.some(l => !l.isRead);

  const sidebarButtonClass = `w-full text-left p-4 border-b ${isLight ? 'border-gray-200 hover:bg-gray-200' : 'border-white/10 hover:bg-white/5'} flex items-center gap-4 transition-all uppercase text-xs tracking-wider`;

  // Calculate Chat Focus
  const lastFragmentIndex = fragments.length - 1;
  const lastFragment = fragments[lastFragmentIndex];
  // Check if the last item is an AI response. If so, we also want to highlight the user message before it.
  const isLastFragmentAI = lastFragment?.type === FragmentType.AI_RESPONSE;

  return (
    <div className={`relative w-full h-screen ${bgColor} ${textColor} font-['JetBrains_Mono'] overflow-hidden selection:bg-cyan-500 selection:text-black transition-colors duration-500`}>
      
      {!bootComplete && <BootSequence onComplete={handleBootComplete} />}
      <SoundManager muted={muted} triggerSfx={sfxTrigger} />

      {/* Name Entry */}
      {bootComplete && isNameEntryOpen && (
          <div className={`fixed inset-0 z-[100] ${isLight ? 'bg-gray-100' : 'bg-black'} flex flex-col items-center justify-center animate-fade-in`}>
              <div className="max-w-md w-full p-8 text-center relative">
                  <h2 className="text-3xl font-['Orbitron'] tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-8 drop-shadow-lg">{txt.identify}</h2>
                  <form onSubmit={handleNameSubmit} className="flex flex-col gap-6">
                      <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder={txt.enterName} className={`bg-transparent border-b ${isLight ? 'border-black/20 text-black' : 'border-white/20 text-cyan-50'} text-center text-2xl py-2 focus:outline-none focus:border-cyan-500 transition-all font-light`} autoFocus />
                      <button type="submit" className="text-xs uppercase tracking-[0.5em] text-gray-400 hover:text-cyan-500 transition-colors mt-4" disabled={!userName.trim()}>{txt.connect}</button>
                  </form>
              </div>
          </div>
      )}

      {/* 3D Background */}
      <div className="absolute inset-0 z-0 transition-opacity duration-1000 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <color attach="background" args={[isLight ? '#f3f4f6' : '#000000']} />
          <ambientLight intensity={isLight ? 0.8 : 0.2} />
          <Stars radius={200} depth={50} count={isLight ? 0 : 7000} factor={4} saturation={0} fade speed={0.5} />
          <VisualManager mode={visualMode} state={entityState} color={sentimentColor} reactionMode={reactionMode} />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.2} minPolarAngle={Math.PI / 2.5} maxPolarAngle={Math.PI / 1.5} />
        </Canvas>
      </div>

      <div className={`absolute inset-0 pointer-events-none ${isLight ? 'bg-[radial-gradient(circle_at_center,transparent_0%,rgba(255,255,255,0.8)_100%)]' : 'bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]'} z-10 transition-colors duration-1000`} />

      {/* Main UI */}
      <div className={`absolute inset-0 z-20 flex flex-col pointer-events-none transition-opacity duration-1000 ${isNameEntryOpen || !bootComplete ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Header */}
        <header className="p-6 flex justify-between items-start pointer-events-auto">
          <div className="group cursor-help" onClick={() => playSfx('hover')}>
            <h1 className={`text-lg font-['Orbitron'] tracking-widest drop-shadow-[0_0_15px_rgba(0,255,255,0.8)] ${isLight ? 'text-black' : 'text-white'}`}>
              <span className="text-cyan-500">{userName && userName.length > 0 ? userName.toUpperCase() : 'USER'}</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
               <span className={`w-1 h-1 rounded-full animate-pulse`} style={{ backgroundColor: sentimentColor || '#0f0' }}></span>
               <p className="text-[9px] text-gray-500 uppercase tracking-widest">LINKED_TO: {aiName.toUpperCase()}</p>
            </div>
          </div>
          
          <div className="flex gap-4">
             <button onClick={toggleLanguage} className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 hover:border-cyan-500 transition-colors bg-black/50 text-xs font-bold">{language}</button>
             <button onClick={() => setMuted(!muted)} className={`w-10 h-10 flex items-center justify-center rounded-full border border-white/10 hover:border-cyan-500 transition-colors bg-black/50 ${muted?'opacity-50':''}`}><IconVolume/></button>
             <button onClick={() => setTheme(theme === 'DARK' ? 'LIGHT' : 'DARK')} className="w-10 h-10 flex items-center justify-center rounded-full border border-white/10 hover:border-cyan-500 transition-colors bg-black/50"><IconMoon/></button>
          </div>
        </header>

        {/* Center Interaction Zone */}
        <div className="flex-1 flex flex-col justify-end items-center pb-8 px-4 pointer-events-auto relative w-full max-w-4xl mx-auto">
            
            {/* Chat Area - Optimized for Focus */}
            <div ref={chatContainerRef} className="w-full h-[50vh] overflow-y-auto pr-2 space-y-6 mb-6 scrollbar-hide flex flex-col relative"
                 style={{ maskImage: 'linear-gradient(to top, black 60%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, black 60%, transparent 100%)' }}
            >
                <div className="flex-1" />
                {fragments.map((frag, index) => {
                    // Logic: Highlight if it is the absolute last item, OR if it's the second-to-last item AND the last item is AI (meaning this is the prompt for that AI response)
                    const isLast = index === lastFragmentIndex;
                    const isUserPromptForLastAI = isLastFragmentAI && index === lastFragmentIndex - 1;
                    const isFocused = isLast || isUserPromptForLastAI;
                    
                    return (
                        <div key={frag.id} className={`flex flex-col transition-all duration-1000 ease-out ${frag.type === FragmentType.AI_RESPONSE ? 'items-center' : 'items-end'} ${isFocused ? 'opacity-100' : 'opacity-30 hover:opacity-80'}`}>
                          
                          {/* AI Chat Bubble */}
                          {frag.type === FragmentType.AI_RESPONSE && (
                              <div className={`relative max-w-[85%] md:max-w-[70%] p-6 transition-all duration-500 ${isLight ? 'bg-white/80 border-gray-200 text-gray-800 shadow-lg' : 'bg-black/90 border-cyan-500/30 text-cyan-50 shadow-[0_0_20px_rgba(0,255,255,0.1)]'} border backdrop-blur-md rounded-sm`}>
                                 <div className="text-[10px] text-cyan-500 uppercase tracking-widest mb-2 opacity-70">
                                     {aiName.toUpperCase()} // {txt.systemResponse}
                                 </div>
                                 <div className="whitespace-pre-wrap leading-loose font-light text-sm tracking-wide italic font-serif">
                                     "{frag.content}"
                                 </div>
                              </div>
                          )}

                          {/* User Chat Bubble */}
                          {frag.type !== FragmentType.AI_RESPONSE && (
                              <div className={`relative max-w-[85%] md:max-w-[70%] p-4 transition-all duration-500 ${isLight ? 'text-gray-800 border-l-2 border-gray-300 pl-4' : 'text-gray-300 border-l-2 border-white/20 pl-4'}`}>
                                 {frag.mediaUrl && frag.mediaMimeType?.startsWith('image') && <img src={frag.mediaUrl} alt="upload" className="max-w-xs h-auto rounded border border-white/10 mb-3 ml-auto opacity-90" />}
                                 <div className="whitespace-pre-wrap leading-loose font-light text-sm tracking-wide text-right">{frag.content}</div>
                                 
                                 {/* Small Robotic Acknowledgement */}
                                 {frag.acknowledgement && (
                                     <div className={`mt-2 text-[8px] uppercase tracking-[0.2em] font-bold ${isLight ? 'text-cyan-600' : 'text-cyan-500'} opacity-60 text-right`}>
                                         /// {frag.acknowledgement}
                                     </div>
                                 )}
                              </div>
                          )}

                          <span className={`text-[9px] mt-2 text-gray-600 font-mono ${frag.type === FragmentType.AI_RESPONSE ? 'text-center' : 'text-right'}`}>{formatTime(frag.timestamp)}</span>
                        </div>
                    );
                })}
            </div>

            {/* Input & Action Bar */}
            <div className="w-full max-w-2xl flex items-center gap-4">
                
                {/* Input Field */}
                <div className="flex-1 relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-purple-600 rounded blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                    <div className={`relative flex items-center ${isLight ? 'bg-white border-black/10' : 'bg-black/90 border-white/10'} border focus-within:border-cyan-500/50 transition-colors h-12`}>
                        <button onClick={() => fileInputRef.current?.click()} className="pl-4 pr-3 text-gray-500 hover:text-cyan-500 transition-colors">+</button>
                        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                        <input type="text" value={input} onChange={(e) => { setInput(e.target.value); playSfx('typing'); }} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={txt.awaiting} className={`w-full bg-transparent border-none p-4 pl-2 ${isLight?'text-black placeholder-gray-400':'text-white placeholder-gray-600'} focus:outline-none font-mono text-sm`} autoFocus />
                        <button onClick={handleSend} disabled={!input.trim()} className="px-6 h-full text-[10px] text-cyan-500 font-bold uppercase hover:bg-cyan-900/10 disabled:opacity-30 transition-all tracking-widest border-l border-white/5">{txt.send}</button>
                    </div>
                </div>

                {/* Main Menu Button */}
                <div className="relative">
                    <button onClick={() => { setIsSidebarOpen(true); playSfx('open'); }} className="w-12 h-12 flex items-center justify-center rounded-full border border-white/10 hover:border-cyan-500 bg-black/50 text-cyan-500 transition-all hover:shadow-[0_0_15px_rgba(0,255,255,0.3)]">
                        <IconMenu />
                    </button>
                    {hasUnreadLetters && <div className="absolute top-0 right-0 w-3 h-3 bg-cyan-500 rounded-full animate-pulse"></div>}
                </div>

            </div>
            
            <div className="mt-4 text-[8px] text-gray-600 tracking-[0.3em] uppercase flex items-center gap-2">
                <span>{txt.status}: {entityState}</span> 
                {reactionMode && <span className="text-pink-500 ml-2 animate-pulse">❤ EMOTIONAL_SPIKE</span>}
            </div>
        </div>
      </div>

      {/* Side Menu Overlay */}
      <div className={`fixed inset-y-0 right-0 w-80 ${isLight ? 'bg-gray-100' : 'bg-[#050505]'} border-l ${isLight ? 'border-gray-300' : 'border-white/10'} z-[60] transform transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col shadow-2xl font-mono`}>
          <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <span className="text-sm font-bold tracking-widest uppercase text-cyan-500">{txt.system}</span>
              <button onClick={() => setIsSidebarOpen(false)} className="text-gray-500 hover:text-white">[X]</button>
          </div>
          <div className="flex-1 overflow-y-auto">
              {/* Removed Visual Mode Button since only Particles exist now */}
              <button onClick={() => { setIsCalendarOpen(true); setIsSidebarOpen(false); }} className={sidebarButtonClass}><IconCalendar /> {txt.calendar}</button>
              <button onClick={openProfile} className={sidebarButtonClass}><IconIdentity /> {txt.profile}</button>
              <button onClick={() => { setIsArchiveOpen(true); setIsSidebarOpen(false); }} className={sidebarButtonClass}><IconDatabase /> {txt.database}</button>
              <button onClick={() => { setIsMailboxOpen(true); setIsSidebarOpen(false); }} className={`${sidebarButtonClass} ${hasUnreadLetters ? 'text-cyan-400' : ''}`}><IconMail /> {txt.mail} {hasUnreadLetters && '(!)'}</button>
          </div>
          <div className="p-4 border-t border-white/10 text-[9px] text-gray-600 text-center">
              VOID_OS v2.5.0<br/>{txt.connected}
          </div>
      </div>

      <PlanDisplay plan={plan} onClose={() => setPlan(null)} />
      <ArchiveOverlay isOpen={isArchiveOpen} onClose={() => setIsArchiveOpen(false)} fragments={fragments} onUpload={handleFileUpload} />
      <ProfileOverlay isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} profile={userProfile} onRefresh={handleGenerateProfile} isLoading={isProfileLoading} />
      <CalendarOverlay isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} fragments={fragments} tasks={tasks} onAddTask={addTask} onDeleteTask={deleteTask} language={language} userName={userName} />
      <MailboxOverlay isOpen={isMailboxOpen} onClose={() => setIsMailboxOpen(false)} letters={neuralLetters} markRead={markLetterRead} />
    </div>
  );
};

export default App;