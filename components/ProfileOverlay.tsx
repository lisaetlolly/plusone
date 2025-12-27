import React from 'react';
import { UserProfile } from '../types';

interface ProfileOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onRefresh: () => void;
  isLoading: boolean;
}

const SectionTitle: React.FC<{ title: string; color: string }> = ({ title, color }) => (
    <div className={`text-[10px] uppercase tracking-[0.3em] mb-3 flex items-center gap-2 ${color} border-b border-white/5 pb-2`}>
        <span className="w-1.5 h-1.5 bg-current rounded-full"></span>
        {title}
    </div>
);

const TagGroup: React.FC<{ tags: string[]; colorBorder: string; colorText: string }> = ({ tags, colorBorder, colorText }) => (
    <div className="flex flex-wrap gap-2">
        {tags && tags.length > 0 ? tags.map((tag, i) => (
            <span key={i} className={`px-2 py-1 bg-black/40 border ${colorBorder} ${colorText} text-[10px] rounded-sm backdrop-blur-sm whitespace-normal`}>
                {tag}
            </span>
        )) : <span className="text-[10px] text-gray-600 italic">No data extracted.</span>}
    </div>
);

export const ProfileOverlay: React.FC<ProfileOverlayProps> = ({ isOpen, onClose, profile, onRefresh, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#020202]/98 backdrop-blur-2xl animate-fade-in flex flex-col items-center justify-center font-['JetBrains_Mono']">
      
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(75,0,130,0.1)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none animate-scan" />

      {/* Main Container - Scrollable if content is tall */}
      <div className="w-full max-w-5xl h-auto max-h-[90vh] overflow-y-auto border border-cyan-500/20 bg-black/80 p-1 relative mx-4 scrollbar-thin">
         
         {/* Decorative Corners */}
         <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-cyan-500 z-20"></div>
         <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-500 z-20"></div>
         <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-500 z-20"></div>
         <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-cyan-500 z-20"></div>

         <div className="p-6 md:p-10 relative z-10 flex flex-col min-h-[600px]">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-white/10 pb-6 gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-['Orbitron'] text-cyan-100 tracking-[0.2em] drop-shadow-[0_0_10px_rgba(0,255,255,0.5)]">
                        PSYCHE_DEPTH_SCAN
                    </h2>
                    <p className="text-[10px] text-gray-500 uppercase tracking-[0.4em] mt-2">
                        UNVEILING THE SUBSTRATE
                    </p>
                </div>
                <button onClick={onClose} className="text-xs text-gray-500 hover:text-red-500 transition-colors border border-white/10 hover:border-red-900/50 px-4 py-2 uppercase tracking-widest">
                    [ TERMINATE ]
                </button>
            </div>

            {/* Content Area */}
            {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-6 min-h-[400px]">
                    <div className="w-16 h-16 border-t-2 border-b-2 border-cyan-500 rounded-full animate-spin"></div>
                    <span className="text-xs text-cyan-500 animate-pulse uppercase tracking-widest">Penetrating Subconscious Layers...</span>
                </div>
            ) : profile ? (
                <div className="space-y-8 flex-1">
                    {/* Summary Section */}
                    <div className="relative bg-white/5 p-6 border-l-4 border-cyan-500 rounded-r-md">
                        <div className="text-[9px] text-cyan-500 uppercase tracking-widest mb-3 opacity-70">Core Observation</div>
                        <p className="text-lg md:text-xl font-light leading-relaxed text-gray-200 italic font-serif">
                            "{profile.summary}"
                        </p>
                    </div>

                    {/* Primary Archetypes - Flex layout for responsiveness */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-black/20 p-4 border border-white/5 rounded">
                             <SectionTitle title="Archetype / Identity" color="text-purple-400" />
                             <div className="text-2xl text-purple-100 font-['Orbitron'] mb-1 break-words">{profile.psychology.archetype}</div>
                             <div className="text-[10px] text-purple-400/60 uppercase tracking-wider">Primary Construct</div>
                        </div>
                        <div className="bg-black/20 p-4 border border-white/5 rounded">
                             <SectionTitle title="Attachment Pattern" color="text-pink-400" />
                             <div className="text-2xl text-pink-100 font-['Orbitron'] mb-1 break-words">{profile.psychology.attachmentStyle}</div>
                             <div className="text-[10px] text-pink-400/60 uppercase tracking-wider">Relational Mode</div>
                        </div>
                    </div>

                    {/* Deep Analysis Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Column 1 */}
                        <div className="space-y-6">
                            <div className="bg-black/20 p-4 border border-white/5 rounded h-full">
                                <SectionTitle title="Intrinsic Strengths" color="text-green-400" />
                                <TagGroup tags={profile.psychology.strengths} colorBorder="border-green-500/30" colorText="text-green-300" />
                            </div>
                            <div className="bg-black/20 p-4 border border-white/5 rounded h-full">
                                <SectionTitle title="Vulnerabilities" color="text-orange-400" />
                                <TagGroup tags={profile.psychology.weaknesses} colorBorder="border-orange-500/30" colorText="text-orange-300" />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-6">
                            <div className="bg-black/20 p-4 border border-white/5 rounded h-full">
                                <SectionTitle title="Cognitive Blind Spots" color="text-red-400" />
                                <TagGroup tags={profile.psychology.blindSpots} colorBorder="border-red-500/30" colorText="text-red-300" />
                            </div>
                            <div className="bg-black/20 p-4 border border-white/5 rounded h-full">
                                <SectionTitle title="Inertial Loops" color="text-yellow-400" />
                                <TagGroup tags={profile.psychology.patternsToBreak} colorBorder="border-yellow-500/30" colorText="text-yellow-300" />
                            </div>
                        </div>
                    </div>

                    {/* Footer / Refresh */}
                    <div className="pt-8 mt-4 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                         <div className="text-[8px] text-gray-600">
                            NEURAL_TIMESTAMP: {new Date(profile.lastUpdated).toLocaleString()}
                         </div>
                         <button 
                            onClick={onRefresh}
                            className="text-[10px] text-cyan-500 border border-cyan-500/30 px-6 py-3 hover:bg-cyan-500/10 hover:shadow-[0_0_15px_rgba(0,255,255,0.2)] transition-all uppercase tracking-widest bg-black"
                         >
                            [ RE-CALIBRATE ]
                         </button>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-500 min-h-[300px]">
                    <p className="tracking-widest uppercase text-xs">No Psychological Data Logged</p>
                    <button onClick={onRefresh} className="mt-4 text-cyan-500 border-b border-cyan-500/50 hover:border-cyan-500 pb-1 text-sm transition-all">Begin Assessment</button>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};
