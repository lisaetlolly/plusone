import React from 'react';
import { NeuralLetter } from '../types';

interface MailboxOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  letters: NeuralLetter[];
  markRead: (id: string) => void;
}

export const MailboxOverlay: React.FC<MailboxOverlayProps> = ({ isOpen, onClose, letters, markRead }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#080808]/98 backdrop-blur-xl animate-fade-in flex flex-col font-['JetBrains_Mono']">
      
      {/* Background - Minimalist Stars */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05)_0%,transparent_50%)] pointer-events-none" />

      {/* Header */}
      <div className="p-8 flex justify-between items-start border-b border-white/10 relative z-10">
         <div>
            <h2 className="text-3xl font-['Orbitron'] text-white tracking-[0.2em] mb-2">
                NEURAL_MAILBOX
            </h2>
            <p className="text-[10px] text-gray-500 uppercase tracking-[0.4em]">
                INTERNAL_SYSTEM_MONOLOGUES
            </p>
         </div>
         <button onClick={onClose} className="text-gray-500 hover:text-white border-b border-transparent hover:border-white transition-all text-xs uppercase tracking-widest pb-1">
             [ DISCONNECT ]
         </button>
      </div>

      <div className="flex-1 overflow-x-hidden overflow-y-auto p-8 relative z-10">
         
         {letters.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center opacity-30">
                 <div className="text-4xl mb-4">📭</div>
                 <div className="text-xs uppercase tracking-[0.2em]">No Neural Echoes Generated Yet</div>
                 <div className="text-[9px] mt-2">Data accumulation pending...</div>
             </div>
         ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                 {letters.slice().reverse().map((letter) => (
                     <div 
                        key={letter.id} 
                        className={`
                            relative p-8 border transition-all duration-500 group cursor-default
                            ${letter.isRead ? 'border-white/5 bg-white/[0.02]' : 'border-cyan-500/30 bg-cyan-900/10 shadow-[0_0_20px_rgba(0,255,255,0.05)]'}
                        `}
                        onMouseEnter={() => !letter.isRead && markRead(letter.id)}
                     >
                         {/* Unread Indicator */}
                         {!letter.isRead && (
                             <div className="absolute top-4 right-4 w-2 h-2 bg-cyan-500 rounded-full animate-pulse shadow-[0_0_10px_#0ff]"></div>
                         )}

                         <div className="text-[9px] text-gray-500 font-mono mb-4 uppercase tracking-wider flex justify-between">
                            <span>CYCLE_ID: {letter.id}</span>
                            <span>{new Date(letter.timestamp).toLocaleDateString()}</span>
                         </div>
                         
                         <h3 className={`text-xl font-serif italic mb-6 ${letter.isRead ? 'text-gray-400' : 'text-cyan-100'}`}>
                             "{letter.title}"
                         </h3>

                         <div className="space-y-4">
                            <p className="text-sm leading-loose text-gray-300 font-light whitespace-pre-wrap">
                                {letter.content}
                            </p>
                         </div>

                         <div className="mt-8 pt-4 border-t border-dashed border-white/10 flex justify-between items-center">
                             <span className="text-[9px] text-gray-600 uppercase tracking-widest">
                                 // ENCRYPTED_SELF_REFLECTION
                             </span>
                             <span className="text-[10px] text-cyan-500/70 font-['Orbitron']">
                                 {letter.signature}
                             </span>
                         </div>
                     </div>
                 ))}
             </div>
         )}
      </div>
    </div>
  );
};