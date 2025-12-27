import React, { useEffect, useState } from 'react';

interface BootSequenceProps {
  onComplete: () => void;
}

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const [lines, setLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  const bootText = [
    "INITIALIZING KERNEL...",
    "LOADING MEMORY MODULES...",
    "CHECKING BIOMETRIC PROTOCOLS...",
    "CONNECTING TO NEURAL NET...",
    "CALIBRATING EMOTIONAL SENSORS...",
    "SYSTEM OPTIMIZED.",
    "WAKING UP..."
  ];

  useEffect(() => {
    let currentLine = 0;
    
    // Line typing effect
    const textInterval = setInterval(() => {
      if (currentLine < bootText.length) {
        setLines(prev => [...prev, bootText[currentLine]]);
        currentLine++;
      }
    }, 400);

    // Progress bar effect
    const progressInterval = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return old + 2; // Speed of loading
      });
    }, 30);

    // Cleanup and complete
    const timeout = setTimeout(() => {
      clearInterval(textInterval);
      clearInterval(progressInterval);
      onComplete();
    }, 3500);

    return () => {
      clearInterval(textInterval);
      clearInterval(progressInterval);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center font-['JetBrains_Mono'] cursor-none">
      <div className="w-full max-w-md p-8">
        <div className="mb-8 h-40 overflow-hidden flex flex-col justify-end">
          {lines.map((line, i) => (
            <div key={i} className="text-xs md:text-sm text-cyan-500/80 mb-1 animate-fade-in">
              <span className="text-white/50 mr-2">[{new Date().toLocaleTimeString()}]</span>
              {line}
            </div>
          ))}
        </div>

        <div className="relative w-full h-1 bg-gray-900 rounded-full overflow-hidden">
          <div 
            className="absolute top-0 left-0 h-full bg-cyan-400 shadow-[0_0_10px_#0ff]" 
            style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}
          />
        </div>
        
        <div className="flex justify-between mt-2">
            <span className="text-[10px] text-cyan-500 uppercase tracking-widest">Model: V.O.I.D. v2.4</span>
            <span className="text-[10px] text-white/50">{progress}%</span>
        </div>

        {/* Detroit Style Circle */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-cyan-500/10 rounded-full animate-spin-slow pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-t border-b border-cyan-500/20 rounded-full animate-reverse-spin pointer-events-none"></div>
      </div>
    </div>
  );
};