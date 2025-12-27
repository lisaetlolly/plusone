import React, { useState } from 'react';
import { Plan } from '../types';

interface PlanDisplayProps {
  plan: Plan | null;
  onClose: () => void;
}

const PlanSection: React.FC<{ title: string; content: string; color: string }> = ({ title, content, color }) => {
  const [completed, setCompleted] = useState(false);
  
  return (
    <div className={`group relative transition-all duration-300 ${completed ? 'opacity-50 grayscale' : 'opacity-100'}`}>
      <h3 className="text-[10px] text-gray-500 uppercase mb-2 tracking-[0.2em] flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${color}`}></span>
        {title}
      </h3>
      <div 
        onClick={() => setCompleted(!completed)}
        className={`
          relative border-l-2 pl-4 py-3 cursor-pointer
          backdrop-blur-sm transition-all duration-300
          hover:bg-white/5 hover:pl-6
          ${color.replace('bg-', 'border-')}
        `}
      >
        <div className="text-white/90 font-['JetBrains_Mono'] text-sm leading-relaxed">
          {content}
        </div>
        <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className={`w-4 h-4 border ${completed ? 'bg-current' : ''} ${color.replace('bg-', 'text-')} flex items-center justify-center`}>
            {completed && <span className="text-black text-xs">✓</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan, onClose }) => {
  if (!plan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-4xl border border-cyan-500/30 bg-[#0a0a0c] p-1 shadow-[0_0_100px_rgba(0,255,255,0.1)] relative overflow-hidden">
        
        {/* Animated Scanline Background */}
        <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(0,255,255,0.05)_50%,transparent_100%)] bg-[length:100%_4px] animate-scan pointer-events-none" />

        <div className="relative p-8 md:p-12 z-10">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-600 hover:text-cyan-500 font-mono text-xs transition-colors"
          >
            [TERMINATE_SESSION]
          </button>

          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-['Orbitron'] text-transparent bg-clip-text bg-gradient-to-b from-white to-cyan-500 tracking-[0.2em] mb-2 drop-shadow-[0_0_10px_rgba(0,255,255,0.5)]">
              STRATEGIC ALIGNMENT
            </h2>
            <p className="text-[10px] text-cyan-500/50 uppercase tracking-[0.5em]">
              Converting Chaos into Trajectory
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <PlanSection 
              title="Orbital Cycle (Year)" 
              content={plan.year} 
              color="bg-purple-500" 
            />
            <PlanSection 
              title="Lunar Phase (Month)" 
              content={plan.month} 
              color="bg-cyan-500" 
            />
            <PlanSection 
              title="Current Sector (Week)" 
              content={plan.week} 
              color="bg-white" 
            />
          </div>
          
          <div className="mt-16 flex justify-between items-end border-t border-white/10 pt-4">
             <div className="text-[9px] text-gray-600 font-mono">
               // GENERATED_BY: VOID_CONSCIOUSNESS<br/>
               // ENCRYPTION: MAX<br/>
               // STATUS: PENDING_USER_ACTION
             </div>
             <button 
                onClick={onClose} 
                className="px-6 py-2 border border-cyan-500/50 text-cyan-500 text-xs hover:bg-cyan-500 hover:text-black transition-all uppercase tracking-widest"
             >
               Acknowledge & Execute
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};