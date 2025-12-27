import React, { useEffect, useRef } from 'react';
import { Language } from '../types';

interface SoundManagerProps {
  muted: boolean;
  triggerSfx: string | null;
}

export const SoundManager: React.FC<SoundManagerProps> = ({ muted, triggerSfx }) => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const droneOscillators = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const initAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const masterGain = audioContextRef.current.createGain();
        masterGain.gain.value = muted ? 0 : 0.12; 
        masterGain.connect(audioContextRef.current.destination);
        gainNodeRef.current = masterGain;

        const freqs = [40, 40.5, 80]; 
        freqs.forEach(freq => {
          if (!audioContextRef.current) return;
          const osc = audioContextRef.current.createOscillator();
          osc.type = 'sawtooth'; 
          osc.frequency.value = freq;
          
          const filter = audioContextRef.current.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 120;

          const oscGain = audioContextRef.current.createGain();
          oscGain.gain.value = 0.15;
          
          osc.connect(filter);
          filter.connect(oscGain);
          oscGain.connect(masterGain);
          osc.start();
          droneOscillators.current.push(osc);
        });
      }
    };

    const handleInteract = () => {
      initAudio();
      if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
      window.removeEventListener('click', handleInteract);
      window.removeEventListener('keydown', handleInteract);
    };

    window.addEventListener('click', handleInteract);
    window.addEventListener('keydown', handleInteract);

    return () => {
      droneOscillators.current.forEach(osc => osc.stop());
      audioContextRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (gainNodeRef.current) {
      const currentTime = audioContextRef.current?.currentTime || 0;
      gainNodeRef.current.gain.setTargetAtTime(muted ? 0 : 0.12, currentTime, 0.5);
    }
  }, [muted]);

  useEffect(() => {
    if (!triggerSfx || muted || !audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (triggerSfx === 'typing') {
        const osc = ctx.createOscillator();
        osc.type = 'sine'; 
        osc.frequency.setValueAtTime(800 + Math.random() * 200, now);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass'; 
        filter.frequency.setValueAtTime(1500, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(filter);
        filter.connect(gain);
        osc.start(now);
        osc.stop(now + 0.05);
    } else if (triggerSfx === 'send') {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.4);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.4);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.4);
    } else if (triggerSfx === 'notification') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now); 
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 1.0);
    }
  }, [triggerSfx, muted]);

  return null;
};

export const speakText = (text: string, muted: boolean, lang: Language) => {
  if (muted || !window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Rate: 1.0 (Normal speed)
  // Pitch: 0.85 (Slightly deeper/calmer)
  utterance.pitch = 0.85; 
  utterance.rate = 1.0; 
  
  const voices = window.speechSynthesis.getVoices();
  let preferredVoice;
  
  if (lang === 'CN') {
     preferredVoice = voices.find(v => (v.lang.includes('zh') || v.lang.includes('CN')) && (v.name.includes('Google') || v.name.includes('Yaoyao')));
  } else {
     preferredVoice = voices.find(v => (v.lang.includes('en') || v.lang.includes('US')) && (v.name.includes('Google US English') || v.name.includes('Samantha')));
  }

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  window.speechSynthesis.speak(utterance);
};