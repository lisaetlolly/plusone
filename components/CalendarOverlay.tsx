import React, { useState, useEffect } from 'react';
import { CalendarDayData, ScheduledTask, Fragment } from '../types';
import { generateDaySummary } from '../services/geminiService';

interface CalendarOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  fragments: Fragment[];
  tasks: ScheduledTask[];
  onAddTask: (task: ScheduledTask) => void;
  onDeleteTask: (id: string) => void;
  language: 'CN' | 'EN';
  userName: string;
}

export const CalendarOverlay: React.FC<CalendarOverlayProps> = ({ 
  isOpen, onClose, fragments, tasks, onAddTask, onDeleteTask, language, userName 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<CalendarDayData | null>(null);
  const [isLoadingDay, setIsLoadingDay] = useState(false);
  
  // Task Form State
  const [newTaskTime, setNewTaskTime] = useState('09:00');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newTaskPrompt, setNewTaskPrompt] = useState('');

  if (!isOpen) return null;

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const startDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const handleDayClick = async (day: number) => {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // Filter fragments for this day
      const dayFragments = fragments.filter(f => {
          const d = new Date(f.timestamp);
          return d.getFullYear() === currentDate.getFullYear() && 
                 d.getMonth() === currentDate.getMonth() && 
                 d.getDate() === day;
      });

      if (dayFragments.length === 0) {
          setSelectedDay({ dateStr, keywords: [], summary: "NO DATA LOGGED.", scheduleItems: [] });
          return;
      }

      setIsLoadingDay(true);
      const summary = await generateDaySummary(dayFragments, dateStr, language, userName);
      setSelectedDay(summary);
      setIsLoadingDay(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTaskLabel || !newTaskPrompt) return;
      onAddTask({
          id: Math.random().toString(36).substr(2, 9),
          time: newTaskTime,
          label: newTaskLabel,
          prompt: newTaskPrompt,
          enabled: true
      });
      setNewTaskLabel('');
      setNewTaskPrompt('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/98 backdrop-blur-xl animate-fade-in flex flex-col font-['JetBrains_Mono'] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/50">
            <h2 className="text-xl font-['Orbitron'] text-cyan-100 tracking-[0.2em] flex items-center gap-3">
                <span className="text-cyan-500 text-2xl">📅</span>
                CHRONO_LOG // CALENDAR
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-white uppercase tracking-widest text-xs">
                [ Close Interface ]
            </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            
            {/* Left: Calendar Grid */}
            <div className="flex-1 p-6 md:p-10 overflow-y-auto border-r border-white/5">
                
                {/* Month Nav */}
                <div className="flex justify-between items-center mb-8">
                    <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="text-cyan-500 hover:text-white">&lt; PREV</button>
                    <h3 className="text-xl font-bold text-white uppercase tracking-widest">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="text-cyan-500 hover:text-white">NEXT &gt;</button>
                </div>

                <div className="grid grid-cols-7 gap-2 md:gap-4 text-center">
                    {['S','M','T','W','T','F','S'].map(d => (
                        <div key={d} className="text-gray-600 text-xs font-bold py-2">{d}</div>
                    ))}
                    {Array.from({ length: startDay }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const hasData = fragments.some(f => {
                             const d = new Date(f.timestamp);
                             return d.getFullYear() === currentDate.getFullYear() && 
                                    d.getMonth() === currentDate.getMonth() && 
                                    d.getDate() === day;
                        });

                        return (
                            <button 
                                key={day}
                                onClick={() => handleDayClick(day)}
                                className={`
                                    h-16 md:h-24 border border-white/5 rounded relative hover:bg-white/5 transition-all flex flex-col items-center justify-center group
                                    ${hasData ? 'border-cyan-500/30' : ''}
                                `}
                            >
                                <span className={`text-sm ${hasData ? 'text-cyan-400 font-bold' : 'text-gray-600'}`}>{day}</span>
                                {hasData && <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full mt-2 shadow-[0_0_5px_rgba(0,255,255,0.8)]"></div>}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right: Detail View & Tasks */}
            <div className="w-full md:w-[400px] bg-black/40 flex flex-col border-l border-white/5">
                
                {/* Top: Day Summary */}
                <div className="h-1/2 p-6 border-b border-white/10 overflow-y-auto">
                    <h3 className="text-xs text-gray-500 uppercase tracking-[0.2em] mb-4 border-b border-gray-800 pb-2">
                        MEMORY RECALL
                    </h3>
                    
                    {isLoadingDay ? (
                        <div className="text-cyan-500 animate-pulse text-xs">Reconstructing Timeline...</div>
                    ) : selectedDay ? (
                        <div className="space-y-4 animate-fade-in">
                            <div className="text-lg text-white font-['Orbitron']">{selectedDay.dateStr}</div>
                            
                            {selectedDay.imageUrl && (
                                <img src={selectedDay.imageUrl} className="w-full h-32 object-cover rounded border border-white/20 opacity-80" />
                            )}

                            <p className="text-sm text-gray-300 italic">"{selectedDay.summary}"</p>
                            
                            {selectedDay.keywords.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {selectedDay.keywords.map(k => (
                                        <span key={k} className="text-[10px] bg-purple-900/30 text-purple-300 px-2 py-1 rounded border border-purple-500/20">{k}</span>
                                    ))}
                                </div>
                            )}

                            {selectedDay.scheduleItems.length > 0 && (
                                <div>
                                    <div className="text-[10px] text-cyan-500 uppercase mt-4 mb-2">Logged Schedule</div>
                                    <ul className="text-xs text-gray-400 space-y-1 list-disc pl-4">
                                        {selectedDay.scheduleItems.map((item, i) => (
                                            <li key={i}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-gray-600 text-xs italic">Select a date from the matrix.</div>
                    )}
                </div>

                {/* Bottom: Neural Triggers (Tasks) */}
                <div className="h-1/2 p-6 overflow-y-auto bg-[#0a0a0c]">
                    <h3 className="text-xs text-green-500 uppercase tracking-[0.2em] mb-4 border-b border-green-900/30 pb-2 flex justify-between items-center">
                        NEURAL TRIGGERS
                        <span className="text-[9px] opacity-50">AUTO_TASKS</span>
                    </h3>

                    <form onSubmit={handleCreateTask} className="mb-6 space-y-2">
                        <div className="flex gap-2">
                            <input 
                                type="time" 
                                value={newTaskTime}
                                onChange={e => setNewTaskTime(e.target.value)}
                                className="bg-white/5 border border-white/10 text-white text-xs p-2 rounded focus:border-green-500 outline-none w-24"
                            />
                            <input 
                                type="text" 
                                placeholder="Label (e.g. Daily Reflection)"
                                value={newTaskLabel}
                                onChange={e => setNewTaskLabel(e.target.value)}
                                className="bg-white/5 border border-white/10 text-white text-xs p-2 rounded focus:border-green-500 outline-none flex-1"
                            />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Prompt for AI (e.g. 'Ask me what I learned today')"
                            value={newTaskPrompt}
                            onChange={e => setNewTaskPrompt(e.target.value)}
                            className="bg-white/5 border border-white/10 text-gray-300 text-xs p-2 rounded focus:border-green-500 outline-none w-full"
                        />
                        <button type="submit" className="w-full bg-green-900/20 border border-green-500/30 text-green-400 text-xs py-1 hover:bg-green-500 hover:text-black transition-colors uppercase tracking-widest">
                            + Set Trigger
                        </button>
                    </form>

                    <div className="space-y-2">
                        {tasks.map(task => (
                            <div key={task.id} className="flex justify-between items-center bg-white/5 p-2 rounded border border-white/5 hover:border-green-500/30 group">
                                <div>
                                    <div className="text-xs text-green-300 font-mono">{task.time}</div>
                                    <div className="text-[10px] text-gray-400">{task.label}</div>
                                </div>
                                <button onClick={() => onDeleteTask(task.id)} className="text-red-500 opacity-0 group-hover:opacity-100 text-xs px-2">
                                    [DEL]
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};