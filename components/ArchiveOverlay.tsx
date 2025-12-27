import React, { useMemo, useState } from 'react';
import { Fragment, FragmentType } from '../types';

interface ArchiveOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  fragments: Fragment[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

// Folder Icon Component
const IconFolder = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-cyan-800 group-hover:text-cyan-500 transition-colors mb-2">
    <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z" />
  </svg>
);

const IconFile = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-gray-500">
    <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 0 1 3.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 0 1 3.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 0 1-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875ZM12.75 12a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V18a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V12Z" clipRule="evenodd" />
    <path d="M14.25 5.25a5.23 5.23 0 0 0-1.279-3.434 9.768 9.768 0 0 1 6.963 6.963A5.23 5.23 0 0 0 16.5 7.5h-1.875a.375.375 0 0 1-.375-.375V5.25Z" />
  </svg>
);

export const ArchiveOverlay: React.FC<ArchiveOverlayProps> = ({ isOpen, onClose, fragments, onUpload }) => {
  const [activeFolder, setActiveFolder] = useState<string | null>(null);

  const categories = useMemo(() => {
    const groups: Record<string, Fragment[]> = {};
    fragments.forEach(f => {
      if (f.type === FragmentType.AI_RESPONSE) return;
      const cat = f.category || 'UNSORTED';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(f);
    });
    return groups;
  }, [fragments]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#050505]/95 backdrop-blur-2xl animate-fade-in flex flex-col font-['JetBrains_Mono']">
      
      {/* Sci-Fi Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,170,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,170,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />

      {/* Top Bar */}
      <div className="p-6 border-b border-white/10 flex justify-between items-center relative z-10 bg-black/50">
         <div className="flex items-center gap-4">
             <div className="w-8 h-8 border border-cyan-500/50 flex items-center justify-center animate-pulse">
                <div className="w-2 h-2 bg-cyan-500 rounded-sm"></div>
             </div>
             <div>
                <h2 className="text-xl font-['Orbitron'] text-white tracking-[0.2em]">VOID_DATABASE</h2>
                <div className="flex items-center gap-2 text-[10px] text-cyan-500/60 uppercase tracking-widest">
                    <span>ROOT</span>
                    {activeFolder && (
                        <>
                            <span>/</span>
                            <span className="text-cyan-400">{activeFolder}</span>
                        </>
                    )}
                </div>
             </div>
         </div>
         <button onClick={onClose} className="text-red-500/70 hover:text-red-500 font-bold text-xs uppercase tracking-widest border border-red-900/30 px-4 py-2 hover:bg-red-900/10 transition-all">
            [ X ] CLOSE_LINK
         </button>
      </div>

      {/* Main Database View */}
      <div className="flex-1 overflow-y-auto p-8 relative z-10">
         
         {!activeFolder ? (
            // FOLDER GRID VIEW
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                
                {/* Upload Action */}
                <label className="border border-dashed border-white/20 rounded bg-white/5 hover:bg-white/10 hover:border-cyan-500/50 transition-all aspect-square flex flex-col items-center justify-center cursor-pointer group">
                    <div className="w-10 h-10 rounded-full border border-gray-600 group-hover:border-cyan-500 flex items-center justify-center mb-3 transition-colors">
                        <span className="text-xl text-gray-500 group-hover:text-cyan-500">+</span>
                    </div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest group-hover:text-cyan-400">Upload Media</span>
                    <input type="file" className="hidden" multiple accept="image/*" onChange={onUpload} />
                </label>

                {/* Folder Items */}
                {(Object.entries(categories) as [string, Fragment[]][]).map(([category, items]) => (
                    <button 
                        key={category} 
                        onClick={() => setActiveFolder(category)}
                        className="flex flex-col items-center justify-center p-4 border border-transparent hover:border-cyan-500/30 hover:bg-cyan-900/10 rounded transition-all group aspect-square"
                    >
                        <IconFolder />
                        <span className="text-xs font-bold text-gray-300 group-hover:text-cyan-400 uppercase tracking-wider mt-2 truncate max-w-full">{category}</span>
                        <span className="text-[9px] text-gray-600 mt-1">{items.length} items</span>
                    </button>
                ))}
            </div>
         ) : (
             // FILE LIST VIEW
             <div className="flex flex-col h-full max-w-5xl mx-auto">
                 <button 
                    onClick={() => setActiveFolder(null)} 
                    className="self-start mb-6 text-xs text-cyan-500 hover:text-white flex items-center gap-2 uppercase tracking-widest"
                 >
                     &lt; RETURN TO ROOT
                 </button>

                 <div className="bg-black/40 border border-white/10 rounded-lg overflow-hidden flex-1">
                     <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-white/5 text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                         <div className="col-span-8 md:col-span-6">Data Content</div>
                         <div className="col-span-4 md:col-span-3">Type</div>
                         <div className="hidden md:block col-span-3">Timestamp</div>
                     </div>
                     
                     <div className="overflow-y-auto max-h-[60vh] scrollbar-thin">
                         {categories[activeFolder]?.map((item) => (
                             <div key={item.id} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 hover:bg-cyan-900/10 transition-colors group">
                                 
                                 {/* Content Column */}
                                 <div className="col-span-8 md:col-span-6 flex items-start gap-3">
                                     <div className="mt-1"><IconFile /></div>
                                     <div className="min-w-0">
                                         {item.mediaUrl ? (
                                             <div className="flex flex-col gap-2">
                                                 <span className="text-xs text-cyan-300 font-bold">[MEDIA_ATTACHMENT]</span>
                                                 {item.mediaMimeType?.startsWith('image') && (
                                                     <img src={item.mediaUrl} className="w-16 h-16 object-cover rounded border border-white/10 hover:scale-150 transition-transform origin-top-left z-10 relative" />
                                                 )}
                                             </div>
                                         ) : (
                                             <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed font-light group-hover:text-white transition-colors">
                                                 {item.content}
                                             </p>
                                         )}
                                     </div>
                                 </div>

                                 {/* Type Column */}
                                 <div className="col-span-4 md:col-span-3 flex items-start">
                                     <span className={`text-[9px] px-2 py-1 rounded border ${item.type === FragmentType.LINK ? 'border-blue-500/30 text-blue-400' : 'border-gray-700 text-gray-500'}`}>
                                         {item.type}
                                     </span>
                                 </div>

                                 {/* Timestamp Column */}
                                 <div className="hidden md:block col-span-3 text-[10px] text-gray-600 font-mono pt-1">
                                     {new Date(item.timestamp).toLocaleString()}
                                 </div>
                             </div>
                         ))}
                     </div>
                 </div>
             </div>
         )}
      </div>
    </div>
  );
};