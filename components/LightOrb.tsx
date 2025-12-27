import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EntityState } from '../types';

interface LightOrbProps {
  state: EntityState;
  color: string;
  reactionMode?: boolean;
}

export const LightOrb: React.FC<LightOrbProps> = ({ state, color, reactionMode }) => {
  const spriteRef = useRef<THREE.Sprite>(null);
  const coreRef = useRef<THREE.Sprite>(null);

  // Generate a soft radial gradient texture programmatically
  // This ensures a perfect diffuse glow without needing external image files
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        // Create radial gradient
        const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');     // Bright center
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)'); // Hot core
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)'); // Falloff
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');           // Transparent edge
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((rootState) => {
    const time = rootState.clock.getElapsedTime();
    const pulse = Math.sin(time * 2) * 0.1 + 1;
    const fastPulse = Math.sin(time * 15) * 0.2 + 1;

    // Determine Scale based on state
    let scale = 3.5; // Larger, softer base size
    
    if (reactionMode) scale = 5.0 * fastPulse; // Massive pulse on reaction
    else if (state === 'SPEAKING') scale = 4.0 * fastPulse;
    else if (state === 'ANALYZING') scale = 3.8 * pulse;
    else scale = 3.5 + Math.sin(time) * 0.2; // Idle breathing

    // Apply color and scale
    const targetColor = new THREE.Color(reactionMode ? '#ff0055' : color);

    if (spriteRef.current) {
        spriteRef.current.scale.set(scale, scale, 1);
        spriteRef.current.material.color.lerp(targetColor, 0.1);
        // Slowly rotate the sprite for a "shifting fog" feel
        spriteRef.current.material.rotation = time * 0.05; 
    }

    if (coreRef.current) {
        // The core is smaller and brighter
        coreRef.current.scale.set(scale * 0.4, scale * 0.4, 1);
        coreRef.current.material.color.lerp(targetColor, 0.1);
        // Flicker opacity when speaking
        coreRef.current.material.opacity = state === 'SPEAKING' ? 0.8 + Math.random() * 0.2 : 0.9;
    }
  });

  return (
    <group position={[0, 0.5, 0]}>
      {/* Outer Diffuse Glow - Soft, does not block text */}
      <sprite ref={spriteRef}>
        <spriteMaterial 
            map={texture} 
            transparent 
            opacity={0.3} 
            blending={THREE.AdditiveBlending} 
            depthWrite={false} // Crucial: prevents z-buffer blocking
        />
      </sprite>

      {/* Inner Hot Core - Intense center */}
      <sprite ref={coreRef}>
        <spriteMaterial 
            map={texture} 
            transparent 
            opacity={0.8} 
            blending={THREE.AdditiveBlending} 
            depthWrite={false}
        />
      </sprite>
    </group>
  );
};